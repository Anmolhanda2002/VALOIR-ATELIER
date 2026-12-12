import { create } from 'zustand';
import { api, apiError, uploadImage } from '../services/api';
import { useAuthStore } from './authStore';

export interface TryOnResultItem {
  id: string;
  userPhotoUrl: string;
  designId?: string;
  designImageUrl: string;
  resultImageUrl: string;
  isPreview?: boolean;
  disclaimer: string;
  createdAt?: string;
}

interface TryOnState {
  /** Server URL of the uploaded portrait (/uploads/...), or null until one is uploaded. */
  userPhotoUrl: string | null;
  isUploadingPhoto: boolean;
  selectedDesignId: string | null;
  selectedDesignImageUrl: string | null;
  selectedDesignTitle: string | null;
  tryonResult: TryOnResultItem | null;
  activeJob: any | null;
  isProcessing: boolean;
  history: TryOnResultItem[];

  uploadPortrait: (localUri: string, mimeType?: string) => Promise<void>;
  setSelectedDesign: (designId: string, imageUrl: string, title?: string) => void;
  startVirtualTryOn: () => Promise<string>;
  pollTryOnJob: (jobId: string) => Promise<any>;
  fetchHistory: () => Promise<void>;
  deleteResult: (id: string) => Promise<void>;
  clearSession: () => void;
}

export const useTryOnStore = create<TryOnState>((set, get) => ({
  userPhotoUrl: null,
  isUploadingPhoto: false,
  selectedDesignId: null,
  selectedDesignImageUrl: null,
  selectedDesignTitle: null,
  tryonResult: null,
  activeJob: null,
  isProcessing: false,
  history: [],

  uploadPortrait: async (localUri, mimeType) => {
    set({ isUploadingPhoto: true });
    try {
      const url = await uploadImage(localUri, 'portrait', mimeType);
      set({ userPhotoUrl: url });
    } catch (err) {
      throw new Error(apiError(err, 'Could not upload your photo.'));
    } finally {
      set({ isUploadingPhoto: false });
    }
  },

  setSelectedDesign: (designId, imageUrl, title) =>
    set({ selectedDesignId: designId, selectedDesignImageUrl: imageUrl, selectedDesignTitle: title ?? null }),

  startVirtualTryOn: async () => {
    const { userPhotoUrl, selectedDesignId } = get();
    if (!userPhotoUrl) throw new Error('Upload a photo of yourself first.');
    if (!selectedDesignId) throw new Error('Choose a design to try on.');
    set({ isProcessing: true, tryonResult: null, activeJob: null });
    try {
      const res = await api.post('/tryon/process', { userPhotoUrl, designId: selectedDesignId });
      set({ activeJob: { id: res.data.jobId, status: res.data.status, currentStage: res.data.currentStage, stages: res.data.stages, progressPercent: 0 } });
      useAuthStore.getState().refreshUser().catch(() => undefined);
      return res.data.jobId as string;
    } catch (err) {
      set({ isProcessing: false });
      throw new Error(apiError(err, 'Could not start the try-on.'));
    }
  },

  pollTryOnJob: async (jobId) => {
    const res = await api.get(`/tryon/job/${jobId}`);
    const job = res.data.job;
    set({ activeJob: job });
    if (job.status === 'completed' && job.result?.tryon) {
      set({ tryonResult: job.result.tryon, isProcessing: false });
    } else if (job.status === 'failed') {
      set({ isProcessing: false });
      useAuthStore.getState().refreshUser().catch(() => undefined);
    }
    return job;
  },

  fetchHistory: async () => {
    const res = await api.get('/tryon/history');
    set({ history: res.data.history });
  },

  deleteResult: async (id) => {
    try {
      await api.delete(`/tryon/${id}`);
    } catch (err) {
      throw new Error(apiError(err));
    }
    set((s) => ({
      history: s.history.filter((h) => h.id !== id),
      tryonResult: s.tryonResult?.id === id ? null : s.tryonResult,
    }));
  },

  clearSession: () => set({ tryonResult: null, activeJob: null, isProcessing: false }),
}));
