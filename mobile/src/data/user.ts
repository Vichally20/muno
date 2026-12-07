import { gradients } from '../theme';
import type { EventItem } from './events';

// Sample account data — swap for your API.

export const USER = {
  first: 'Ada',
  name: 'Ada Morgan',
  initials: 'AM',
  handle: 'adamorgan',
  email: 'ada.morgan@example.com',
  phone: '+1 (415) 555-0142',
  city: 'San Francisco, CA',
  bio: 'Front-row energy. Festivals, late jazz, and anything with a light show.',
  since: 2024,
  tier: 'Gold',
  points: 2450,
  nextTierPoints: 3000,
  genres: ['Electronic', 'Jazz', 'Afrobeats', 'Comedy'],
};

export const ALL_GENRES = ['Electronic', 'Jazz', 'Afrobeats', 'Hip-hop', 'Indie', 'Pop', 'Comedy', 'Football', 'Classical', 'R&B'];

/* ---------- Past events (only shown in ticket history) ---------- */

export const PAST_EVENTS: EventItem[] = [
  {
    id: 'solstice-sessions',
    title: 'Solstice Sessions',
    presenter: 'Wavelength Live',
    category: 'Festivals',
    dateLabel: 'Sat, Jun 21',
    dateShort: 'JUN 21 · SAT',
    startsAt: '2025-06-21T16:00',
    endsAt: '2025-06-22T01:00',
    utcOffset: '-07:00',
    time: '4:00 PM – 1 AM',
    venue: 'Golden Park Lawn',
    venueDetail: 'Main Meadow',
    address: 'Golden Park Lawn, San Francisco, CA',
    about: '',
    lineup: [],
    lineupTotal: 0,
    tiers: [{ id: 'ga', name: 'General admission', note: '', price: 70 }],
    poster: { colors: ['#7C2D12', '#DB2777', '#FBBF24'], glow: '#FEF3C7' },
  },
  {
    id: 'blue-note-night',
    title: 'Blue Note Night',
    presenter: 'The Velvet Room',
    category: 'Concerts',
    dateLabel: 'Fri, Sep 12',
    dateShort: 'SEP 12 · FRI',
    startsAt: '2025-09-12T21:00',
    endsAt: '2025-09-13T00:00',
    utcOffset: '-07:00',
    time: '9:00 PM – 12 AM',
    venue: 'The Velvet Room',
    venueDetail: 'Downtown, Level 2',
    address: '220 Mission St, San Francisco, CA',
    about: '',
    lineup: [],
    lineupTotal: 0,
    tiers: [{ id: 'table', name: 'Table for two', note: '', price: 140 }],
    poster: { colors: ['#0C1445', '#1D4ED8', '#60A5FA'], glow: '#BFDBFE' },
  },
];

/* ---------- Tickets ---------- */

export type Ticket = {
  id: string;
  eventId: string;
  tier: string;
  qty: number;
  gate: string;
  section: string;
  row: string;
  seat: string;
  order: string;
  status: 'upcoming' | 'past';
};

export const TICKETS: Ticket[] = [
  { id: 't1', eventId: 'neon-tides', tier: 'VIP', qty: 2, gate: 'B', section: 'VIP-2', row: '—', seat: 'GA', order: 'MU-48213', status: 'upcoming' },
  { id: 't2', eventId: 'midnight-jazz', tier: 'Table for two', qty: 1, gate: 'Main', section: 'Floor', row: 'T', seat: '7', order: 'MU-47960', status: 'upcoming' },
  { id: 't3', eventId: 'aurora-sound', tier: 'Dome seat', qty: 2, gate: 'East', section: 'Dome', row: 'C', seat: '11–12', order: 'MU-48877', status: 'upcoming' },
  { id: 't4', eventId: 'blue-note-night', tier: 'Table for two', qty: 1, gate: 'Main', section: 'Floor', row: 'T', seat: '3', order: 'MU-41022', status: 'past' },
  { id: 't5', eventId: 'solstice-sessions', tier: 'General admission', qty: 3, gate: 'A', section: 'Lawn', row: '—', seat: 'GA', order: 'MU-38841', status: 'past' },
];


/* ---------- Notifications ---------- */

export type NotificationKind = 'ticket' | 'reminder' | 'offer' | 'social' | 'system';

export type NotificationItem = {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  time: string;
  group: 'Today' | 'This week' | 'Earlier';
  eventId?: string;
  ticketId?: string;
  /** A screen to open instead of a ticket or event. */
  screen?: 'Membership' | 'ChangePassword';
  action?: string;
};

export const NOTIFICATIONS: NotificationItem[] = [
  { id: 'n1', kind: 'reminder', title: 'Midnight Jazz is this Saturday', body: 'Doors open at 8:30 PM. Your table is reserved under Ada M.', time: '9:41 AM', group: 'Today', ticketId: 't2', action: 'View ticket' },
  { id: 'n2', kind: 'offer', title: '20% off Laugh Riot: Live', body: 'Gold members get early pricing for the next 24 hours.', time: '8:15 AM', group: 'Today', eventId: 'laugh-riot', action: 'Claim offer' },
  { id: 'n3', kind: 'ticket', title: 'Tickets confirmed', body: '2 × Dome seat for Aurora Sound Night. Order MU-48877.', time: 'Yesterday', group: 'This week', ticketId: 't3' },
  { id: 'n4', kind: 'social', title: 'Kemi is going to Neon Tides', body: 'You and 3 friends are going. Meet at Gate B?', time: 'Tue', group: 'This week', eventId: 'neon-tides' },
  { id: 'n5', kind: 'system', title: 'Price drop on a saved event', body: 'City Derby Finals stand seats are now $60.', time: 'Mon', group: 'This week', eventId: 'city-derby' },
  { id: 'n6', kind: 'ticket', title: 'You earned 180 points', body: 'Points from Neon Tides were added. 550 more to Platinum.', time: 'Nov 28', group: 'Earlier', screen: 'Membership' },
  { id: 'n7', kind: 'system', title: 'New sign-in on iPhone 17', body: 'If this wasn’t you, change your password in Settings.', time: 'Nov 24', group: 'Earlier', screen: 'ChangePassword', action: 'Change password' },
];

export const NOTIFICATION_STYLE: Record<
  NotificationKind,
  { icon: 'ticket' | 'alarm' | 'pricetag' | 'people' | 'sparkles'; colors: readonly [string, string, ...string[]] }
> = {
  ticket: { icon: 'ticket', colors: gradients.violet },
  reminder: { icon: 'alarm', colors: gradients.cool },
  offer: { icon: 'pricetag', colors: gradients.gold },
  social: { icon: 'people', colors: gradients.warm },
  system: { icon: 'sparkles', colors: gradients.mint },
};

/* ---------- Payment methods ---------- */

export type Card = {
  id: string;
  brand: 'Visa' | 'Mastercard' | 'Amex';
  last4: string;
  exp: string;
  colors: readonly [string, string, ...string[]];
};

export const CARDS: Card[] = [
  { id: 'c1', brand: 'Visa', last4: '4242', exp: '08/28', colors: ['#5B3FF6', '#9B3BEA', '#C9307A'] },
  { id: 'c2', brand: 'Mastercard', last4: '8817', exp: '02/27', colors: ['#0F172A', '#0E7490', '#10B981'] },
];

/* ---------- Help ---------- */

export const FAQ = [
  { q: 'How do I get into the venue?', a: 'Open My tickets, tap your event and show the QR pass at the gate. Brightness turns up automatically so scanners can read it.' },
  { q: 'Can I transfer a ticket to a friend?', a: 'Yes. Open the ticket and tap Transfer. Your friend gets a link and the QR code moves to their account.' },
  { q: 'What is your refund policy?', a: 'Refunds follow the organiser’s policy shown on the event page. Cancelled events are refunded automatically within 5–7 days.' },
  { q: 'How do Muno points work?', a: 'You earn 1 point per dollar spent. Points unlock member tiers with early access, fee discounts and lounge perks.' },
];
