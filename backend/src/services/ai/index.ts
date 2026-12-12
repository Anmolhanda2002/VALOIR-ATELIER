import { config } from '../../config';
import { saveRemoteImage } from '../storage';
import * as claude from './claude';
import * as replicate from './replicate';
import { AIUnavailableError } from './claude';
import { FashionConfig, imagePromptFor } from './options';

export { AIUnavailableError };
export type Mode = 'live' | 'preview' | 'off';

export const PREVIEW_NOTICE =
  'Preview mode: this is a sample image from the lookbook, not an AI render. Add AI keys on the server for real results.';
export const TRYON_DISCLAIMER =
  'AI-generated preview. Results are visual estimates and may not represent exact physical fit.';

const mode = (live: boolean): Mode => (live ? 'live' : config.ai.allowPreview ? 'preview' : 'off');

export function aiStatus() {
  return {
    images: mode(Boolean(config.ai.replicateToken)),
    tryOn: mode(Boolean(config.ai.replicateToken)),
    language: mode(config.ai.claudeEnabled),
    models: {
      image: config.ai.imageModel,
      tryOn: config.ai.tryOnModel,
      language: config.ai.claudeModel,
    },
  };
}

function requireMode(m: Mode, feature: string) {
  if (m === 'off') throw new AIUnavailableError(`${feature} is not available yet: the server's AI service is not configured.`);
}

// --------------------------------------------------------------- preview helpers
const LOOKBOOK_IMAGES = ['/assets/concept1.jpg', '/assets/concept2.jpg', '/assets/concept3.jpg', '/assets/concept4.jpg'];

function previewImageFor(cfg: Partial<FashionConfig>, index = 0): string {
  if (cfg.garment === 'jacket' || cfg.length === 'mini') return '/assets/concept2.jpg';
  if (cfg.fabric === 'velvet' || cfg.fit === 'bodycon') return '/assets/concept4.jpg';
  if (cfg.pattern === 'geometric' || cfg.fabric === 'satin') return '/assets/concept3.jpg';
  if (cfg.color?.toLowerCase() === '#064e3b') return '/assets/tryon_after.jpg';
  return LOOKBOOK_IMAGES[index % LOOKBOOK_IMAGES.length];
}

const cap = (s?: string) => (s ? s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : '');

const PREVIEW_VARIATIONS: Array<Partial<FashionConfig>> = [
  { neckline: 'v_neck', sleeves: 'sleeveless', length: 'floor', fit: 'fitted' },
  { neckline: 'boat', sleeves: 'full', length: 'midi', fit: 'regular' },
  { neckline: 'sweetheart', sleeves: 'short', length: 'maxi', fit: 'regular' },
  { neckline: 'high_neck', sleeves: 'three_quarter', length: 'floor', fit: 'relaxed' },
];

function previewConcepts(count: number, cfg: Partial<FashionConfig>, prompt?: string): claude.Concept[] {
  return Array.from({ length: count }, (_, i) => {
    const merged = {
      garment: 'gown', fabric: 'silk', color: '#0A0A0B', style: 'luxury', occasion: 'party', pattern: 'plain',
      ...PREVIEW_VARIATIONS[i % PREVIEW_VARIATIONS.length],
      ...Object.fromEntries(Object.entries(cfg).filter(([, v]) => v !== undefined && v !== '')),
      details: cfg.details?.length ? cfg.details : ['hand-finished seams', 'tailored lining'],
    } as claude.Concept['config'];
    return {
      title: `${cap(merged.style)} ${cap(merged.fabric)} ${cap(merged.garment)} No. ${i + 1}`,
      description: `${cap(merged.fit)} ${merged.garment} in ${merged.fabric} with a ${cap(merged.neckline).toLowerCase()} neckline and ${cap(merged.sleeves).toLowerCase()} sleeves${prompt ? `, following your brief: "${prompt.slice(0, 120)}"` : ''}.`,
      imagePrompt: '',
      config: merged,
    };
  });
}

// --------------------------------------------------------------- design concepts
export async function createConcepts(input: {
  count: number;
  prompt?: string;
  config: Partial<FashionConfig>;
  inspiration?: string;
}): Promise<claude.Concept[]> {
  const m = aiStatus().language;
  // Concept writing needs the language model; without it, the image model can still render templates.
  if (m === 'live') return claude.writeConcepts(input);
  requireMode(aiStatus().images === 'off' ? 'off' : 'preview', 'AI design');
  return previewConcepts(input.count, input.config, input.prompt);
}

/** Renders a concept and stores the image. Returns the stored URL and whether it is a sample. */
export async function renderConcept(userId: string, concept: claude.Concept, index: number) {
  const m = aiStatus().images;
  requireMode(m, 'AI design');
  if (m === 'preview') return { imageUrl: previewImageFor(concept.config, index), isPreview: true };
  const prompt = imagePromptFor(concept.config, concept.imagePrompt);
  const remote = await replicate.generateImage(prompt, '3:4');
  return { imageUrl: await saveRemoteImage(userId, remote, 'generated'), isPreview: false };
}

// --------------------------------------------------------------- image analysis
export async function analyzeInspiration(filePath: string): Promise<claude.InspirationAnalysis & { isPreview: boolean }> {
  const m = aiStatus().language;
  requireMode(m, 'Image analysis');
  if (m === 'live') {
    const a = await claude.analyzeInspiration({ path: filePath });
    if (!a.isClothing) throw new Error('No garment was found in this photo. Please upload a clear photo of an outfit.');
    return { ...a, isPreview: false };
  }
  return {
    garment: 'gown', colorName: 'Obsidian Black', color: '#0A0A0B', silhouette: 'Column', fabric: 'silk',
    pattern: 'plain', style: 'luxury', occasion: 'party', isClothing: true, isPreview: true,
    summary: 'Preview mode: sample analysis (the photo was not analysed).',
  };
}

export async function analyzeFabric(filePath: string): Promise<claude.FabricAnalysis & { isPreview: boolean }> {
  const m = aiStatus().language;
  requireMode(m, 'Fabric analysis');
  if (m === 'live') {
    const a = await claude.analyzeFabric({ path: filePath });
    if (!a.isFabric) throw new Error('No fabric was found in this photo. Please upload a close-up of the textile.');
    return { ...a, isPreview: false };
  }
  return {
    fabric: 'silk', colorName: 'Emerald', color: '#064E3B', pattern: 'plain', texture: 'Sample texture',
    appearance: 'Preview mode: sample analysis (the swatch was not analysed).',
    recommendedGarments: ['gown', 'dress', 'blouse'], isFabric: true, isPreview: true,
  };
}

// --------------------------------------------------------------- virtual try-on
export async function tryOn(input: {
  userId: string;
  personPath: string;
  garmentPath: string;
  garmentImageUrl: string;
  description: string;
  garment?: string;
}) {
  const m = aiStatus().tryOn;
  requireMode(m, 'Virtual try-on');
  if (m === 'preview') return { resultImageUrl: input.garmentImageUrl, isPreview: true };
  const remote = await replicate.virtualTryOn(input.personPath, input.garmentPath, input.description, input.garment);
  return { resultImageUrl: await saveRemoteImage(input.userId, remote, 'tryon'), isPreview: false };
}

// --------------------------------------------------------------- stylist
export async function stylist(input: Parameters<typeof claude.stylistChat>[0]) {
  const m = aiStatus().language;
  requireMode(m, 'The AI stylist');
  if (m === 'live') return { ...(await claude.stylistChat(input)), isPreview: false };
  return {
    reply:
      'Preview mode: the AI stylist is not connected on this server yet, so I cannot give personalised advice. ' +
      'In the meantime, try the Create tab to design a piece, or browse Explore for inspiration.',
    suggestedActions: ['SHOW LOOKS', 'CREATE OUTFIT'] as Array<'SHOW LOOKS' | 'CREATE OUTFIT' | 'TRY ON'>,
    recommendations: [],
    isPreview: true,
  };
}

// --------------------------------------------------------------- wardrobe outfits
export async function outfits(input: Parameters<typeof claude.curateOutfits>[0]) {
  if (aiStatus().language === 'live') {
    const ids = new Set(input.items.map((i) => i.id));
    const looks = await claude.curateOutfits(input);
    return { isPreview: false, outfits: looks.map((l) => ({ ...l, itemIds: l.itemIds.filter((id) => ids.has(id)) })).filter((l) => l.itemIds.length) };
  }
  // Without the language model, build simple looks by category from the user's real items.
  const by = (cat: string) => input.items.filter((i) => i.category === cat);
  const anchor = input.items.find((i) => i.id === input.anchorItemId) || input.items[0];
  const looks: Array<{ title: string; description: string; occasion: string; itemIds: string[] }> = [];
  const pick = (cats: string[], offset: number) =>
    cats.map((c) => (anchor?.category === c ? anchor : by(c)[offset % Math.max(by(c).length, 1)])).filter(Boolean) as typeof input.items;
  const combos = [
    { title: 'Everyday Edit', occasion: 'Daytime', cats: ['tops', 'bottoms', 'shoes'] },
    { title: 'Evening Line', occasion: 'Evening', cats: ['dresses', 'outerwear', 'accessories'] },
    { title: 'Tailored Layers', occasion: 'Office', cats: ['tops', 'bottoms', 'outerwear'] },
  ];
  combos.forEach((c, i) => {
    const items = pick(c.cats, i);
    if (anchor && !items.includes(anchor)) items.unshift(anchor);
    const unique = [...new Map(items.map((it) => [it.id, it])).values()];
    if (unique.length >= 2) {
      looks.push({ title: c.title, occasion: c.occasion, description: unique.map((u) => u.name).join(' + '), itemIds: unique.map((u) => u.id) });
    }
  });
  return { isPreview: true, outfits: looks };
}
