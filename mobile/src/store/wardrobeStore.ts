import { create } from 'zustand';
import { api, apiError, uploadImage } from '../services/api';

export type WardrobeCategory = 'tops' | 'bottoms' | 'dresses' | 'outerwear' | 'shoes' | 'accessories';

export interface WardrobeGarment {
  id: string;
  name: string;
  category: WardrobeCategory;
  imageUrl: string;
  color: string;
  fabric?: string;
  tags?: string[];
}

export interface Outfit {
  id: string;
  title: string;
  description: string;
  occasion?: string;
  imageUrl?: string;
  items: WardrobeGarment[];
  garmentPieces: string[];
}

interface WardrobeState {
  items: WardrobeGarment[];
  selectedCategory: string;
  isLoading: boolean;
  error: string | null;
  generatedOutfits: Outfit[];
  outfitsArePreview: boolean;

  setCategory: (cat: string) => void;
  fetchWardrobe: () => Promise<void>;
  /** Uploads the photo and adds the garment. Throws an Error with a user-facing message. */
  addItem: (input: { name: string; category: WardrobeCategory; localUri: string; mimeType?: string; color?: string; fabric?: string }) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  createOutfitFromWardrobe: (itemId?: string, prompt?: string) => Promise<Outfit[]>;
}

export const useWardrobeStore = create<WardrobeState>((set) => ({
  items: [],
  selectedCategory: 'all',
  isLoading: false,
  error: null,
  generatedOutfits: [],
  outfitsArePreview: false,

  setCategory: (cat) => set({ selectedCategory: cat }),

  fetchWardrobe: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.get('/wardrobe');
      set({ items: Array.isArray(res.data?.items) ? res.data.items : [] });
    } catch (err) {
      set({ error: apiError(err) });
    } finally {
      set({ isLoading: false });
    }
  },

  addItem: async ({ localUri, mimeType, ...fields }) => {
    try {
      const imageUrl = await uploadImage(localUri, 'wardrobe', mimeType);
      const res = await api.post('/wardrobe/upload', { ...fields, imageUrl });
      set((s) => ({ items: [res.data.item, ...s.items] }));
    } catch (err) {
      throw new Error(apiError(err, 'Could not add this garment.'));
    }
  },

  removeItem: async (id) => {
    try {
      await api.delete(`/wardrobe/${id}`);
      set((s) => ({ items: s.items.filter((i) => i.id !== id) }));
    } catch (err) {
      throw new Error(apiError(err));
    }
  },

  createOutfitFromWardrobe: async (itemId, prompt) => {
    set({ isLoading: true });
    try {
      const res = await api.post('/wardrobe/outfit', { selectedItemId: itemId, prompt });
      set({ generatedOutfits: res.data.outfits, outfitsArePreview: Boolean(res.data.isPreview) });
      return res.data.outfits;
    } catch (err) {
      throw new Error(apiError(err, 'Could not create outfits.'));
    } finally {
      set({ isLoading: false });
    }
  },
}));
