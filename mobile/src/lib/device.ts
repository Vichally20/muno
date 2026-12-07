import { Alert, Linking, Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
// The object-style calendar API in "expo-calendar" isn't available in Expo Go; the legacy one is.
import * as Calendar from 'expo-calendar/legacy';
import { directionsUrl, eventEnd, eventStart, mapsSearchUrl, type EventItem } from '../data/events';

/** Alert that also shows on web, where Alert.alert does nothing. */
export function notice(title: string, message?: string) {
  if (Platform.OS === 'web') window.alert(message ? `${title}\n\n${message}` : title);
  else Alert.alert(title, message);
}

/** OK / Cancel question that also works on web. Resolves true if the user agrees. */
export function confirm(title: string, message: string, okLabel = 'OK'): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(`${title}

${message}`));
  return new Promise((resolve) =>
    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
      { text: okLabel, onPress: () => resolve(true) },
    ], { cancelable: true, onDismiss: () => resolve(false) }),
  );
}

async function openUrl(url: string, fallback?: string) {
  try {
    if (Platform.OS === 'web') {
      window.open(url, '_blank', 'noopener');
      return;
    }
    await Linking.openURL(url);
  } catch {
    if (fallback) await Linking.openURL(fallback).catch(() => notice('Couldn’t open Maps'));
    else notice('Couldn’t open that link');
  }
}

const webMaps = (e: Pick<EventItem, 'venue' | 'address'>) => mapsSearchUrl(e, 'web');

/** Show the venue in the phone's maps app. */
export const openInMaps = (e: EventItem) => openUrl(mapsSearchUrl(e, Platform.OS), webMaps(e));

/** Start directions to the venue. */
export const openDirections = (e: EventItem) => openUrl(directionsUrl(e, Platform.OS), directionsUrl(e, 'web'));

/** Google Calendar's "add event" page: the web fallback. Dates in UTC, basic format. */
function googleCalendarUrl(e: EventItem) {
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: e.title,
    dates: `${fmt(eventStart(e))}/${fmt(eventEnd(e))}`,
    location: `${e.venue}, ${e.address}`,
    details: `${e.presenter}\n${e.venueDetail}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Opens the phone's own "new event" sheet, pre-filled. The user confirms there,
 * so no calendar permission is needed.
 */
export async function addToCalendar(e: EventItem) {
  if (Platform.OS === 'web') {
    window.open(googleCalendarUrl(e), '_blank', 'noopener');
    return;
  }
  try {
    await Calendar.createEventInCalendarAsync({
      title: e.title,
      startDate: eventStart(e),
      endDate: eventEnd(e),
      location: `${e.venue}, ${e.address}`,
      notes: `${e.presenter} · ${e.venueDetail}`,
    });
  } catch {
    notice('Couldn’t open your calendar', 'Add it from the Calendar app instead.');
  }
}

/** Opens a web page in an in-app browser sheet (a new tab on web). */
export async function openPage(url: string) {
  if (Platform.OS === 'web') {
    window.open(url, '_blank', 'noopener');
    return;
  }
  await WebBrowser.openBrowserAsync(url).catch(() => notice('Couldn’t open that page'));
}

/** Opens a pre-filled email. */
export async function composeEmail(to: string, subject: string, body = '') {
  const url = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  try {
    if (Platform.OS === 'web') {
      window.location.href = url;
      return;
    }
    // No canOpenURL check: on Android 11+ it returns false unless the scheme is declared, even when a mail app exists.
    await Linking.openURL(url);
  } catch {
    notice('No email app found', `Write to us at ${to}.`);
  }
}
