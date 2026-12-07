import { ACCENTS, type AccentId } from '../theme';
import { useApp } from './AppContext';

/** The accent gradients the user picked in Settings → Appearance. */
export function useAccent() {
  const { prefs } = useApp();
  return ACCENTS[prefs.accent as AccentId] ?? ACCENTS.aurora;
}
