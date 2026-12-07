import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

// Small wrappers so screens don't each check the platform. All are fire-and-forget; web has no haptics.
const on = Platform.OS !== 'web';

/** A light tick for toggles, steppers, stars and chips. */
export const tap = () => {
  if (on) Haptics.selectionAsync().catch(() => {});
};

/** A firmer bump for primary actions like Add to cart. */
export const press = () => {
  if (on) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
};

/** Success pattern for completed flows: payment, transfer, saved. */
export const success = () => {
  if (on) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
};

/** Error pattern for declined payments and failed actions. */
export const fail = () => {
  if (on) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
};
