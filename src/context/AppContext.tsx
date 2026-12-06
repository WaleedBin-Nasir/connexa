import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import seedUsers from '../data/users.json';
import seedCommunities from '../data/communities.json';
import seedEvents from '../data/events.json';
import { translate, type TranslationKey } from '../i18n/translations';
import type {
  Community,
  ConnexaEvent,
  DemoSettings,
  EventDraft,
  Interest,
  PendingJoinAction,
  Registration,
  User,
} from '../types';

const STORAGE_KEY = 'connexa_app_state_v1';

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

interface PersistedState {
  hasCompletedOnboarding: boolean;
  users: User[];
  currentUserId: string | null;
  communities: Community[];
  events: ConnexaEvent[];
  joinedCommunityIdsByUser: Record<string, string[]>;
  pendingCommunityIdsByUser: Record<string, string[]>;
  waitlistEventIdsByUser: Record<string, string[]>;
  registrations: Registration[];
  eventDraft: EventDraft | null;
  communityFilters: CommunityFilters;
  eventFilters: EventFilters;
}

const DEFAULT_DEMO_SETTINGS: DemoSettings = {
  simulateOffline: false,
  simulateServerError: false,
  slowNetwork: false,
  failNextPayment: false,
  failNextPublish: false,
  sessionExpired: false,
};

const INITIAL_REGISTRATIONS: Registration[] = [
  {
    code: 'CNX-4821-7F',
    eventId: 'evt-photo-walk',
    userId: 'usr-hamza',
    attendeeName: 'Hamza Raza',
    attendeeEmail: 'hamza@example.com',
    quantity: 1,
    totalRs: 500,
    paymentMethod: 'Mobile wallet',
    createdAt: '2026-11-11T10:15:00.000Z',
    status: 'ticket_ready',
  },
  {
    code: 'CNX-3109-2B',
    eventId: 'evt-futsal-night',
    userId: 'usr-hamza',
    attendeeName: 'Hamza Raza',
    attendeeEmail: 'hamza@example.com',
    quantity: 1,
    totalRs: 0,
    createdAt: '2026-11-12T08:40:00.000Z',
    status: 'registered',
  },
];

function createDefaultPersistedState(): PersistedState {
  return {
    hasCompletedOnboarding: false,
    users: seedUsers as User[],
    currentUserId: null,
    communities: seedCommunities as Community[],
    events: seedEvents as ConnexaEvent[],
    joinedCommunityIdsByUser: {
      'usr-hamza': ['comm-tech-society'],
      'usr-sana': ['comm-photography-faisalabad'],
    },
    pendingCommunityIdsByUser: {
      'usr-hamza': ['comm-photography-faisalabad'],
    },
    waitlistEventIdsByUser: {},
    registrations: INITIAL_REGISTRATIONS,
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

function loadState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultPersistedState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const fallback = createDefaultPersistedState();
    return {
      ...fallback,
      ...parsed,
      communityFilters: { ...fallback.communityFilters, ...(parsed.communityFilters || {}) },
      eventFilters: { ...fallback.eventFilters, ...(parsed.eventFilters || {}) },
    };
  } catch {
    return createDefaultPersistedState();
  }
}

function generateConfirmationCode(): string {
  const digits = Math.floor(1000 + Math.random() * 9000);
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const suffix = chars[Math.floor(Math.random() * chars.length)] + chars[Math.floor(Math.random() * chars.length)];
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

interface AppContextValue {
  hasCompletedOnboarding: boolean;
  completeOnboarding: () => void;
  language: 'en';
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
  currentUser: User | null;
  users: User[];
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
  login: (email: string, password: string) => { ok: true; user: User } | { ok: false; error: string };
  signup: (name: string, email: string, password: string, interests: Interest[]) => { ok: true; user: User } | { ok: false; error: string };
  logout: () => void;
  updateProfile: (updates: Partial<Pick<User, 'name' | 'interests' | 'notificationsEnabled'>>) => void;

  // Communities
  joinCommunity: (communityId: string, silent?: boolean) => 'joined' | 'pending' | 'needs_auth';
  leaveCommunity: (communityId: string, silent?: boolean) => void;
  createCommunity: (data: { name: string; interest: Interest; isPublic: boolean; about: string }) => Community;

  // Events & Registrations
  registerForEvent: (params: {
    eventId: string;
    attendeeName: string;
    attendeeEmail: string;
    quantity: number;
    paymentMethod?: 'Mobile wallet' | 'Debit / credit card';
  }) => Registration;
  cancelRegistration: (code: string) => void;
  joinWaitlist: (eventId: string) => void;
  publishEvent: (draft: EventDraft) => ConnexaEvent;
  cancelEventAsOrganizer: (eventId: string) => void;
  updateEventAsOrganizer: (eventId: string, updates: Partial<ConnexaEvent>) => void;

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
  const [state, setState] = useState<PersistedState>(loadState);
  const [demoSettings, setDemoSettings] = useState<DemoSettings>(DEFAULT_DEMO_SETTINGS);
  const [demoPanelOpen, setDemoPanelOpen] = useState(false);
  const [notificationsDeniedOpen, setNotificationsDeniedOpen] = useState(false);
  const [pendingJoinAction, setPendingJoinAction] = useState<PendingJoinAction>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const logoTapsRef = useRef<{ count: number; lastTap: number }>({ count: 0, lastTap: 0 });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const t = useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>) =>
      translate('en', key, vars),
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

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) || null,
    [state.users, state.currentUserId]
  );

  // Auto-complete any pending community Join/Request as soon as auth succeeds
  useEffect(() => {
    if (!currentUser || !pendingJoinAction) return;
    const { communityId } = pendingJoinAction;
    const comm = state.communities.find((c) => c.id === communityId);
    setPendingJoinAction(null);
    if (!comm) return;

    if (comm.isPublic) {
      setState((prev) => {
        const list = prev.joinedCommunityIdsByUser[currentUser.id] || [];
        if (list.includes(communityId)) return prev;
        return {
          ...prev,
          joinedCommunityIdsByUser: {
            ...prev.joinedCommunityIdsByUser,
            [currentUser.id]: [...list, communityId],
          },
          communities: prev.communities.map((c) =>
            c.id === communityId ? { ...c, memberCount: c.memberCount + 1 } : c
          ),
        };
      });
      showToast('success', `You joined ${comm.name}`, 'Undo', () => {
        setState((prev) => {
          const list = prev.joinedCommunityIdsByUser[currentUser.id] || [];
          const wasJoined = list.includes(communityId);
          return {
            ...prev,
            joinedCommunityIdsByUser: {
              ...prev.joinedCommunityIdsByUser,
              [currentUser.id]: list.filter((id) => id !== communityId),
            },
            communities: wasJoined
              ? prev.communities.map((c) =>
                  c.id === communityId
                    ? { ...c, memberCount: Math.max(0, c.memberCount - 1) }
                    : c
                )
              : prev.communities,
          };
        });
      });
    } else {
      setState((prev) => {
        const list = prev.pendingCommunityIdsByUser[currentUser.id] || [];
        if (list.includes(communityId)) return prev;
        return {
          ...prev,
          pendingCommunityIdsByUser: {
            ...prev.pendingCommunityIdsByUser,
            [currentUser.id]: [...list, communityId],
          },
        };
      });
      showToast('info', 'Request sent. The organizer will review it.');
    }
  }, [currentUser, pendingJoinAction, state.communities, showToast]);

  const joinedCommunityIds = useMemo(() => {
    if (!currentUser) return [];
    return state.joinedCommunityIdsByUser[currentUser.id] || [];
  }, [currentUser, state.joinedCommunityIdsByUser]);

  const pendingCommunityIds = useMemo(() => {
    if (!currentUser) return [];
    return state.pendingCommunityIdsByUser[currentUser.id] || [];
  }, [currentUser, state.pendingCommunityIdsByUser]);

  const waitlistEventIds = useMemo(() => {
    if (!currentUser) return [];
    return state.waitlistEventIdsByUser[currentUser.id] || [];
  }, [currentUser, state.waitlistEventIdsByUser]);

  const myRegistrations = useMemo(() => {
    if (!currentUser) return [];
    return state.registrations.filter((r) => r.userId === currentUser.id);
  }, [currentUser, state.registrations]);

  const completeOnboarding = useCallback(() => {
    setState((prev) => ({ ...prev, hasCompletedOnboarding: true }));
  }, []);

  const login = useCallback((email: string, password: string) => {
    const normalized = email.trim().toLowerCase();
    const found = state.users.find(
      (u) => u.email.toLowerCase() === normalized && u.password === password
    );
    if (!found) {
      return { ok: false as const, error: 'Wrong email or password. Try again.' };
    }
    setState((prev) => ({
      ...prev,
      hasCompletedOnboarding: true,
      currentUserId: found.id,
    }));
    setDemoSettings((prev) => ({ ...prev, sessionExpired: false }));
    return { ok: true as const, user: found };
  }, [state.users]);

  const signup = useCallback(
    (name: string, email: string, password: string, interests: Interest[]) => {
      const normalized = email.trim().toLowerCase();
      const exists = state.users.some((u) => u.email.toLowerCase() === normalized);
      if (exists) {
        return {
          ok: false as const,
          error: 'This email already has an account. Log in instead.',
        };
      }
      const newUser: User = {
        id: `usr-${Date.now()}`,
        name: name.trim(),
        email: normalized,
        password,
        role: 'member',
        interests,
        notificationsEnabled: true,
      };
      setState((prev) => ({
        ...prev,
        hasCompletedOnboarding: true,
        users: [...prev.users, newUser],
        currentUserId: newUser.id,
      }));
      setDemoSettings((prev) => ({ ...prev, sessionExpired: false }));
      return { ok: true as const, user: newUser };
    },
    [state.users]
  );

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    showToast('info', 'You logged out');
  }, [showToast]);

  const updateProfile = useCallback(
    (updates: Partial<Pick<User, 'name' | 'interests' | 'notificationsEnabled'>>) => {
      if (!currentUser) return;
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, ...updates } : u)),
      }));
    },
    [currentUser]
  );

  const leaveCommunity = useCallback(
    (communityId: string, silent = false) => {
      if (!currentUser) return;
      setState((prev) => {
        const currentJoined = prev.joinedCommunityIdsByUser[currentUser.id] || [];
        const currentPending = prev.pendingCommunityIdsByUser[currentUser.id] || [];
        const wasJoined = currentJoined.includes(communityId);
        return {
          ...prev,
          joinedCommunityIdsByUser: {
            ...prev.joinedCommunityIdsByUser,
            [currentUser.id]: currentJoined.filter((id) => id !== communityId),
          },
          pendingCommunityIdsByUser: {
            ...prev.pendingCommunityIdsByUser,
            [currentUser.id]: currentPending.filter((id) => id !== communityId),
          },
          communities: wasJoined
            ? prev.communities.map((c) =>
                c.id === communityId ? { ...c, memberCount: Math.max(0, c.memberCount - 1) } : c
              )
            : prev.communities,
        };
      });
      if (!silent) {
        showToast('info', 'Left community');
      }
    },
    [currentUser, showToast]
  );

  const joinCommunity = useCallback(
    (communityId: string, silent = false): 'joined' | 'pending' | 'needs_auth' => {
      if (!currentUser) {
        return 'needs_auth';
      }
      const comm = state.communities.find((c) => c.id === communityId);
      if (!comm) return 'joined';

      if (comm.isPublic) {
        setState((prev) => {
          const list = prev.joinedCommunityIdsByUser[currentUser.id] || [];
          if (list.includes(communityId)) return prev;
          return {
            ...prev,
            joinedCommunityIdsByUser: {
              ...prev.joinedCommunityIdsByUser,
              [currentUser.id]: [...list, communityId],
            },
            communities: prev.communities.map((c) =>
              c.id === communityId ? { ...c, memberCount: c.memberCount + 1 } : c
            ),
          };
        });
        if (!silent) {
          showToast('success', `You joined ${comm.name}`, 'Undo', () => {
            leaveCommunity(communityId, true);
          });
        }
        return 'joined';
      } else {
        setState((prev) => {
          const list = prev.pendingCommunityIdsByUser[currentUser.id] || [];
          if (list.includes(communityId)) return prev;
          return {
            ...prev,
            pendingCommunityIdsByUser: {
              ...prev.pendingCommunityIdsByUser,
              [currentUser.id]: [...list, communityId],
            },
          };
        });
        if (!silent) {
          showToast('info', 'Request sent. The organizer will review it.');
        }
        return 'pending';
      }
    },
    [currentUser, state.communities, showToast, leaveCommunity]
  );

  const createCommunity = useCallback(
    (data: { name: string; interest: Interest; isPublic: boolean; about: string }) => {
      const iconMap: Record<Interest, Community['icon']> = {
        'Tech and workshops': 'code',
        Photography: 'camera',
        'Sports and fitness': 'activity',
        Gaming: 'gamepad',
        'Books and learning': 'book-open',
        'Music and arts': 'music',
        Volunteering: 'heart',
      };
      const newComm: Community = {
        id: `comm-${Date.now()}`,
        name: data.name.trim(),
        interest: data.interest,
        memberCount: 1,
        organizerName: currentUser?.name || 'Organizer',
        organizerId: currentUser?.id || 'usr-sana',
        isPublic: data.isPublic,
        verified: true,
        nextEventSummary: 'No upcoming event yet',
        icon: iconMap[data.interest] || 'code',
        about: data.about.trim(),
        isActiveSortScore: 90,
      };
      setState((prev) => ({
        ...prev,
        communities: [newComm, ...prev.communities],
        joinedCommunityIdsByUser: currentUser
          ? {
              ...prev.joinedCommunityIdsByUser,
              [currentUser.id]: [...(prev.joinedCommunityIdsByUser[currentUser.id] || []), newComm.id],
            }
          : prev.joinedCommunityIdsByUser,
      }));
      return newComm;
    },
    [currentUser]
  );

  const registerForEvent = useCallback(
    (params: {
      eventId: string;
      attendeeName: string;
      attendeeEmail: string;
      quantity: number;
      paymentMethod?: 'Mobile wallet' | 'Debit / credit card';
    }): Registration => {
      const ev = state.events.find((e) => e.id === params.eventId);
      const totalRs = ev ? ev.priceRs * params.quantity : 0;
      const code = generateConfirmationCode();
      const userId = currentUser?.id || 'guest';
      const newReg: Registration = {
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

      setState((prev) => ({
        ...prev,
        registrations: [newReg, ...prev.registrations],
        events: prev.events.map((e) =>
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
        ),
      }));

      return newReg;
    },
    [currentUser, state.events]
  );

  const cancelRegistration = useCallback(
    (code: string) => {
      const target = state.registrations.find((r) => r.code === code);
      if (!target) return;
      setState((prev) => ({
        ...prev,
        registrations: prev.registrations.filter((r) => r.code !== code),
        events: prev.events.map((e) =>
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
        ),
      }));
      showToast('info', 'Registration cancelled. Your seat is back.');
    },
    [state.registrations, showToast]
  );

  const joinWaitlist = useCallback(
    (eventId: string) => {
      if (!currentUser) {
        showToast('info', 'Joined waitlist');
        return;
      }
      setState((prev) => {
        const list = prev.waitlistEventIdsByUser[currentUser.id] || [];
        if (list.includes(eventId)) return prev;
        return {
          ...prev,
          waitlistEventIdsByUser: {
            ...prev.waitlistEventIdsByUser,
            [currentUser.id]: [...list, eventId],
          },
        };
      });
      showToast('success', "You're on the waitlist. We'll notify you if a seat opens.");
    },
    [currentUser, showToast]
  );

  const publishEvent = useCallback(
    (draft: EventDraft): ConnexaEvent => {
      const comm = state.communities.find((c) => c.id === draft.communityId);
      const formatted = formatEventDateDisplays(draft.dateISO, draft.timeStr, draft.venue);
      const seatsNum = Math.max(1, parseInt(draft.seats, 10) || 30);
      const priceNum = draft.entryType === 'free' ? 0 : Math.max(1, parseInt(draft.priceRs, 10) || 500);

      const newEvent: ConnexaEvent = {
        id: `evt-${Date.now()}`,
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
        about:
          draft.description.trim() ||
          `Hosted by ${comm?.name || 'Connexa community'}. Join us at ${draft.venue.trim()}.`,
        status: 'upcoming',
        thisWeekend: formatted.isWeekend,
      };

      setState((prev) => ({
        ...prev,
        events: [newEvent, ...prev.events],
        eventDraft: null,
      }));
      return newEvent;
    },
    [state.communities]
  );

  const cancelEventAsOrganizer = useCallback(
    (eventId: string) => {
      setState((prev) => ({
        ...prev,
        events: prev.events.filter((e) => e.id !== eventId),
        registrations: prev.registrations.filter((r) => r.eventId !== eventId),
      }));
      showToast('info', 'Event cancelled');
    },
    [showToast]
  );

  const updateEventAsOrganizer = useCallback((eventId: string, updates: Partial<ConnexaEvent>) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) => (e.id === eventId ? { ...e, ...updates } : e)),
    }));
  }, []);

  const setEventDraft = useCallback((draft: EventDraft | null) => {
    setState((prev) => ({ ...prev, eventDraft: draft }));
  }, []);

  const setCommunityFilters = useCallback(
    (updater: CommunityFilters | ((prev: CommunityFilters) => CommunityFilters)) => {
      setState((prev) => ({
        ...prev,
        communityFilters:
          typeof updater === 'function' ? updater(prev.communityFilters) : updater,
      }));
    },
    []
  );

  const setEventFilters = useCallback(
    (updater: EventFilters | ((prev: EventFilters) => EventFilters)) => {
      setState((prev) => ({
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
    const fresh = createDefaultPersistedState();
    fresh.hasCompletedOnboarding = true;
    setState(fresh);
    setDemoSettings(DEFAULT_DEMO_SETTINGS);
    setPendingJoinAction(null);
    showToast('info', 'Demo data reset');
  }, [showToast]);

  const value: AppContextValue = {
    hasCompletedOnboarding: state.hasCompletedOnboarding,
    completeOnboarding,
    language: 'en',
    t,
    currentUser,
    users: state.users,
    communities: state.communities,
    events: state.events,
    joinedCommunityIds,
    pendingCommunityIds,
    waitlistEventIds,
    myRegistrations,
    allRegistrations: state.registrations,
    eventDraft: state.eventDraft,
    setEventDraft,
    communityFilters: state.communityFilters,
    setCommunityFilters,
    eventFilters: state.eventFilters,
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
