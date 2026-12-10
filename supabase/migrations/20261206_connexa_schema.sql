-- Connexa CS3014 Phase 4 — Supabase PostgreSQL Schema, RLS, Triggers & Seed Data
create schema if not exists private;

-- 1. Profiles (1-to-1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null unique,
  role text not null default 'member' check (role in ('member', 'organizer')),
  interests text[] not null default '{}',
  notifications_enabled boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users can insert own member profile"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id and role = 'member');

create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create or replace function private.prevent_profile_role_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role and (select auth.uid()) is not null then
    new.role := old.role;
  end if;
  return new;
end;
$$;

revoke execute on function private.prevent_profile_role_change() from PUBLIC, anon, authenticated;

drop trigger if exists on_profile_before_update on public.profiles;
create trigger on_profile_before_update
  before update on public.profiles
  for each row execute function private.prevent_profile_role_change();

-- 2. Communities
create table if not exists public.communities (
  id text primary key,
  name text not null,
  interest text not null,
  member_count integer not null default 1 check (member_count >= 0),
  organizer_name text not null,
  organizer_id uuid references public.profiles(id) on delete set null,
  is_public boolean not null default true,
  verified boolean not null default true,
  next_event_summary text not null default 'No upcoming event yet',
  icon text not null default 'code',
  image text,
  about text not null,
  is_active_sort_score integer not null default 80,
  created_at timestamptz not null default now()
);

create index if not exists communities_organizer_id_idx on public.communities (organizer_id);
create index if not exists communities_interest_idx on public.communities (interest);

alter table public.communities enable row level security;

create policy "Communities are publicly readable"
  on public.communities for select
  to anon, authenticated
  using (true);

create policy "Organizers can create communities"
  on public.communities for insert
  to authenticated
  with check (
    (select auth.uid()) = organizer_id
    and exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'organizer'
    )
  );

create policy "Organizers can update own communities"
  on public.communities for update
  to authenticated
  using ((select auth.uid()) = organizer_id)
  with check ((select auth.uid()) = organizer_id);

-- 3. Community Memberships
create table if not exists public.community_memberships (
  id uuid primary key default gen_random_uuid(),
  community_id text not null references public.communities(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null check (status in ('joined', 'pending')),
  created_at timestamptz not null default now(),
  unique (community_id, user_id)
);

create index if not exists memberships_user_id_idx on public.community_memberships (user_id);
create index if not exists memberships_community_id_idx on public.community_memberships (community_id);

alter table public.community_memberships enable row level security;

create policy "Users view own memberships"
  on public.community_memberships for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users create own memberships"
  on public.community_memberships for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users delete own memberships"
  on public.community_memberships for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 4. Events
create table if not exists public.events (
  id text primary key,
  title text not null,
  community_id text not null references public.communities(id) on delete cascade,
  community_name text not null,
  interest text not null,
  date_iso text not null,
  day_label text not null,
  month_label text not null,
  date_time_display text not null,
  short_meta_display text not null,
  time_str text not null,
  venue text not null,
  price_rs integer not null default 0 check (price_rs >= 0),
  total_seats integer not null check (total_seats >= 1),
  seats_left integer not null check (seats_left >= 0),
  organizer_registered_count integer,
  verified boolean not null default true,
  image text,
  about text not null,
  status text not null default 'upcoming' check (status in ('upcoming', 'ended')),
  this_weekend boolean not null default false,
  similar_event_ids text[] not null default '{}',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists events_community_id_idx on public.events (community_id);
create index if not exists events_status_idx on public.events (status);
create index if not exists events_created_by_idx on public.events (created_by);

alter table public.events enable row level security;

create policy "Events are publicly readable"
  on public.events for select
  to anon, authenticated
  using (true);

create policy "Organizers can create events for own communities"
  on public.events for insert
  to authenticated
  with check (
    (select auth.uid()) = created_by
    and exists (
      select 1 from public.communities c
      where c.id = community_id and c.organizer_id = (select auth.uid())
    )
  );

create policy "Organizers can update own events"
  on public.events for update
  to authenticated
  using ((select auth.uid()) = created_by)
  with check ((select auth.uid()) = created_by);

create policy "Organizers can delete own events"
  on public.events for delete
  to authenticated
  using ((select auth.uid()) = created_by);

-- 5. Registrations
create table if not exists public.registrations (
  code text primary key,
  event_id text not null references public.events(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  attendee_name text not null,
  attendee_email text not null,
  quantity integer not null check (quantity between 1 and 4),
  total_rs integer not null default 0 check (total_rs >= 0),
  payment_method text,
  status text not null check (status in ('ticket_ready', 'registered')),
  created_at timestamptz not null default now()
);

create index if not exists registrations_user_id_idx on public.registrations (user_id);
create index if not exists registrations_event_id_idx on public.registrations (event_id);

alter table public.registrations enable row level security;

create policy "Users view own registrations"
  on public.registrations for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users create own registrations"
  on public.registrations for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users delete own registrations"
  on public.registrations for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 6. Waitlist & Reports
create table if not exists public.waitlist_entries (
  id uuid primary key default gen_random_uuid(),
  event_id text not null references public.events(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (event_id, user_id)
);

create index if not exists waitlist_user_id_idx on public.waitlist_entries (user_id);

alter table public.waitlist_entries enable row level security;

create policy "Users view own waitlist entries"
  on public.waitlist_entries for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users insert own waitlist entries"
  on public.waitlist_entries for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create table if not exists public.reports_and_messages (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('report_community', 'report_event', 'report_fake', 'support')),
  target_name text,
  message text not null,
  user_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists reports_user_id_idx on public.reports_and_messages (user_id);

alter table public.reports_and_messages enable row level security;

create policy "Anyone can submit reports or support messages"
  on public.reports_and_messages for insert
  to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));

create policy "Users can view own submitted reports"
  on public.reports_and_messages for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- Atomic seat booking & cancellation RPCs
create or replace function public.book_event_seats(
  p_event_id text,
  p_code text,
  p_attendee_name text,
  p_attendee_email text,
  p_quantity integer,
  p_payment_method text default null
)
returns public.registrations
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_event public.events;
  v_total integer;
  v_status text;
  v_reg public.registrations;
begin
  v_uid := (select auth.uid());
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  if p_quantity < 1 or p_quantity > 4 then
    raise exception 'Quantity must be between 1 and 4';
  end if;

  select * into v_event
  from public.events
  where id = p_event_id
  for update;

  if not found then
    raise exception 'Event not found';
  end if;

  if v_event.seats_left < p_quantity then
    raise exception 'Not enough seats left';
  end if;

  v_total := v_event.price_rs * p_quantity;
  v_status := case when v_total > 0 then 'ticket_ready' else 'registered' end;

  update public.events
  set
    seats_left = seats_left - p_quantity,
    organizer_registered_count = case
      when organizer_registered_count is not null then organizer_registered_count + p_quantity
      else null
    end
  where id = p_event_id;

  insert into public.registrations (
    code, event_id, user_id, attendee_name, attendee_email, quantity, total_rs, payment_method, status
  )
  values (
    p_code, p_event_id, v_uid, p_attendee_name, p_attendee_email, p_quantity, v_total,
    case when v_total > 0 then coalesce(p_payment_method, 'Mobile wallet') else null end,
    v_status
  )
  returning * into v_reg;

  return v_reg;
end;
$$;

revoke all on function public.book_event_seats(text, text, text, text, integer, text) from PUBLIC, anon;
grant execute on function public.book_event_seats(text, text, text, text, integer, text) to authenticated;

create or replace function public.cancel_event_registration(p_code text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_reg public.registrations;
begin
  v_uid := (select auth.uid());
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  delete from public.registrations
  where code = p_code and user_id = v_uid
  returning * into v_reg;

  if not found then
    return;
  end if;

  update public.events
  set
    seats_left = least(total_seats, seats_left + v_reg.quantity),
    organizer_registered_count = case
      when organizer_registered_count is not null then greatest(0, organizer_registered_count - v_reg.quantity)
      else null
    end
  where id = v_reg.event_id;
end;
$$;

revoke all on function public.cancel_event_registration(text) from PUBLIC, anon;
grant execute on function public.cancel_event_registration(text) to authenticated;
