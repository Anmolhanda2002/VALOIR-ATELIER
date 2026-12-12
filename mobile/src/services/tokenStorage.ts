import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const KEY = 'valoir.auth.token';
const ONBOARDED_KEY = 'valoir.onboarded';

/** Keychain / Keystore on devices; localStorage on web. */
async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  return SecureStore.getItemAsync(key);
}

async function setItem(key: string, value: string | null) {
  if (Platform.OS === 'web') {
    try {
      if (value === null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, value);
    } catch {
      /* storage unavailable (private mode) */
    }
    return;
  }
  if (value === null) await SecureStore.deleteItemAsync(key);
  else await SecureStore.setItemAsync(key, value);
}

export const tokenStorage = {
  get: () => getItem(KEY),
  set: (token: string | null) => setItem(KEY, token),
  hasOnboarded: async () => (await getItem(ONBOARDED_KEY)) === '1',
  setOnboarded: () => setItem(ONBOARDED_KEY, '1'),
};
