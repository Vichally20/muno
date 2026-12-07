import { useEffect } from 'react';
import { useAccount } from '../context/AccountContext';
import { useApp } from '../context/AppContext';
import { syncReminders } from '../lib/notifications';

/**
 * Keeps the phone's scheduled event reminders in step with the user's upcoming
 * tickets and the "Event reminders" setting. Renders nothing.
 */
export function ReminderSync() {
  const { upcoming, ready: accountReady } = useAccount();
  const { prefs, ready: appReady } = useApp();
  // Only reschedule when the set of tickets actually changes, not on every render.
  const key = upcoming.map((t) => `${t.id}:${t.qty}`).join('|');

  useEffect(() => {
    if (!accountReady || !appReady) return;
    syncReminders(upcoming, prefs.reminders).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` stands in for `upcoming`.
  }, [key, prefs.reminders, accountReady, appReady]);

  return null;
}
