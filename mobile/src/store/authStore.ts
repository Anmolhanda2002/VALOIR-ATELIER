import { create } from 'zustand';
import { api, setAuthToken, setSessionRestored, setUnauthorizedHandler } from '../services/api';
import { tokenStorage } from '../services/tokenStorage';

export interface Measurements {
  height?: number;
  bust?: number;
  waist?: number;
  hip?: number;
  shoulder?: number;
  sleeve?: number;
  inseam?: number;
  isAiEstimated?: boolean;
}

export interface StyleProfile {
  preferredStyles: string[];
  preferredColors: string[];
  preferredGarments: string[];
  preferredFabrics: string[];
  preferredOccasions: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: 'user' | 'admin';
  credits: number;
  tier: 'free' | 'pro';
  styleProfile: StyleProfile;
  measurements: Measurements;
  createdAt?: string;
}

export type AIMode = 'live' | 'preview' | 'off';
export interface AIStatus {
  images: AIMode;
  tryOn: AIMode;
  language: AIMode;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  /** True until the stored session has been checked on app start. */
  isHydrating: boolean;
  aiStatus: AIStatus | null;

  hydrate: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  fetchAIStatus: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<string>;
  resetPassword: (email: string, code: string, newPassword: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  updateProfile: (name: string) => Promise<void>;
  updateMeasurements: (m: Measurements) => Promise<void>;
  updateStyleProfile: (p: Partial<StyleProfile>) => Promise<void>;
  clearPrivateData: () => Promise<string>;
  deleteAccount: (password: string) => Promise<void>;
  setCredits: (credits: number) => void;
}

export const useAuthStore = create<AuthState>((set, get) => {
  const startSession = async (token: string, user: User) => {
    setAuthToken(token);
    await tokenStorage.set(token);
    set({ token, user, isAuthenticated: true });
    get().fetchAIStatus();
  };

  const endSession = async () => {
    setAuthToken(null);
    await tokenStorage.set(null);
    set({ token: null, user: null, isAuthenticated: false });
  };

  setUnauthorizedHandler(() => {
    endSession();
  });

  return {
    user: null,
    token: null,
    isAuthenticated: false,
    isHydrating: true,
    aiStatus: null,

    hydrate: async () => {
      try {
        const token = await tokenStorage.get();
        if (!token) return;
        setAuthToken(token);
        const res = await api.get('/auth/me');
        set({ token, user: res.data.user, isAuthenticated: true });
        get().fetchAIStatus();
      } catch (err: any) {
        // Only forget the token if the server rejected it; keep it when offline.
        if (err?.response?.status === 401) await endSession();
      } finally {
        set({ isHydrating: false });
        setSessionRestored();
      }
    },

    login: async (email, password) => {
      const res = await api.post('/auth/login', { email: email.trim(), password });
      await startSession(res.data.token, res.data.user);
    },

    register: async (name, email, password) => {
      const res = await api.post('/auth/register', { name: name.trim(), email: email.trim(), password });
      await startSession(res.data.token, res.data.user);
    },

    logout: endSession,

    refreshUser: async () => {
      const res = await api.get('/auth/me');
      set({ user: res.data.user });
    },

    fetchAIStatus: async () => {
      try {
        const res = await api.get('/user/ai-status');
        set({ aiStatus: { images: res.data.images, tryOn: res.data.tryOn, language: res.data.language } });
      } catch {
        /* non-critical */
      }
    },

    requestPasswordReset: async (email) => {
      const res = await api.post('/auth/forgot-password', { email: email.trim() });
      return res.data.message as string;
    },

    resetPassword: async (email, code, newPassword) => {
      const res = await api.post('/auth/reset-password', { email: email.trim(), code: code.trim(), newPassword });
      await startSession(res.data.token, res.data.user);
    },

    changePassword: async (currentPassword, newPassword) => {
      const res = await api.post('/user/change-password', { currentPassword, newPassword });
      setAuthToken(res.data.token);
      await tokenStorage.set(res.data.token);
      set({ token: res.data.token });
    },

    updateProfile: async (name) => {
      const res = await api.patch('/user/profile', { name });
      set({ user: res.data.user });
    },

    updateMeasurements: async (m) => {
      const res = await api.put('/user/measurements', m);
      const user = get().user;
      if (user) set({ user: { ...user, measurements: res.data.measurements } });
    },

    updateStyleProfile: async (p) => {
      const res = await api.put('/user/style-profile', p);
      const user = get().user;
      if (user) set({ user: { ...user, styleProfile: res.data.styleProfile } });
    },

    clearPrivateData: async () => {
      const res = await api.delete('/user/privacy/clear-data');
      return res.data.message as string;
    },

    deleteAccount: async (password) => {
      await api.delete('/user/account', { data: { password } });
      await endSession();
    },

    setCredits: (credits) => {
      const user = get().user;
      if (user) set({ user: { ...user, credits } });
    },
  };
});
