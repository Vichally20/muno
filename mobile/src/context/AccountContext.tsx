import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CARDS, Card, TICKETS, Ticket, USER } from '../data/user';
import { eventEnd, eventStart, getEvent } from '../data/events';
import { secret, usePersistentState, wipeStored } from '../lib/storage';
import type { Session } from '../lib/api';
import type { Brand } from '../lib/validate';
import type { CartLine } from './CartContext';

export type OrderLine = { eventId: string; tierName: string; qty: number; price: number };

export type Order = {
  id: string;
  createdAt: string; // ISO
  lines: OrderLine[];
  subtotal: number;
  discount: number;
  fee: number;
  total: number;
  payment: string; // "Visa •• 4242"
  points: number;
  ticketIds: string[];
};

type PlaceOrderInput = {
  orderId: string;
  lines: CartLine[];
  subtotal: number;
  discount: number;
  fee: number;
  total: number;
  payment: string;
};

export type Profile = {
  name: string;
  handle: string;
  bio: string;
  email: string;
  phone: string;
  city: string;
  genres: string[];
  /** Local file URI from the photo picker; null shows initials. */
  photoUri: string | null;
};

const DEFAULT_PROFILE: Profile = {
  name: USER.name,
  handle: USER.handle,
  bio: USER.bio,
  email: USER.email,
  phone: USER.phone,
  city: USER.city,
  genres: USER.genres,
  photoUri: null,
};

export const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('') || '?';

export const firstNameOf = (name: string) => name.trim().split(/\s+/)[0] || 'there';

/** A ticket is past once it's marked so or its event has ended. */
export const isPastTicket = (t: Ticket, now = new Date()) => {
  if (t.status === 'past') return true;
  const ev = getEvent(t.eventId);
  return !!ev && eventEnd(ev) < now;
};

type AccountValue = {
  /** False until the session and stored data have been read from the device. */
  ready: boolean;
  session: Session | null;
  startSession: (s: Session) => Promise<void>;
  endSession: () => Promise<void>;
  /** Wipes everything this account stored on the device (after the server deletes the account). */
  wipeDevice: () => Promise<void>;

  profile: Profile;
  updateProfile: (p: Partial<Profile>) => void;

  tickets: Ticket[];
  /** Not yet ended, soonest first. */
  upcoming: Ticket[];
  /** Ended, most recent first. */
  past: Ticket[];
  getTicket: (id: string) => Ticket | undefined;
  /** Moves `qty` of a ticket to someone else; removes the ticket when none are left. */
  transferTicket: (id: string, qty: number) => void;
  orders: Order[];
  getOrder: (id: string) => Order | undefined;
  placeOrder: (o: PlaceOrderInput) => Order;
  points: number;
  ratings: Record<string, Rating>;
  /** Saves a rating for a past ticket. The first rating of a ticket earns RATING_POINTS. */
  rateTicket: (ticketId: string, r: Omit<Rating, 'at'>) => void;

  cards: Card[];
  defaultCardId: string;
  setDefaultCard: (id: string) => void;
  addCard: (c: { brand: Brand; last4: string; exp: string }) => Card;
};

const Ctx = createContext<AccountValue | null>(null);
const SESSION_KEY = 'muno_session';

const CARD_COLORS: Record<Brand, Card['colors']> = {
  Visa: ['#5B3FF6', '#9B3BEA', '#C9307A'],
  Mastercard: ['#0F172A', '#0E7490', '#10B981'],
  Amex: ['#1E3A8A', '#2563EB', '#38BDF8'],
};

export type Rating = { stars: number; tags: string[]; note: string; at: string };
export const RATING_POINTS = 25;

/** 1 point per whole dollar spent. */
export const pointsFor = (total: number) => Math.floor(total);

/** The signed-in account: session, tickets, orders, points and saved cards. Persisted on the device. */
export function AccountProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [tickets, setTickets, ticketsReady] = usePersistentState<Ticket[]>('tickets', TICKETS);
  const [orders, setOrders, ordersReady] = usePersistentState<Order[]>('orders', []);
  const [points, setPoints, pointsReady] = usePersistentState<number>('points', USER.points);
  const [ratings, setRatings, ratingsReady] = usePersistentState<Record<string, Rating>>('ratings', {});
  const [cards, setCards, cardsReady] = usePersistentState<Card[]>('cards', CARDS);
  const [defaultCardId, setDefaultCard, defReady] = usePersistentState<string>('defaultCard', CARDS[0].id);
  const [profile, setProfile, profileReady] = usePersistentState<Profile>('profile', DEFAULT_PROFILE);

  useEffect(() => {
    secret
      .get(SESSION_KEY)
      .then((raw) => raw && setSession(JSON.parse(raw) as Session))
      .catch(() => {})
      .finally(() => setSessionReady(true));
  }, []);

  const startSession = useCallback(async (s: Session) => {
    setSession(s);
    // Until the profile comes from the server, keep it in step with what the user signed in / up with.
    setProfile((p) => ({ ...p, email: s.email, ...(s.name ? { name: s.name } : {}) }));
    await secret.set(SESSION_KEY, JSON.stringify(s)).catch(() => {});
  }, [setProfile]);

  const endSession = useCallback(async () => {
    setSession(null);
    await secret.remove(SESSION_KEY).catch(() => {});
  }, []);

  const wipeDevice = useCallback(async () => {
    await wipeStored();
    await secret.remove(SESSION_KEY).catch(() => {});
    setSession(null);
    setTickets(TICKETS);
    setOrders([]);
    setPoints(USER.points);
    setRatings({});
    setCards(CARDS);
    setDefaultCard(CARDS[0].id);
    setProfile(DEFAULT_PROFILE);
  }, [setTickets, setOrders, setPoints, setRatings, setCards, setDefaultCard, setProfile]);

  const updateProfile = useCallback((p: Partial<Profile>) => setProfile((prev) => ({ ...prev, ...p })), [setProfile]);

  const transferTicket = useCallback(
    (id: string, qty: number) =>
      setTickets((prev) =>
        prev.flatMap((t) => (t.id !== id ? [t] : t.qty - qty > 0 ? [{ ...t, qty: t.qty - qty }] : [])),
      ),
    [setTickets],
  );

  const placeOrder = useCallback(
    (o: PlaceOrderInput): Order => {
      const stamp = Date.now().toString(36);
      const lines: OrderLine[] = [];
      const newTickets: Ticket[] = [];
      o.lines.forEach((l, i) => {
        const ev = getEvent(l.eventId);
        const tier = ev?.tiers.find((t) => t.id === l.tierId);
        if (!ev || !tier) return;
        lines.push({ eventId: ev.id, tierName: tier.name, qty: l.qty, price: tier.price });
        newTickets.push({
          id: `t-${stamp}-${i}`,
          eventId: ev.id,
          tier: tier.name,
          qty: l.qty,
          gate: 'Main',
          section: 'GA',
          row: '—',
          seat: 'GA',
          order: o.orderId,
          status: 'upcoming',
        });
      });
      const order: Order = {
        id: o.orderId,
        createdAt: new Date().toISOString(),
        lines,
        subtotal: o.subtotal,
        discount: o.discount,
        fee: o.fee,
        total: o.total,
        payment: o.payment,
        points: pointsFor(o.total),
        ticketIds: newTickets.map((t) => t.id),
      };
      setTickets((prev) => [...newTickets, ...prev]);
      setOrders((prev) => [order, ...prev]);
      setPoints((p) => p + order.points);
      return order;
    },
    [setTickets, setOrders, setPoints],
  );

  const rateTicket = useCallback(
    (ticketId: string, r: Omit<Rating, 'at'>) => {
      if (!ratings[ticketId]) setPoints((p) => p + RATING_POINTS);
      setRatings((prev) => ({ ...prev, [ticketId]: { ...r, at: prev[ticketId]?.at ?? new Date().toISOString() } }));
    },
    [ratings, setRatings, setPoints],
  );

  const addCard = useCallback(
    (c: { brand: Brand; last4: string; exp: string }) => {
      const card: Card = { id: `c-${Date.now().toString(36)}`, ...c, colors: CARD_COLORS[c.brand] };
      setCards((prev) => [...prev, card]);
      setDefaultCard(card.id);
      return card;
    },
    [setCards, setDefaultCard],
  );

  const { upcoming, past } = useMemo(() => {
    const now = new Date();
    const start = (t: Ticket) => {
      const ev = getEvent(t.eventId);
      return ev ? eventStart(ev).getTime() : 0;
    };
    const isPast = (t: Ticket) => isPastTicket(t, now);
    return {
      upcoming: tickets.filter((t) => !isPast(t)).sort((a, b) => start(a) - start(b)),
      past: tickets.filter(isPast).sort((a, b) => start(b) - start(a)),
    };
  }, [tickets]);

  const value = useMemo<AccountValue>(
    () => ({
      ready: sessionReady && ticketsReady && ordersReady && pointsReady && ratingsReady && cardsReady && defReady && profileReady,
      session,
      startSession,
      endSession,
      wipeDevice,
      profile,
      updateProfile,
      tickets,
      upcoming,
      past,
      getTicket: (id) => tickets.find((t) => t.id === id),
      transferTicket,
      orders,
      getOrder: (id) => orders.find((o) => o.id === id),
      placeOrder,
      points,
      ratings,
      rateTicket,
      cards,
      defaultCardId: cards.some((c) => c.id === defaultCardId) ? defaultCardId : cards[0]?.id ?? '',
      setDefaultCard,
      addCard,
    }),
    [
      sessionReady, ticketsReady, ordersReady, pointsReady, ratingsReady, cardsReady, defReady, profileReady,
      session, startSession, endSession, wipeDevice, profile, updateProfile,
      tickets, upcoming, past, transferTicket, orders, placeOrder, points, ratings, rateTicket, cards, defaultCardId, setDefaultCard, addCard,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAccount() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAccount must be used inside AccountProvider');
  return v;
}

export const cardLabel = (c: Pick<Card, 'brand' | 'last4'>) => `${c.brand} •• ${c.last4}`;
