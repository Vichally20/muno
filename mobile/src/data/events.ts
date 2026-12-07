import { PAST_EVENTS } from './user';

export type Category = 'Concerts' | 'Festivals' | 'Comedy' | 'Sports';

export type Tier = { id: string; name: string; note: string; price: number };

export type PosterStyle = {
  colors: readonly [string, string, ...string[]];
  glow: string;
  arcs?: boolean;
};

export type EventItem = {
  id: string;
  title: string;
  presenter: string;
  category: Category;
  dateLabel: string; // "Sun, Dec 20"
  dateShort: string; // "DEC 20 · SUN"
  /** Doors / start, in the venue's local time (no offset). */
  startsAt: string; // "2026-12-20T18:00"
  endsAt: string;
  /** The venue's UTC offset, so the moment is exact wherever the phone is. */
  utcOffset: string; // "-08:00"
  time: string;
  venue: string;
  venueDetail: string;
  /** Street address: used for Maps, Directions and calendar entries. */
  address: string;
  /** Venue position, for sorting by distance. */
  coords?: { lat: number; lng: number };
  about: string;
  ageLimit?: string;
  lineup: string[];
  lineupTotal: number;
  tiers: Tier[];
  poster: PosterStyle;
  featured?: boolean;
};

// Sample catalogue — swap for your API.
export const EVENTS: EventItem[] = [
  {
    id: 'neon-tides',
    title: 'Neon Tides Festival',
    presenter: 'Presented by Wavelength Live',
    category: 'Festivals',
    dateLabel: 'Sun, Dec 20',
    dateShort: 'DEC 20 · SUN',
    startsAt: '2026-12-20T18:00',
    endsAt: '2026-12-21T02:00',
    utcOffset: '-08:00',
    time: '6:00 PM – 2 AM',
    venue: 'Harbor Arena',
    venueDetail: 'Waterfront, Gate B',
    address: '1 Harbor Way, San Francisco, CA',
    coords: { lat: 37.808, lng: -122.4177 },
    about:
      'Eight hours of electronic, afrobeats and alt-pop across two waterfront stages, with a light show that runs until sunrise.',
    ageLimit: '18+',
    lineup: ['KA', 'LM', 'SO'],
    lineupTotal: 12,
    tiers: [
      { id: 'ga', name: 'General admission', note: 'Standing, both stages', price: 85 },
      { id: 'vip', name: 'VIP', note: 'Fast lane, lounge, 2 drinks', price: 180 },
      { id: 'bs', name: 'Backstage pass', note: 'Artist area, meet & greet', price: 320 },
    ],
    poster: { colors: ['#2A1B6E', '#6B2A9C', '#D9367E', '#FFB35C'], glow: '#FFE2BE', arcs: true },
    featured: true,
  },
  {
    id: 'midnight-jazz',
    title: 'Midnight Jazz Sessions',
    presenter: 'The Velvet Room Presents',
    category: 'Concerts',
    dateLabel: 'Sat, Dec 12',
    dateShort: 'DEC 12 · 9:00 PM',
    startsAt: '2026-12-12T21:00',
    endsAt: '2026-12-13T01:00',
    utcOffset: '-08:00',
    time: '9:00 PM – 1 AM',
    venue: 'The Velvet Room',
    venueDetail: 'Downtown, Level 2',
    address: '220 Mission St, San Francisco, CA',
    coords: { lat: 37.792, lng: -122.394 },
    about:
      'An intimate late-night set from a rotating quartet — standards, originals and an open jam after midnight.',
    lineup: ['NW', 'TJ'],
    lineupTotal: 4,
    tiers: [
      { id: 'ga', name: 'General', note: 'Open seating', price: 45 },
      { id: 'table', name: 'Table for two', note: 'Reserved, bottle service', price: 140 },
    ],
    poster: { colors: ['#2A1B6E', '#E0407A', '#FFD38A'], glow: '#FFD38A' },
  },
  {
    id: 'laugh-riot',
    title: 'Laugh Riot: Live',
    presenter: 'Stand-up showcase',
    category: 'Comedy',
    dateLabel: 'Mon, Dec 14',
    dateShort: 'DEC 14 · 8:00 PM',
    startsAt: '2026-12-14T20:00',
    endsAt: '2026-12-14T22:30',
    utcOffset: '-08:00',
    time: '8:00 PM – 10:30 PM',
    venue: 'Comedy Cellar Hall',
    venueDetail: 'Old Town, Basement',
    address: '88 Columbus Ave, San Francisco, CA',
    coords: { lat: 37.799, lng: -122.407 },
    about: 'Six comics, one mic, no filter. A fast-paced showcase of the funniest new voices on the circuit.',
    ageLimit: '16+',
    lineup: ['RB', 'DE', 'MK'],
    lineupTotal: 6,
    tiers: [
      { id: 'ga', name: 'General', note: 'Back rows', price: 30 },
      { id: 'front', name: 'Front row', note: 'Risky. Very risky.', price: 55 },
    ],
    poster: { colors: ['#1E1B4B', '#5B3FF6', '#22D3EE'], glow: '#A5F3FC' },
  },
  {
    id: 'city-derby',
    title: 'City Derby Finals',
    presenter: 'Metro League',
    category: 'Sports',
    dateLabel: 'Mon, Dec 28',
    dateShort: 'DEC 28 · 4:00 PM',
    startsAt: '2026-12-28T16:00',
    endsAt: '2026-12-28T18:00',
    utcOffset: '-08:00',
    time: '4:00 PM – 6:00 PM',
    venue: 'Northgate Stadium',
    venueDetail: 'North Stand',
    address: '500 Northgate Blvd, San Francisco, CA',
    coords: { lat: 37.768, lng: -122.388 },
    about: 'The season decider. Two rivals, one trophy, and 40,000 fans under the floodlights.',
    lineup: ['NG', 'RV'],
    lineupTotal: 2,
    tiers: [
      { id: 'stand', name: 'Stand', note: 'Upper tier', price: 60 },
      { id: 'pitch', name: 'Pitchside', note: 'Lower tier, halfway line', price: 150 },
    ],
    poster: { colors: ['#312E81', '#0EA5E9', '#34D399'], glow: '#BBF7D0' },
  },
  {
    id: 'aurora-sound',
    title: 'Aurora Sound Night',
    presenter: 'Skyline Collective',
    category: 'Concerts',
    dateLabel: 'Sun, Jan 10',
    dateShort: 'JAN 10 · 7:30 PM',
    startsAt: '2027-01-10T19:30',
    endsAt: '2027-01-10T23:00',
    utcOffset: '-08:00',
    time: '7:30 PM – 11 PM',
    venue: 'Skyline Rooftop',
    venueDetail: 'Tower 4, Rooftop',
    address: '400 Skyline Ave, San Francisco, CA',
    coords: { lat: 37.788, lng: -122.4 },
    about: 'Synth-pop and ambient sets under the open sky, with a 360° projection dome.',
    lineup: ['AV', 'IO'],
    lineupTotal: 5,
    tiers: [
      { id: 'ga', name: 'General', note: 'Rooftop access', price: 55 },
      { id: 'dome', name: 'Dome seat', note: 'Inside the projection dome', price: 110 },
    ],
    poster: { colors: ['#0F172A', '#7C3AED', '#F472B6'], glow: '#F5D0FE', arcs: true },
  },
];

export const CATEGORIES: ('All' | Category)[] = ['All', 'Concerts', 'Festivals', 'Comedy', 'Sports'];

export const getEvent = (id: string) => EVENTS.find((e) => e.id === id) ?? PAST_EVENTS.find((e) => e.id === id);

export const money = (n: number) => `$${n.toFixed(2)}`;

/* ---------- Dates ---------- */

export const eventStart = (e: Pick<EventItem, 'startsAt' | 'utcOffset'>) => new Date(e.startsAt + ':00' + e.utcOffset);
export const eventEnd = (e: Pick<EventItem, 'endsAt' | 'utcOffset'>) => new Date(e.endsAt + ':00' + e.utcOffset);

/** "Today", "Tomorrow", "In 5 days", "Happening now" or "Ended", counted in calendar days on the phone. */
export function countdownLabel(e: Pick<EventItem, 'startsAt' | 'endsAt' | 'utcOffset'>, now = new Date()) {
  if (eventEnd(e) < now) return 'Ended';
  const start = eventStart(e);
  if (start <= now) return 'Happening now';
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((day(start) - day(now)) / 86_400_000);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `In ${days} days`;
}

/* ---------- Maps ---------- */

/** Search for the venue in the phone's maps app (web: Google Maps). */
export const mapsSearchUrl = (e: Pick<EventItem, 'venue' | 'address'>, os: string) => {
  const q = encodeURIComponent(`${e.venue}, ${e.address}`);
  if (os === 'ios') return `maps://?q=${q}`;
  if (os === 'android') return `geo:0,0?q=${q}`;
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
};

/** Turn-by-turn directions to the venue. */
export const directionsUrl = (e: Pick<EventItem, 'venue' | 'address'>, os: string) => {
  const q = encodeURIComponent(`${e.venue}, ${e.address}`);
  if (os === 'ios') return `maps://?daddr=${q}`;
  if (os === 'android') return `google.navigation:q=${q}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${q}`;
};
