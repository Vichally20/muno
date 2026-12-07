import { Platform, Share } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { WEB_URL } from '../config';
import type { EventItem } from '../data/events';
import { notice } from './device';

/** Public link to an event, once the app has a website to link to. */
export const eventUrl = (e: Pick<EventItem, 'id'>) => (WEB_URL ? `${WEB_URL}/events/${e.id}` : undefined);

/**
 * Opens the share sheet. On web it uses the browser's share sheet where there is one,
 * and otherwise copies the text so the user can paste it.
 */
export async function shareText(message: string, url?: string) {
  const text = url ? `${message}\n${url}` : message;
  if (Platform.OS !== 'web') {
    await Share.share(Platform.OS === 'ios' && url ? { message, url } : { message: text }).catch(() => {});
    return;
  }
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share(url ? { text: message, url } : { text: message });
      return;
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') return; // the user closed the sheet
    }
  }
  try {
    await Clipboard.setStringAsync(text);
    notice('Copied to clipboard', 'Paste it into a message to share.');
  } catch {
    notice('Couldn’t share', text);
  }
}
