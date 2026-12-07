import type { NavigationProp, ParamListBase } from '@react-navigation/native';
import { LEGAL_URLS } from '../config';
import { openPage } from './device';

export type LegalDoc = 'terms' | 'privacy';

/** Opens the real Terms / Privacy page if configured, else the in-app placeholder screen. */
export function openLegal(navigation: NavigationProp<ParamListBase>, doc: LegalDoc) {
  const url = LEGAL_URLS[doc];
  if (url) openPage(url);
  else navigation.navigate('Legal', { doc });
}
