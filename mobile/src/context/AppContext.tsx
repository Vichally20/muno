import React, { createContext, useCallback, useContext, useMemo } from 'react';
import { NOTIFICATIONS } from '../data/user';
import { usePersistentState } from '../lib/storage';

/**
 * Settings. Anything that needs an OS permission (push, reminders, Face ID, location)
 * starts off and is only switched on after the permission is granted.
 */
export type Prefs = {
  push: boolean;
  reminders: boolean;
  presales: boolean;
  email: boolean;
  faceId: boolean;
  location: boolean;
  personalised: boolean;
  accent: string;
  language: string;
  currency: string;
};

export const DEFAULT_PREFS: Prefs = {
  push: false,
  reminders: false,
  presales: false,
  email: false,
  faceId: false,
  location: false,
  personalised: true,
  accent: 'aurora',
  language: 'en',
  currency: 'USD',
};

type AppState = {
  ready: boolean;
  saved: Set<string>;
  toggleSaved: (eventId: string) => void;
  isSaved: (eventId: string) => boolean;
  readIds: Set<string>;
  markRead: (id: string) => void;
  markAllRead: () => void;
  unreadCount: number;
  prefs: Prefs;
  setPref: <K extends keyof Prefs>(key: K, value: Prefs[K]) => void;
  resetApp: () => void;
};

const Ctx = createContext<AppState | null>(null);

const DEFAULT_SAVED = ['midnight-jazz', 'aurora-sound', 'city-derby'];
const DEFAULT_READ = ['n4', 'n5', 'n6', 'n7'];

/** Saved events, notification read state and settings — shared across screens and kept on the device. */
export function AppProvider({ children }: { children: React.ReactNode }) {
  // Stored as arrays (JSON has no Set).
  const [savedList, setSavedList, savedReady] = usePersistentState<string[]>('saved', DEFAULT_SAVED);
  const [readList, setReadList, readReady] = usePersistentState<string[]>('readNotifications', DEFAULT_READ);
  const [storedPrefs, setPrefs, prefsReady] = usePersistentState<Prefs>('prefs', DEFAULT_PREFS);

  const saved = useMemo(() => new Set(savedList), [savedList]);
  const readIds = useMemo(() => new Set(readList), [readList]);
  // Fill in any setting added after the user's prefs were first stored.
  const prefs = useMemo(() => ({ ...DEFAULT_PREFS, ...storedPrefs }), [storedPrefs]);

  const toggleSaved = useCallback(
    (id: string) => setSavedList((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])),
    [setSavedList],
  );
  const markRead = useCallback(
    (id: string) => setReadList((prev) => (prev.includes(id) ? prev : [...prev, id])),
    [setReadList],
  );
  const markAllRead = useCallback(() => setReadList(NOTIFICATIONS.map((n) => n.id)), [setReadList]);
  const setPref = useCallback(
    <K extends keyof Prefs>(key: K, value: Prefs[K]) => setPrefs((p) => ({ ...DEFAULT_PREFS, ...p, [key]: value })),
    [setPrefs],
  );
  const resetApp = useCallback(() => {
    setSavedList(DEFAULT_SAVED);
    setReadList(DEFAULT_READ);
    setPrefs(DEFAULT_PREFS);
  }, [setSavedList, setReadList, setPrefs]);

  const value = useMemo<AppState>(
    () => ({
      ready: savedReady && readReady && prefsReady,
      saved,
      toggleSaved,
      isSaved: (id) => saved.has(id),
      readIds,
      markRead,
      markAllRead,
      unreadCount: NOTIFICATIONS.filter((n) => !readIds.has(n.id)).length,
      prefs,
      setPref,
      resetApp,
    }),
    [savedReady, readReady, prefsReady, saved, toggleSaved, readIds, markRead, markAllRead, prefs, setPref, resetApp],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside AppProvider');
  return v;
}
