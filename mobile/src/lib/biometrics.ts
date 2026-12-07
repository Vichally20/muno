import { Platform } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';

export const biometricLabel = Platform.OS === 'android' ? 'fingerprint' : 'Face ID';

export type BiometricCheck = { ok: true } | { ok: false; reason: string };

/** Can this phone do biometric unlock right now? */
export async function canUseBiometrics(): Promise<BiometricCheck> {
  if (Platform.OS === 'web') return { ok: false, reason: 'App lock works in the Muno app on your phone.' };
  if (!(await LocalAuthentication.hasHardwareAsync())) return { ok: false, reason: 'This phone doesn’t support biometric unlock.' };
  if (!(await LocalAuthentication.isEnrolledAsync()))
    return { ok: false, reason: `Set up ${biometricLabel} in your phone’s Settings first.` };
  return { ok: true };
}

/** Shows the system Face ID / fingerprint prompt. Resolves true on success. */
export async function unlockWithBiometrics(promptMessage = 'Unlock Muno'): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const result = await LocalAuthentication.authenticateAsync({ promptMessage, cancelLabel: 'Cancel' });
  return result.success;
}
