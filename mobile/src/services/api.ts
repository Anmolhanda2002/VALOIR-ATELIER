import axios, { AxiosError } from 'axios';
import { Platform } from 'react-native';
import { API_BASE } from '../config';

export { API_BASE };

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

let authToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
};

/** Called when the server rejects our token (expired or revoked) so the app can sign out. */
export const setUnauthorizedHandler = (fn: () => void) => {
  onUnauthorized = fn;
};

// Resolves once the saved session has been restored on launch (or found missing), so screens
// that load data on mount don't send requests without the token.
let markSessionRestored: () => void = () => undefined;
const sessionRestored = new Promise<void>((resolve) => {
  markSessionRestored = resolve;
});
export const setSessionRestored = () => markSessionRestored();

api.interceptors.request.use(async (cfg) => {
  if (!(cfg.url || '').startsWith('/auth/')) await sessionRestored;
  if (authToken) cfg.headers.Authorization = `Bearer ${authToken}`;
  return cfg;
});

api.interceptors.response.use(
  (res) => res,
  (err: AxiosError) => {
    const url = err.config?.url || '';
    // Sign out only if the server rejected the token we hold now. A request sent before the
    // session was restored (no token) or with an older token must not end the current session.
    const sentAuth = String(err.config?.headers?.Authorization ?? '');
    const rejectedCurrentToken = Boolean(authToken) && sentAuth === `Bearer ${authToken}`;
    if (err.response?.status === 401 && rejectedCurrentToken && !url.startsWith('/auth/')) onUnauthorized?.();
    return Promise.reject(err);
  }
);

/** Human-readable message for any failed request. */
export function apiError(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  const e = err as AxiosError<{ error?: string }>;
  if (e?.response?.data?.error) return e.response.data.error;
  if (e?.code === 'ECONNABORTED') return 'The server took too long to respond. Please try again.';
  if (e?.isAxiosError && !e.response) return 'Cannot reach the VALOIR server. Check your internet connection.';
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export type UploadKind = 'portrait' | 'inspiration' | 'fabric' | 'wardrobe' | 'other';

/**
 * Uploads a photo picked with expo-image-picker and returns its server URL (e.g. /uploads/...).
 */
export async function uploadImage(localUri: string, kind: UploadKind, mimeType = 'image/jpeg'): Promise<string> {
  const form = new FormData();
  form.append('kind', kind);
  const ext = mimeType.split('/')[1] || 'jpg';
  if (Platform.OS === 'web') {
    const blob = await (await fetch(localUri)).blob();
    form.append('file', blob, `photo.${ext}`);
  } else {
    // React Native's FormData accepts { uri, name, type } file descriptors.
    form.append('file', { uri: localUri, name: `photo.${ext}`, type: mimeType } as any);
  }
  const res = await api.post('/uploads', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 60000,
    transformRequest: (d) => d,
  });
  return res.data.url as string;
}
