import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { eventStart, getEvent } from '../data/events';
import type { Ticket } from '../data/user';

/** Notifications are a phone feature; the web preview skips them. */
export const notificationsSupported = Platform.OS !== 'web';

if (notificationsSupported) {
  // Show reminders even when Muno is open.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

const REMINDER_CHANNEL = 'reminders';

/** Asks for notification permission if needed. Resolves true when granted. */
export async function ensureNotificationPermission(): Promise<boolean> {
  if (!notificationsSupported) return false;
  // Android 13+ only shows the permission prompt once a channel exists.
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL, {
      name: 'Event reminders',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

const OFFSETS = [
  { ms: 24 * 60 * 60 * 1000, label: 'Tomorrow' },
  { ms: 2 * 60 * 60 * 1000, label: 'In 2 hours' },
];

/**
 * Replaces all scheduled reminders with ones for the given tickets:
 * a day before and two hours before each event that hasn't started.
 */
export async function syncReminders(tickets: Ticket[], enabled: boolean) {
  if (!notificationsSupported) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!enabled) return;
  const now = Date.now();
  for (const t of tickets) {
    const ev = getEvent(t.eventId);
    if (!ev) continue;
    const start = eventStart(ev).getTime();
    for (const o of OFFSETS) {
      const at = start - o.ms;
      if (at <= now) continue;
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `${o.label}: ${ev.title}`,
          body: `${ev.time.split(' –')[0]} at ${ev.venue}. Your ${t.qty > 1 ? `${t.qty} tickets are` : 'ticket is'} in Muno.`,
          data: { ticketId: t.id },
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: REMINDER_CHANNEL },
      });
    }
  }
}
