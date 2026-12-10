import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import seedCommunities from '../data/communities.json';
import seedEvents from '../data/events.json';
import { translate, type TranslationKey } from '../i18n/translations';
import { supabase } from '../lib/supabase';
import type {
  Community,
  CommunityCategoryIcon,
  ConnexaEvent,
  DemoSettings,
  EventDraft,
  Interest,
  PendingJoinAction,
  Registration,
  User,
} from '../types';

const STORAGE_KEY = 'connexa_app_state_v2';

export interface ToastState {
  id: number;
  kind: 'success' | 'error' | 'info';
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export interface CommunityFilters {
  interest: 'All' | Interest;
  search: string;
  sort: 'Most active' | 'Most members';
}

export interface EventFilters {
  tab: 'upcoming' | 'ended';
  dateFilter: 'All dates' | '14 Nov' | '15 Nov' | '16 Nov' | '18 Nov' | '20 Nov' | '21 Nov' | '25 Nov';
  location: string;
  freeOnly: boolean;
  thisWeekendOnly: boolean;
}

interface PersistedLocalPrefs {
  hasCompletedOnboarding: boolean;
  eventDraft: EventDraft | null;
  communityFilters: CommunityFilters;
  eventFilters: EventFilters;
  cachedCommunities?: Community[];
  cachedEvents?: ConnexaEvent[];
  cachedRegistrations?: Registration[];
}

const DEFAULT_DEMO_SETTINGS: DemoSettings = {
  simulateOffline: false,
  simulateServerError: false,
  slowNetwork: false,
  failNextPayment: false,
  failNextPublish: false,
  sessionExpired: false,
};

function createDefaultPrefs(): PersistedLocalPrefs {
  return {
    hasCompletedOnboarding: false,
    eventDraft: null,
    communityFilters: {
      interest: 'All',
      search: '',
      sort: 'Most active',
    },
    eventFilters: {
      tab: 'upcoming',
      dateFilter: 'All dates',
      location: 'All locations',
      freeOnly: false,
      thisWeekendOnly: false,
    },
  };
}

function loadPrefs(): PersistedLocalPrefs {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultPrefs();
    const parsed = JSON.parse(raw) as Partial<PersistedLocalPrefs>;
    const fallback = createDefaultPrefs();
    return {
      ...fallback,
      ...parsed,
      communityFilters: { ...fallback.communityFilters, ...(parsed.communityFilters || {}) },
      eventFilters: { ...fallback.eventFilters, ...(parsed.eventFilters || {}) },
    };
  } catch {
    return createDefaultPrefs();
  }
}

function generateConfirmationCode(): string {
  const digits = Math.floor(1000 + Math.random() * 9000);
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const suffix =
    chars[Math.floor(Math.random() * chars.length)] +
    chars[Math.floor(Math.random() * chars.length)];
  return `CNX-${digits}-${suffix}`;
}

function formatEventDateDisplays(dateISO: string, timeStr: string, venue: string) {
  const dateObj = new Date(`${dateISO}T${timeStr || '16:00'}:00`);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const monthsTitle = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const dayName = days[dateObj.getDay()] || 'Sat';
  const dayNum = String(dateObj.getDate()).padStart(2, '0');
  const dayNoPad = String(dateObj.getDate());
  const monthIdx = dateObj.getMonth();
  const monthLabel = months[monthIdx] || 'NOV';
  const monthTitle = monthsTitle[monthIdx] || 'Nov';

  const [hhStr, mmStr] = (timeStr || '16:00').split(':');
  const hh = parseInt(hhStr || '16', 10);
  const mm = mmStr || '00';
  const ampm = hh >= 12 ? 'PM' : 'AM';
  const hh12 = hh % 12 === 0 ? 12 : hh % 12;
  const formattedTime = `${hh12}:${mm} ${ampm}`;
  const shortVenue = venue.split(',')[0].trim();

  return {
    dayLabel: dayNum,
    monthLabel,
    dateTimeDisplay: `${dayName} ${dayNoPad} ${monthTitle} · ${formattedTime}`,
    shortMetaDisplay: `${dayName} ${formattedTime} · ${shortVenue}`,
    isWeekend: dateObj.getDay() === 0 || dateObj.getDay() === 6,
  };
}

// DB row mappers
function mapDbCommunity(row: Record<string, unknown>): Community {
  return {
    id: String(row.id),
    name: String(row.name),
    interest: row.interest as Interest,
    memberCount: Number(row.member_count ?? 1),
    organizerName: String(row.organizer_name ?? 'Organizer'),
    organizerId: String(row.organizer_id ?? ''),
    isPublic: Boolean(row.is_public),
    verified: Boolean(row.verified),
    nextEventSummary: String(row.next_event_summary ?? 'No upcoming event yet'),
    icon: (row.icon as CommunityCategoryIcon) || 'code',
    image: row.image ? String(row.image) : undefined,
    about: String(row.about ?? ''),
    isActiveSortScore: Number(row.is_active_sort_score ?? 80),
  };
}

function mapDbEvent(row: Record<string, unknown>): ConnexaEvent {
  return {
    id: String(row.id),
    title: String(row.title),
    communityId: String(row.community_id),
    communityName: String(row.community_name),
    interest: row.interest as Interest,
    dateISO: String(row.date_iso),
    dayLabel: String(row.day_label),
    monthLabel: String(row.month_label),
    dateTimeDisplay: String(row.date_time_display),
    shortMetaDisplay: String(row.short_meta_display),
    timeStr: String(row.time_str),
    venue: String(row.venue),
    priceRs: Number(row.price_rs ?? 0),
    totalSeats: Number(row.total_seats ?? 1),
    seatsLeft: Number(row.seats_left ?? 0),
    organizerRegisteredCount:
      row.organizer_registered_count !== null && row.organizer_registered_count !== undefined
        ? Number(row.organizer_registered_count)
        : undefined,
    verified: Boolean(row.verified),
    image: row.image ? String(row.image) : undefined,
    about: String(row.about ?? ''),
    status: (row.status as 'upcoming' | 'ended') || 'upcoming',
    thisWeekend: Boolean(row.this_weekend),
    similarEventIds: Array.isArray(row.similar_event_ids)
      ? (row.similar_event_ids as string[])
      : [],
  };
}

function mapDbRegistration(row: Record<string, unknown>): Registration {
  return {
    code: String(row.code),
    eventId: String(row.event_id),
    userId: String(row.user_id),
    attendeeName: String(row.attendee_name),
    attendeeEmail: String(row.attendee_email),
    quantity: Number(row.quantity ?? 1),
    totalRs: Number(row.total_rs ?? 0),
    paymentMethod: (row.payment_method as Registration['paymentMethod']) || undefined,
    createdAt: String(row.created_at ?? new Date().toISOString()),
    status: (row.status as Registration['status']) || 'registered',
  };
}

export type AuthResult =
  | { ok: true; user: User; needsConfirmation?: false }
  | { ok: true; needsConfirmation: true; user?: undefined }
  | { ok: false; error: string };

interface AppContextValue {
  hasCompletedOnboarding: boolean;
  completeOnboarding: () => void;
  language: 'en';
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
  currentUser: User | null;
  communities: Community[];
  events: ConnexaEvent[];
  joinedCommunityIds: string[];
  pendingCommunityIds: string[];
  waitlistEventIds: string[];
  myRegistrations: Registration[];
  allRegistrations: Registration[];
  eventDraft: EventDraft | null;
  setEventDraft: (draft: EventDraft | null) => void;
  communityFilters: CommunityFilters;
  setCommunityFilters: (updater: CommunityFilters | ((prev: CommunityFilters) => CommunityFilters)) => void;
  eventFilters: EventFilters;
  setEventFilters: (updater: EventFilters | ((prev: EventFilters) => EventFilters)) => void;
  pendingJoinAction: PendingJoinAction;
  setPendingJoinAction: (action: PendingJoinAction) => void;

  // Auth
  login: (email: string, password: string) => Promise<AuthResult>;
  signup: (name: string, email: string, password: string, interests: Interest[]) => Promise<AuthResult>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<Pick<User, 'name' | 'interests' | 'notificationsEnabled'>>) => Promise<boolean>;

  // Communities
  joinCommunity: (communityId: string, silent?: boolean) => 'joined' | 'pending' | 'needs_auth';
  leaveCommunity: (communityId: string, silent?: boolean) => void;
  createCommunity: (data: { name: string; interest: Interest; isPublic: boolean; about: string }) => Promise<Community>;

  // Events & Registrations
  registerForEvent: (params: {
    eventId: string;
    attendeeName: string;
    attendeeEmail: string;
    quantity: number;
    paymentMethod?: 'Mobile wallet' | 'Debit / credit card';
  }) => Promise<Registration>;
  cancelRegistration: (code: string) => Promise<void>;
  joinWaitlist: (eventId: string) => Promise<void>;
  publishEvent: (draft: EventDraft) => Promise<ConnexaEvent>;
  cancelEventAsOrganizer: (eventId: string) => Promise<void>;
  updateEventAsOrganizer: (eventId: string, updates: Partial<ConnexaEvent>) => Promise<void>;
  submitReportOrSupport: (
    kind: 'report_community' | 'report_event' | 'report_fake' | 'support',
    targetName: string | null,
    message: string
  ) => Promise<void>;

  // Feedback / Toast / Dialogs
  toast: ToastState | null;
  showToast: (kind: ToastState['kind'], message: string, actionLabel?: string, onAction?: () => void) => void;
  dismissToast: () => void;
  shareContent: (title: string, urlPath: string) => Promise<void>;

  // Demo panel & simulated error/session/permission controls
  demoSettings: DemoSettings;
  updateDemoSettings: (updates: Partial<DemoSettings>) => void;
  demoPanelOpen: boolean;
  setDemoPanelOpen: (open: boolean) => void;
  registerLogoTap: () => void;
  resetDemoData: () => void;
  notificationsDeniedOpen: boolean;
  setNotificationsDeniedOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prefs, setPrefs] = useState<PersistedLocalPrefs>(loadPrefs);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [communities, setCommunities] = useState<Community[]>(
    () => prefs.cachedCommunities ?? (seedCommunities as Community[])
  );
  const [events, setEvents] = useState<ConnexaEvent[]>(
    () => prefs.cachedEvents ?? (seedEvents as ConnexaEvent[])
  );
  const [joinedCommunityIds, setJoinedCommunityIds] = useState<string[]>([]);
  const [pendingCommunityIds, setPendingCommunityIds] = useState<string[]>([]);
  const [waitlistEventIds, setWaitlistEventIds] = useState<string[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>(
    () => prefs.cachedRegistrations ?? []
  );

  const [demoSettings, setDemoSettings] = useState<DemoSettings>(DEFAULT_DEMO_SETTINGS);
  const [demoPanelOpen, setDemoPanelOpen] = useState(false);
  const [notificationsDeniedOpen, setNotificationsDeniedOpen] = useState(false);
  const [pendingJoinAction, setPendingJoinAction] = useState<PendingJoinAction>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const logoTapsRef = useRef<{ count: number; lastTap: number }>({ count: 0, lastTap: 0 });

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          ...prefs,
          cachedCommunities: communities,
          cachedEvents: events,
          cachedRegistrations: registrations,
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [prefs, communities, events, registrations]);

  const t = useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>) => translate('en', key, vars),
    []
  );

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    (kind: ToastState['kind'], message: string, actionLabel?: string, onAction?: () => void) => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), kind, message, actionLabel, onAction });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 4000);
    },
    []
  );

  const refreshPublicCatalog = useCallback(async () => {
    if (!supabase) return;
    const [commRes, evtRes] = await Promise.all([
      supabase.from('communities').select('*').order('is_active_sort_score', { ascending: false }),
      supabase.from('events').select('*').order('date_iso', { ascending: true }),
    ]);
    if (!commRes.error && commRes.data && commRes.data.length > 0) {
      setCommunities(commRes.data.map((r) => mapDbCommunity(r as Record<string, unknown>)));
    }
    if (!evtRes.error && evtRes.data && evtRes.data.length > 0) {
      setEvents(evtRes.data.map((r) => mapDbEvent(r as Record<string, unknown>)));
    }
  }, []);

  const loadUserWorkspace = useCallback(async (userId: string, fallbackEmail?: string, fallbackName?: string) => {
    if (!supabase) return null;

    const [profRes, memRes, regRes, waitRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
      supabase.from('community_memberships').select('community_id, status').eq('user_id', userId),
      supabase.from('registrations').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
      supabase.from('waitlist_entries').select('event_id').eq('user_id', userId),
    ]);

    let loadedUser: User;
    if (profRes.data) {
      const p = profRes.data as Record<string, unknown>;
      loadedUser = {
        id: String(p.id),
        name: String(p.name),
        email: String(p.email),
        password: '',
        role: p.role === 'organizer' ? 'organizer' : 'member',
        interests: Array.isArray(p.interests) ? (p.interests as Interest[]) : [],
        notificationsEnabled: Boolean(p.notifications_enabled ?? true),
      };
    } else {
      loadedUser = {
        id: userId,
        name: fallbackName || fallbackEmail?.split('@')[0] || 'Member',
        email: fallbackEmail || '',
        password: '',
        role: fallbackEmail?.toLowerCase() === 'sana@example.com' ? 'organizer' : 'member',
        interests: [],
        notificationsEnabled: true,
      };
    }

    setCurrentUser(loadedUser);

    if (memRes.data) {
      setJoinedCommunityIds(
        memRes.data.filter((m) => m.status === 'joined').map((m) => String(m.community_id))
      );
      setPendingCommunityIds(
        memRes.data.filter((m) => m.status === 'pending').map((m) => String(m.community_id))
      );
    }

    if (regRes.data) {
      setRegistrations(regRes.data.map((r) => mapDbRegistration(r as Record<string, unknown>)));
    }

    if (waitRes.data) {
      setWaitlistEventIds(waitRes.data.map((w) => String(w.event_id)));
    }

    return loadedUser;
  }, []);

  // Initial load & Supabase Auth session subscription
  useEffect(() => {
    void refreshPublicCatalog();
    if (!supabase) return;

    let mounted = true;

    void supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      if (data.session?.user) {
        const u = data.session.user;
        void loadUserWorkspace(u.id, u.email, u.user_metadata?.name as string | undefined);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      if (session?.user) {
        const u = session.user;
        void loadUserWorkspace(u.id, u.email, u.user_metadata?.name as string | undefined);
      } else {
        setCurrentUser(null);
        setJoinedCommunityIds([]);
        setPendingCommunityIds([]);
        setWaitlistEventIds([]);
        setRegistrations([]);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadUserWorkspace, refreshPublicCatalog]);

  const leaveCommunity = useCallback(
    (communityId: string, silent = false) => {
      if (!currentUser) return;
      const wasJoined = joinedCommunityIds.includes(communityId);
      setJoinedCommunityIds((prev) => prev.filter((id) => id !== communityId));
      setPendingCommunityIds((prev) => prev.filter((id) => id !== communityId));
      if (wasJoined) {
        setCommunities((prev) =>
          prev.map((c) =>
            c.id === communityId ? { ...c, memberCount: Math.max(0, c.memberCount - 1) } : c
          )
        );
      }

      if (supabase && !demoSettings.simulateOffline) {
        void supabase
          .from('community_memberships')
          .delete()
          .eq('community_id', communityId)
          .eq('user_id', currentUser.id)
          .then(() => refreshPublicCatalog());
      }

      if (!silent) {
        showToast('info', 'Left community');
      }
    },
    [currentUser, joinedCommunityIds, demoSettings.simulateOffline, refreshPublicCatalog, showToast]
  );

  const joinCommunity = useCallback(
    (communityId: string, silent = false): 'joined' | 'pending' | 'needs_auth' => {
      if (!currentUser) {
        return 'needs_auth';
      }
      const comm = communities.find((c) => c.id === communityId);
      if (!comm) return 'joined';

      if (comm.isPublic) {
        if (!joinedCommunityIds.includes(communityId)) {
          setJoinedCommunityIds((prev) => [...prev, communityId]);
          setCommunities((prev) =>
            prev.map((c) => (c.id === communityId ? { ...c, memberCount: c.memberCount + 1 } : c))
          );

          if (supabase && !demoSettings.simulateOffline) {
            void supabase
              .from('community_memberships')
              .upsert(
                { community_id: communityId, user_id: currentUser.id, status: 'joined' },
                { onConflict: 'community_id,user_id' }
              )
              .then(() => refreshPublicCatalog());
          }
        }
        if (!silent) {
          showToast('success', `You joined ${comm.name}`, 'Undo', () => {
            leaveCommunity(communityId, true);
          });
        }
        return 'joined';
      } else {
        if (!pendingCommunityIds.includes(communityId)) {
          setPendingCommunityIds((prev) => [...prev, communityId]);
          if (supabase && !demoSettings.simulateOffline) {
            void supabase
              .from('community_memberships')
              .upsert(
                { community_id: communityId, user_id: currentUser.id, status: 'pending' },
                { onConflict: 'community_id,user_id' }
              );
          }
        }
        if (!silent) {
          showToast('info', 'Request sent. The organizer will review it.');
        }
        return 'pending';
      }
    },
    [
      currentUser,
      communities,
      joinedCommunityIds,
      pendingCommunityIds,
      demoSettings.simulateOffline,
      refreshPublicCatalog,
      showToast,
      leaveCommunity,
    ]
  );

  // Auto-complete any pending community Join/Request as soon as auth succeeds
  useEffect(() => {
    if (!currentUser || !pendingJoinAction) return;
    const { communityId } = pendingJoinAction;
    setPendingJoinAction(null);
    joinCommunity(communityId);
  }, [currentUser, pendingJoinAction, joinCommunity]);

  const completeOnboarding = useCallback(() => {
    setPrefs((prev) => ({ ...prev, hasCompletedOnboarding: true }));
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      if (!supabase) {
        return { ok: false, error: 'Supabase is not configured.' };
      }
      const normalized = email.trim().toLowerCase();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalized,
        password,
      });

      if (error || !data.user) {
        return { ok: false, error: 'Wrong email or password. Try again.' };
      }

      setPrefs((prev) => ({ ...prev, hasCompletedOnboarding: true }));
      setDemoSettings((prev) => ({ ...prev, sessionExpired: false }));
      const loaded = await loadUserWorkspace(
        data.user.id,
        data.user.email,
        data.user.user_metadata?.name as string | undefined
      );
      await refreshPublicCatalog();
      return {
        ok: true,
        user: loaded ?? {
          id: data.user.id,
          name: data.user.email?.split('@')[0] || 'Member',
          email: normalized,
          password: '',
          role: 'member',
          interests: [],
          notificationsEnabled: true,
        },
      };
    },
    [loadUserWorkspace, refreshPublicCatalog]
  );

  const signup = useCallback(
    async (name: string, email: string, password: string, interests: Interest[]): Promise<AuthResult> => {
      if (!supabase) {
        return { ok: false, error: 'Supabase is not configured.' };
      }
      const normalized = email.trim().toLowerCase();
      const { data, error } = await supabase.auth.signUp({
        email: normalized,
        password,
        options: {
          data: {
            name: name.trim(),
            interests,
          },
        },
      });

      if (error) {
        const msg = error.message.toLowerCase();
        if (msg.includes('already registered') || msg.includes('already exists')) {
          return { ok: false, error: 'This email already has an account. Log in instead.' };
        }
        if (msg.includes('invalid')) {
          return {
            ok: false,
            error: 'Please use a valid real email domain (e.g. gmail.com or outlook.com).',
          };
        }
        return { ok: false, error: error.message };
      }

      setPrefs((prev) => ({ ...prev, hasCompletedOnboarding: true }));
      setDemoSettings((prev) => ({ ...prev, sessionExpired: false }));

      if (!data.session || !data.user) {
        return { ok: true, needsConfirmation: true };
      }

      const loaded = await loadUserWorkspace(data.user.id, normalized, name.trim());
      return {
        ok: true,
        user: loaded ?? {
          id: data.user.id,
          name: name.trim(),
          email: normalized,
          password: '',
          role: 'member',
          interests,
          notificationsEnabled: true,
        },
      };
    },
    [loadUserWorkspace]
  );

  const logout = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setCurrentUser(null);
    setJoinedCommunityIds([]);
    setPendingCommunityIds([]);
    setWaitlistEventIds([]);
    setRegistrations([]);
    showToast('info', 'You logged out');
  }, [showToast]);

  const updateProfile = useCallback(
    async (updates: Partial<Pick<User, 'name' | 'interests' | 'notificationsEnabled'>>): Promise<boolean> => {
      if (!currentUser) return false;
      const previousUser = currentUser;
      setCurrentUser((prev) => (prev ? { ...prev, ...updates } : prev));
      if (supabase && !demoSettings.simulateOffline) {
        const payload: Record<string, unknown> = {};
        if (updates.name !== undefined) payload.name = updates.name;
        if (updates.interests !== undefined) payload.interests = updates.interests;
        if (updates.notificationsEnabled !== undefined) {
          payload.notifications_enabled = updates.notificationsEnabled;
        }
        const { error } = await supabase
          .from('profiles')
          .update(payload)
          .eq('id', currentUser.id);
        if (error) {
          setCurrentUser(previousUser);
          showToast('error', 'Could not save profile changes. Please try again.');
          return false;
        }
        if (updates.name !== undefined || updates.interests !== undefined) {
          await supabase.auth.updateUser({
            data: {
              name: updates.name ?? previousUser.name,
              interests: updates.interests ?? previousUser.interests,
            },
          });
        }
      }
      return true;
    },
    [currentUser, demoSettings.simulateOffline, showToast]
  );

  const createCommunity = useCallback(
    async (data: { name: string; interest: Interest; isPublic: boolean; about: string }) => {
      const iconMap: Record<Interest, Community['icon']> = {
        'Tech and workshops': 'code',
        Photography: 'camera',
        'Sports and fitness': 'activity',
        Gaming: 'gamepad',
        'Books and learning': 'book-open',
        'Music and arts': 'music',
        Volunteering: 'heart',
      };
      const imageMap: Record<Interest, string> = {
        'Tech and workshops': '/images/tech-code.jpg',
        Photography: '/images/photography-walk.jpg',
        'Sports and fitness': '/images/futsal-sports.jpg',
        Gaming: '/images/gaming-lounge.jpg',
        'Books and learning': '/images/book-circle.svg',
        'Music and arts': '/images/avatar-sana.jpg',
        Volunteering: '/images/avatar-hamza.jpg',
      };
      const id = `comm-${Date.now()}`;
      const newComm: Community = {
        id,
        name: data.name.trim(),
        interest: data.interest,
        memberCount: 1,
        organizerName: currentUser?.name || 'Organizer',
        organizerId: currentUser?.id || '',
        isPublic: data.isPublic,
        verified: true,
        nextEventSummary: 'No upcoming event yet',
        icon: iconMap[data.interest] || 'code',
        image: imageMap[data.interest],
        about: data.about.trim(),
        isActiveSortScore: 90,
      };

      setCommunities((prev) => [newComm, ...prev]);
      if (currentUser) {
        setJoinedCommunityIds((prev) => [...prev, id]);
      }

      if (supabase && currentUser && !demoSettings.simulateOffline) {
        const { error } = await supabase.from('communities').insert({
          id,
          name: newComm.name,
          interest: newComm.interest,
          member_count: 1,
          organizer_name: newComm.organizerName,
          organizer_id: currentUser.id,
          is_public: newComm.isPublic,
          verified: true,
          next_event_summary: newComm.nextEventSummary,
          icon: newComm.icon,
          image: newComm.image,
          about: newComm.about,
          is_active_sort_score: 90,
        });
        if (!error) {
          await supabase.from('community_memberships').insert({
            community_id: id,
            user_id: currentUser.id,
            status: 'joined',
          });
        }
      }
      return newComm;
    },
    [currentUser, demoSettings.simulateOffline]
  );

  const registerForEvent = useCallback(
    async (params: {
      eventId: string;
      attendeeName: string;
      attendeeEmail: string;
      quantity: number;
      paymentMethod?: 'Mobile wallet' | 'Debit / credit card';
    }): Promise<Registration> => {
      const ev = events.find((e) => e.id === params.eventId);
      const totalRs = ev ? ev.priceRs * params.quantity : 0;
      const code = generateConfirmationCode();
      const userId = currentUser?.id || 'guest';

      const optimisticReg: Registration = {
        code,
        eventId: params.eventId,
        userId,
        attendeeName: params.attendeeName.trim(),
        attendeeEmail: params.attendeeEmail.trim(),
        quantity: params.quantity,
        totalRs,
        paymentMethod: totalRs > 0 ? params.paymentMethod || 'Mobile wallet' : undefined,
        createdAt: new Date().toISOString(),
        status: totalRs > 0 ? 'ticket_ready' : 'registered',
      };

      if (supabase && currentUser && !demoSettings.simulateOffline) {
        const { data, error } = await supabase.rpc('book_event_seats', {
          p_event_id: params.eventId,
          p_code: code,
          p_attendee_name: params.attendeeName.trim(),
          p_attendee_email: params.attendeeEmail.trim(),
          p_quantity: params.quantity,
          p_payment_method: totalRs > 0 ? params.paymentMethod || 'Mobile wallet' : null,
        });

        if (error) {
          throw new Error(error.message);
        }

        const savedReg = data
          ? mapDbRegistration(data as Record<string, unknown>)
          : optimisticReg;

        setRegistrations((prev) => [savedReg, ...prev]);
        await refreshPublicCatalog();
        return savedReg;
      }

      // Guest / offline fallback
      setRegistrations((prev) => [optimisticReg, ...prev]);
      setEvents((prev) =>
        prev.map((e) =>
          e.id === params.eventId
            ? {
                ...e,
                seatsLeft: Math.max(0, e.seatsLeft - params.quantity),
                organizerRegisteredCount:
                  e.organizerRegisteredCount !== undefined
                    ? e.organizerRegisteredCount + params.quantity
                    : undefined,
              }
            : e
        )
      );
      return optimisticReg;
    },
    [currentUser, events, demoSettings.simulateOffline, refreshPublicCatalog]
  );

  const cancelRegistration = useCallback(
    async (code: string) => {
      const target = registrations.find((r) => r.code === code);
      if (!target) return;

      setRegistrations((prev) => prev.filter((r) => r.code !== code));
      setEvents((prev) =>
        prev.map((e) =>
          e.id === target.eventId
            ? {
                ...e,
                seatsLeft: Math.min(e.totalSeats, e.seatsLeft + target.quantity),
                organizerRegisteredCount:
                  e.organizerRegisteredCount !== undefined
                    ? Math.max(0, e.organizerRegisteredCount - target.quantity)
                    : undefined,
              }
            : e
        )
      );

      if (supabase && currentUser && !demoSettings.simulateOffline) {
        await supabase.rpc('cancel_event_registration', { p_code: code });
        await refreshPublicCatalog();
      }

      showToast('info', 'Registration cancelled. Your seat is back.');
    },
    [registrations, currentUser, demoSettings.simulateOffline, refreshPublicCatalog, showToast]
  );

  const joinWaitlist = useCallback(
    async (eventId: string) => {
      if (!currentUser) {
        showToast('info', 'Joined waitlist');
        return;
      }
      if (!waitlistEventIds.includes(eventId)) {
        setWaitlistEventIds((prev) => [...prev, eventId]);
        if (supabase && !demoSettings.simulateOffline) {
          await supabase
            .from('waitlist_entries')
            .upsert({ event_id: eventId, user_id: currentUser.id }, { onConflict: 'event_id,user_id' });
        }
      }
      showToast('success', "You're on the waitlist. We'll notify you if a seat opens.");
    },
    [currentUser, waitlistEventIds, demoSettings.simulateOffline, showToast]
  );

  const publishEvent = useCallback(
    async (draft: EventDraft): Promise<ConnexaEvent> => {
      const comm = communities.find((c) => c.id === draft.communityId);
      const formatted = formatEventDateDisplays(draft.dateISO, draft.timeStr, draft.venue);
      const seatsNum = Math.max(1, parseInt(draft.seats, 10) || 30);
      const priceNum =
        draft.entryType === 'free' ? 0 : Math.max(1, parseInt(draft.priceRs, 10) || 500);

      const id = `evt-${Date.now()}`;
      const newEvent: ConnexaEvent = {
        id,
        title: draft.name.trim(),
        communityId: draft.communityId,
        communityName: comm?.name || 'Photography Faisalabad',
        interest: comm?.interest || 'Photography',
        dateISO: draft.dateISO,
        dayLabel: formatted.dayLabel,
        monthLabel: formatted.monthLabel,
        dateTimeDisplay: formatted.dateTimeDisplay,
        shortMetaDisplay: formatted.shortMetaDisplay,
        timeStr: draft.timeStr,
        venue: draft.venue.trim(),
        priceRs: priceNum,
        totalSeats: seatsNum,
        seatsLeft: seatsNum,
        organizerRegisteredCount: 0,
        verified: true,
        image: comm?.image || '/images/photography-walk.jpg',
        about:
          draft.description.trim() ||
          `Hosted by ${comm?.name || 'Connexa community'}. Join us at ${draft.venue.trim()}.`,
        status: 'upcoming',
        thisWeekend: formatted.isWeekend,
      };

      if (supabase && currentUser && !demoSettings.simulateOffline) {
        const { error } = await supabase.from('events').insert({
          id: newEvent.id,
          title: newEvent.title,
          community_id: newEvent.communityId,
          community_name: newEvent.communityName,
          interest: newEvent.interest,
          date_iso: newEvent.dateISO,
          day_label: newEvent.dayLabel,
          month_label: newEvent.monthLabel,
          date_time_display: newEvent.dateTimeDisplay,
          short_meta_display: newEvent.shortMetaDisplay,
          time_str: newEvent.timeStr,
          venue: newEvent.venue,
          price_rs: newEvent.priceRs,
          total_seats: newEvent.totalSeats,
          seats_left: newEvent.seatsLeft,
          organizer_registered_count: 0,
          verified: true,
          image: newEvent.image,
          about: newEvent.about,
          status: 'upcoming',
          this_weekend: Boolean(newEvent.thisWeekend),
          similar_event_ids: [],
          created_by: currentUser.id,
        });
        if (error) {
          throw new Error(error.message);
        }
      }

      setEvents((prev) => [newEvent, ...prev]);
      setPrefs((prev) => ({ ...prev, eventDraft: null }));
      return newEvent;
    },
    [communities, currentUser, demoSettings.simulateOffline]
  );

  const cancelEventAsOrganizer = useCallback(
    async (eventId: string) => {
      setEvents((prev) => prev.filter((e) => e.id !== eventId));
      setRegistrations((prev) => prev.filter((r) => r.eventId !== eventId));
      if (supabase && currentUser && !demoSettings.simulateOffline) {
        await supabase.from('events').delete().eq('id', eventId);
      }
      showToast('info', 'Event cancelled');
    },
    [currentUser, demoSettings.simulateOffline, showToast]
  );

  const updateEventAsOrganizer = useCallback(
    async (eventId: string, updates: Partial<ConnexaEvent>) => {
      setEvents((prev) => prev.map((e) => (e.id === eventId ? { ...e, ...updates } : e)));
      if (supabase && currentUser && !demoSettings.simulateOffline) {
        const payload: Record<string, unknown> = {};
        if (updates.title !== undefined) payload.title = updates.title;
        if (updates.venue !== undefined) payload.venue = updates.venue;
        if (updates.totalSeats !== undefined) payload.total_seats = updates.totalSeats;
        if (updates.priceRs !== undefined) payload.price_rs = updates.priceRs;
        if (updates.about !== undefined) payload.about = updates.about;
        await supabase.from('events').update(payload).eq('id', eventId);
      }
    },
    [currentUser, demoSettings.simulateOffline]
  );

  const submitReportOrSupport = useCallback(
    async (
      kind: 'report_community' | 'report_event' | 'report_fake' | 'support',
      targetName: string | null,
      message: string
    ) => {
      if (supabase && !demoSettings.simulateOffline) {
        await supabase.from('reports_and_messages').insert({
          kind,
          target_name: targetName,
          message,
          user_id: currentUser?.id ?? null,
        });
      }
    },
    [currentUser, demoSettings.simulateOffline]
  );

  const setEventDraft = useCallback((eventDraft: EventDraft | null) => {
    setPrefs((prev) => ({ ...prev, eventDraft }));
  }, []);

  const setCommunityFilters = useCallback(
    (updater: CommunityFilters | ((prev: CommunityFilters) => CommunityFilters)) => {
      setPrefs((prev) => ({
        ...prev,
        communityFilters:
          typeof updater === 'function' ? updater(prev.communityFilters) : updater,
      }));
    },
    []
  );

  const setEventFilters = useCallback(
    (updater: EventFilters | ((prev: EventFilters) => EventFilters)) => {
      setPrefs((prev) => ({
        ...prev,
        eventFilters: typeof updater === 'function' ? updater(prev.eventFilters) : updater,
      }));
    },
    []
  );

  const shareContent = useCallback(
    async (title: string, urlPath: string) => {
      const fullUrl = `${window.location.origin}${window.location.pathname}#${urlPath}`;
      if (navigator.share) {
        try {
          await navigator.share({ title, url: fullUrl });
          return;
        } catch {
          // user cancelled or share unavailable — fallback to clipboard
        }
      }
      try {
        await navigator.clipboard.writeText(fullUrl);
      } catch {
        // clipboard fallback ignored
      }
      showToast('success', 'Event link copied');
    },
    [showToast]
  );

  const updateDemoSettings = useCallback((updates: Partial<DemoSettings>) => {
    setDemoSettings((prev) => ({ ...prev, ...updates }));
  }, []);

  const registerLogoTap = useCallback(() => {
    const now = Date.now();
    if (now - logoTapsRef.current.lastTap > 1800) {
      logoTapsRef.current.count = 1;
    } else {
      logoTapsRef.current.count += 1;
    }
    logoTapsRef.current.lastTap = now;
    if (logoTapsRef.current.count >= 5) {
      logoTapsRef.current.count = 0;
      setDemoPanelOpen((prev) => !prev);
    }
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createDefaultPrefs();
    fresh.hasCompletedOnboarding = true;
    setPrefs(fresh);
    setDemoSettings(DEFAULT_DEMO_SETTINGS);
    setPendingJoinAction(null);
    if (supabase) {
      void supabase.auth.signOut();
    }
    setCurrentUser(null);
    void refreshPublicCatalog();
    showToast('info', 'Demo filters & session reset');
  }, [refreshPublicCatalog, showToast]);

  const myRegistrations = useMemo(() => {
    if (!currentUser) return registrations;
    return registrations.filter((r) => r.userId === currentUser.id);
  }, [currentUser, registrations]);

  const value: AppContextValue = {
    hasCompletedOnboarding: prefs.hasCompletedOnboarding,
    completeOnboarding,
    language: 'en',
    t,
    currentUser,
    communities,
    events,
    joinedCommunityIds,
    pendingCommunityIds,
    waitlistEventIds,
    myRegistrations,
    allRegistrations: registrations,
    eventDraft: prefs.eventDraft,
    setEventDraft,
    communityFilters: prefs.communityFilters,
    setCommunityFilters,
    eventFilters: prefs.eventFilters,
    setEventFilters,
    pendingJoinAction,
    setPendingJoinAction,
    login,
    signup,
    logout,
    updateProfile,
    joinCommunity,
    leaveCommunity,
    createCommunity,
    registerForEvent,
    cancelRegistration,
    joinWaitlist,
    publishEvent,
    cancelEventAsOrganizer,
    updateEventAsOrganizer,
    submitReportOrSupport,
    toast,
    showToast,
    dismissToast,
    shareContent,
    demoSettings,
    updateDemoSettings,
    demoPanelOpen,
    setDemoPanelOpen,
    registerLogoTap,
    resetDemoData,
    notificationsDeniedOpen,
    setNotificationsDeniedOpen,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
