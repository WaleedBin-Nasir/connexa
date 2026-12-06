export type UserRole = 'member' | 'organizer';

export type Interest =
  | 'Tech and workshops'
  | 'Sports and fitness'
  | 'Gaming'
  | 'Books and learning'
  | 'Photography'
  | 'Music and arts'
  | 'Volunteering';

export type CommunityCategoryIcon = 'code' | 'camera' | 'activity' | 'gamepad' | 'book-open' | 'music' | 'heart';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  interests: Interest[];
  notificationsEnabled: boolean;
}

export interface Community {
  id: string;
  name: string;
  interest: Interest;
  memberCount: number;
  organizerName: string;
  organizerId: string;
  isPublic: boolean;
  verified: boolean;
  nextEventSummary: string;
  icon: CommunityCategoryIcon;
  image?: string;
  about: string;
  isActiveSortScore: number;
}

export interface ConnexaEvent {
  id: string;
  title: string;
  communityId: string;
  communityName: string;
  interest: Interest;
  dateISO: string; // e.g. 2026-11-14
  dayLabel: string; // e.g. "14"
  monthLabel: string; // e.g. "NOV"
  dateTimeDisplay: string; // e.g. "Sat 14 Nov · 4:00 PM"
  shortMetaDisplay: string; // e.g. "Sat 4:00 PM · Clock Tower"
  timeStr: string; // e.g. "16:00"
  venue: string;
  priceRs: number; // 0 = Free
  totalSeats: number;
  seatsLeft: number;
  verified: boolean;
  image?: string;
  about: string;
  status: 'upcoming' | 'ended';
  thisWeekend?: boolean;
  similarEventIds?: string[];
  organizerRegisteredCount?: number; // optional display override if needed, otherwise totalSeats - seatsLeft
}

export interface Registration {
  code: string; // e.g. CNX-4821-7F
  eventId: string;
  userId: string;
  attendeeName: string;
  attendeeEmail: string;
  quantity: number;
  totalRs: number;
  paymentMethod?: 'Mobile wallet' | 'Debit / credit card';
  createdAt: string;
  status: 'ticket_ready' | 'registered';
}

export interface EventDraft {
  name: string;
  communityId: string;
  dateISO: string;
  timeStr: string;
  venue: string;
  entryType: 'free' | 'paid';
  seats: string;
  priceRs: string;
  description: string;
}

export interface DemoSettings {
  simulateOffline: boolean;
  simulateServerError: boolean;
  slowNetwork: boolean;
  failNextPayment: boolean;
  failNextPublish: boolean;
  sessionExpired: boolean;
}

export interface HelpFaqItem {
  id: string;
  question: string;
  answer: string;
}

export type PendingJoinAction = {
  communityId: string;
  returnTo: string;
} | null;
