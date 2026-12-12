import { create } from 'zustand';
import { api, apiError } from '../services/api';
import { useAuthStore } from './authStore';

export interface FashionConfig {
  garment: string;
  neckline?: string;
  sleeves?: string;
  length?: string;
  fit?: string;
  fabric: string;
  color: string;
  pattern?: string;
  style: string;
  occasion?: string;
  details?: string[];
  prompt?: string;
}

export interface DesignItem {
  id: string;
  userId?: string;
  title: string;
  description: string;
  imageUrl: string;
  aspectRatio?: string;
  configuration: FashionConfig;
  status?: 'draft' | 'saved' | 'ordered';
  version?: number;
  isFavorite?: boolean;
  isPublic?: boolean;
  /** Sample lookbook picture shown because the server's AI is in preview mode. */
  isPreview?: boolean;
  pricingEstimate?: number;
  estimatedDeliveryDays?: number;
  tags?: string[];
  createdAt?: string;
}

export interface DesignJob {
  id: string;
  type?: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  currentStage?: string;
  stages: string[];
  progressPercent: number;
  isPreview?: boolean;
  result?: { designs?: DesignItem[]; design?: DesignItem; analysis?: any; fabricAnalysis?: any };
  error?: string;
}

const DEFAULT_CONFIG: FashionConfig = {
  garment: 'gown',
  neckline: 'v_neck',
  sleeves: 'sleeveless',
  length: 'floor',
  fit: 'fitted',
  fabric: 'silk',
  color: '#0A0A0B',
  pattern: 'plain',
  style: 'luxury',
  occasion: 'wedding',
  details: [],
  prompt: '',
};

interface DesignState {
  activeConfig: FashionConfig;
  currentJobId: string | null;
  currentJob: DesignJob | null;
  generatedConcepts: DesignItem[];
  selectedDesign: DesignItem | null;
  feedDesigns: DesignItem[];
  isFeedLoading: boolean;
  feedError: string | null;
  myDesigns: DesignItem[];
  isGenerating: boolean;
  selectedCategory: string;
  searchQuery: string;

  setActiveConfig: (updates: Partial<FashionConfig>) => void;
  resetConfig: () => void;
  setSelectedDesign: (design: DesignItem | null) => void;
  setCategory: (cat: string) => void;
  setSearch: (q: string) => void;

  /** Each start* call returns the job id, or throws an Error with a user-facing message. */
  startTextGeneration: (prompt?: string) => Promise<string>;
  startImageToDesign: (imageUrl: string) => Promise<string>;
  startFabricToDesign: (fabricImageUrl: string, garment?: string) => Promise<string>;
  startCustomization: (baseDesignId?: string, version?: number) => Promise<string>;
  pollJobStatus: (jobId: string) => Promise<DesignJob | null>;

  fetchFeed: () => Promise<void>;
  fetchMyDesigns: (tab?: 'all' | 'saved' | 'drafts' | 'ordered' | 'favorites') => Promise<void>;
  fetchDesign: (id: string) => Promise<DesignItem>;
  toggleFavorite: (designId: string) => Promise<void>;
  saveDesign: (designId: string) => Promise<void>;
  deleteDesign: (designId: string) => Promise<void>;
}

const patchDesign = (list: DesignItem[], id: string, patch: Partial<DesignItem>) =>
  list.map((d) => (d.id === id ? { ...d, ...patch } : d));

export const useDesignStore = create<DesignState>((set, get) => {
  const startJob = async (path: string, body: unknown): Promise<string> => {
    set({ isGenerating: true, currentJob: null, currentJobId: null });
    try {
      const res = await api.post(path, body);
      const job: DesignJob = {
        id: res.data.jobId,
        status: res.data.status,
        currentStage: res.data.currentStage,
        stages: res.data.stages || [],
        progressPercent: 0,
      };
      set({ currentJobId: job.id, currentJob: job });
      useAuthStore.getState().refreshUser().catch(() => undefined); // credits changed
      return job.id;
    } catch (err) {
      set({ isGenerating: false });
      throw new Error(apiError(err, 'Could not start the design. Please try again.'));
    }
  };

  let feedRequest = 0;

  return {
    activeConfig: { ...DEFAULT_CONFIG },
    currentJobId: null,
    currentJob: null,
    generatedConcepts: [],
    selectedDesign: null,
    feedDesigns: [],
    isFeedLoading: false,
    feedError: null,
    myDesigns: [],
    isGenerating: false,
    selectedCategory: 'All',
    searchQuery: '',

    setActiveConfig: (updates) => set((s) => ({ activeConfig: { ...s.activeConfig, ...updates } })),
    resetConfig: () => set({ activeConfig: { ...DEFAULT_CONFIG } }),
    setSelectedDesign: (design) => set({ selectedDesign: design }),
    setCategory: (cat) => {
      set({ selectedCategory: cat });
      get().fetchFeed();
    },
    setSearch: (q) => {
      set({ searchQuery: q });
      get().fetchFeed();
    },

    startTextGeneration: (prompt) => {
      const c = get().activeConfig;
      return startJob('/design/generate', {
        prompt: (prompt ?? c.prompt)?.trim() || undefined,
        garment: c.garment,
        occasion: c.occasion,
        style: c.style,
        color: c.color,
        fabric: c.fabric,
      });
    },
    startImageToDesign: (imageUrl) => startJob('/design/image-to-design', { imageUrl }),
    startFabricToDesign: (fabricImageUrl, garment) => startJob('/design/fabric-to-design', { fabricImageUrl, garment }),
    startCustomization: (baseDesignId, version) => {
      const { prompt, ...config } = get().activeConfig;
      return startJob('/design/customize', {
        baseDesignId,
        version,
        config: { ...config, prompt: prompt?.trim() || undefined, details: (config.details || []).slice(0, 8) },
      });
    },

    pollJobStatus: async (jobId) => {
      const res = await api.get(`/design/job/${jobId}`);
      const job: DesignJob = res.data.job;
      set({ currentJob: job });
      if (job.status === 'completed') {
        const designs = job.result?.designs ?? (job.result?.design ? [job.result.design] : []);
        set({ generatedConcepts: designs, selectedDesign: designs[0] ?? null, isGenerating: false });
      } else if (job.status === 'failed') {
        set({ isGenerating: false });
        useAuthStore.getState().refreshUser().catch(() => undefined); // credits refunded
      }
      return job;
    },

    fetchFeed: async () => {
      const { selectedCategory, searchQuery } = get();
      const reqId = ++feedRequest;
      set({ isFeedLoading: true, feedError: null });
      try {
        const res = await api.get('/design/feed', { params: { category: selectedCategory, search: searchQuery } });
        if (reqId === feedRequest) set({ feedDesigns: Array.isArray(res.data?.designs) ? res.data.designs : [] });
      } catch (err) {
        if (reqId === feedRequest) set({ feedError: apiError(err) });
      } finally {
        if (reqId === feedRequest) set({ isFeedLoading: false });
      }
    },

    fetchMyDesigns: async (tab = 'all') => {
      const res = await api.get('/design/user/designs', { params: { tab } });
      set({ myDesigns: Array.isArray(res.data?.designs) ? res.data.designs : [] });
    },

    fetchDesign: async (id) => {
      const res = await api.get(`/design/${id}`);
      set({ selectedDesign: res.data.design });
      return res.data.design;
    },

    toggleFavorite: async (designId) => {
      const flip = (list: DesignItem[]) => list.map((d) => (d.id === designId ? { ...d, isFavorite: !d.isFavorite } : d));
      const before = get();
      set((s) => ({
        feedDesigns: flip(s.feedDesigns),
        myDesigns: flip(s.myDesigns),
        generatedConcepts: flip(s.generatedConcepts),
        selectedDesign: s.selectedDesign?.id === designId ? { ...s.selectedDesign, isFavorite: !s.selectedDesign.isFavorite } : s.selectedDesign,
      }));
      try {
        await api.post(`/design/${designId}/favorite`);
      } catch (err) {
        // Roll back the optimistic change.
        set({
          feedDesigns: before.feedDesigns,
          myDesigns: before.myDesigns,
          generatedConcepts: before.generatedConcepts,
          selectedDesign: before.selectedDesign,
        });
        throw new Error(apiError(err));
      }
    },

    saveDesign: async (designId) => {
      try {
        await api.post(`/design/${designId}/save`);
      } catch (err) {
        throw new Error(apiError(err));
      }
      set((s) => ({
        generatedConcepts: patchDesign(s.generatedConcepts, designId, { status: 'saved' }),
        myDesigns: patchDesign(s.myDesigns, designId, { status: 'saved' }),
        selectedDesign: s.selectedDesign?.id === designId ? { ...s.selectedDesign, status: 'saved' } : s.selectedDesign,
      }));
    },

    deleteDesign: async (designId) => {
      try {
        await api.delete(`/design/${designId}`);
      } catch (err) {
        throw new Error(apiError(err));
      }
      set((s) => ({
        myDesigns: s.myDesigns.filter((d) => d.id !== designId),
        generatedConcepts: s.generatedConcepts.filter((d) => d.id !== designId),
        selectedDesign: s.selectedDesign?.id === designId ? null : s.selectedDesign,
      }));
    },
  };
});
