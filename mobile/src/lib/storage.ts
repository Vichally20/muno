import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

const PREFIX = 'muno:';

/**
 * State that survives app restarts (JSON in AsyncStorage).
 * `ready` is false until the stored value has been read, so screens can avoid
 * acting on the default before the real value arrives.
 */
export function usePersistentState<V>(key: string, initial: V) {
  const [value, setValue] = useState<V>(initial);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(PREFIX + key)
      .then((raw) => {
        if (alive && raw != null) setValue(JSON.parse(raw) as V);
      })
      .catch(() => {})
      .finally(() => {
        if (!alive) return;
        loaded.current = true;
        setReady(true);
      });
    return () => {
      alive = false;
    };
  }, [key]);

  useEffect(() => {
    // Don't overwrite what's stored with the default before it has been read.
    if (!loaded.current) return;
    AsyncStorage.setItem(PREFIX + key, JSON.stringify(value)).catch(() => {});
  }, [key, value]);

  return [value, setValue, ready] as const;
}

/** Removes everything Muno stored with usePersistentState. */
export async function wipeStored() {
  const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(PREFIX));
  await AsyncStorage.multiRemove(keys);
}

/* ---------- Secrets (session token) ---------- */
// The Keychain / Keystore on phones. expo-secure-store has no web version, so the
// web preview falls back to AsyncStorage (localStorage) — fine for a preview, not for production web.

const useSecure = Platform.OS !== 'web';

export const secret = {
  get: (key: string) => (useSecure ? SecureStore.getItemAsync(key) : AsyncStorage.getItem(PREFIX + key)),
  set: (key: string, value: string) =>
    useSecure ? SecureStore.setItemAsync(key, value) : AsyncStorage.setItem(PREFIX + key, value),
  remove: (key: string) => (useSecure ? SecureStore.deleteItemAsync(key) : AsyncStorage.removeItem(PREFIX + key)),
};
