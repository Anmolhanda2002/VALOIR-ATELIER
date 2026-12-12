import Constants from 'expo-constants';
import { Platform } from 'react-native';

const BACKEND_PORT = 5000;

/**
 * Works out where the backend is running:
 *  1. EXPO_PUBLIC_API_URL (e.g. http://192.168.1.20:5000) if set in mobile/.env
 *  2. Web: the same host the browser opened the app on
 *  3. Device / emulator: the IP of the computer running `expo start`
 *  4. Android emulator fallback: 10.0.2.2, otherwise localhost
 */
function resolveServerUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/+$/, '').replace(/\/api$/, '');

  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location?.hostname) {
    // Expo dev server (8081): the API runs separately on port 5000.
    // Production web build: served by the backend itself, so use the same origin.
    const devServerPorts = ['8081', '19006'];
    if (!devServerPorts.includes(window.location.port)) return window.location.origin;
    return `${window.location.protocol}//${window.location.hostname}:${BACKEND_PORT}`;
  }

  const hostUri =
    Constants.expoConfig?.hostUri ??
    (Constants as any).expoGoConfig?.debuggerHost ??
    (Constants as any).manifest2?.extra?.expoGo?.debuggerHost;
  const host = hostUri?.split(':')[0];
  if (host) return `http://${host}:${BACKEND_PORT}`;

  if (Platform.OS === 'android') return `http://10.0.2.2:${BACKEND_PORT}`;
  return `http://localhost:${BACKEND_PORT}`;
}

export const SERVER_URL = resolveServerUrl();
export const API_BASE = `${SERVER_URL}/api`;

/**
 * Turns backend-relative paths like "/assets/hero.jpg" into full URLs.
 * Local picker URIs (file://, content://, blob:, data:) and full http(s) URLs pass through unchanged.
 */
export function assetUri(uri?: string | null): string {
  if (!uri) return '';
  if (uri.startsWith('/')) return `${SERVER_URL}${uri}`;
  return uri;
}
