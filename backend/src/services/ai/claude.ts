import fs from 'fs';
import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod';
import { config } from '../../config';
import { mediaTypeFor } from '../storage';
import {
  FABRICS, FITS, GARMENTS, LENGTHS, NECKLINES, OCCASIONS, PATTERNS, SLEEVES, STYLES, FashionConfig,
} from './options';

let client: Anthropic | null = null;
const getClient = () => (client ??= new Anthropic());

export class AIUnavailableError extends Error {
  status = 503;
}

const hex = z.string().describe('Colour as a 6-digit hex code, e.g. #0A0A0B');

const ConfigSchema = z.object({
  garment: z.enum(GARMENTS),
  neckline: z.enum(NECKLINES),
  sleeves: z.enum(SLEEVES),
  length: z.enum(LENGTHS),
  fit: z.enum(FITS),
  fabric: z.enum(FABRICS),
  color: hex,
  pattern: z.enum(PATTERNS),
  style: z.enum(STYLES),
  occasion: z.enum(OCCASIONS),
  details: z.array(z.string()).describe('2-4 short construction details'),
});

type ImageSource = { path: string };

function imageBlock(img: ImageSource): Anthropic.Beta.BetaImageBlockParam {
  return {
    type: 'image',
    source: { type: 'base64', media_type: mediaTypeFor(img.path), data: fs.readFileSync(img.path).toString('base64') },
  };
}

/** One structured call to Claude. Throws a friendly error on refusal or invalid output. */
async function structured<T extends z.ZodType>(
  schema: T,
  system: string,
  content: Anthropic.Beta.BetaContentBlockParam[] | string,
  history: Anthropic.Beta.BetaMessageParam[] = []
): Promise<z.infer<T>> {
  const response = await getClient().beta.messages.parse({
    model: config.ai.claudeModel,
    max_tokens: 8000,
    output_config: { effort: 'low', format: betaZodOutputFormat(schema) },
    // Server-side refusal fallback: if the main model declines, the API retries on a fallback model.
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system,
    messages: [...history, { role: 'user', content }],
  });
  if (response.stop_reason === 'refusal') {
    throw new Error('The AI declined this request. Please rephrase it or use a different image.');
  }
  if (!response.parsed_output) throw new Error('The AI returned an unexpected response. Please try again.');
  return response.parsed_output as z.infer<T>;
}

const DESIGNER_SYSTEM =
  'You are the head designer of VALOIR ATELIER, a luxury bespoke fashion house. ' +
  'You create original garments (never copies of existing designer pieces or trademarks). ' +
  'Titles are evocative and under 7 words; descriptions are one or two refined sentences.';

// ------------------------------------------------------------------ Design concepts
const ConceptsSchema = z.object({
  concepts: z.array(
    z.object({
      title: z.string(),
      description: z.string(),
      imagePrompt: z.string().describe('Detailed visual prompt for an image model, describing only the garment, model pose and setting'),
      config: ConfigSchema,
    })
  ),
});
export type Concept = z.infer<typeof ConceptsSchema>['concepts'][number];

export async function writeConcepts(input: {
  count: number;
  prompt?: string;
  config: Partial<FashionConfig>;
  inspiration?: string;
}): Promise<Concept[]> {
  const brief = [
    `Create ${input.count} distinct design concept${input.count > 1 ? 's' : ''}.`,
    input.prompt && `Client brief: "${input.prompt}"`,
    `Client selections (respect them; vary the rest between concepts): ${JSON.stringify(input.config)}`,
    input.inspiration && `Inspiration analysis: ${input.inspiration}`,
  ]
    .filter(Boolean)
    .join('\n');
  const out = await structured(ConceptsSchema, DESIGNER_SYSTEM, brief);
  if (!out.concepts.length) throw new Error('No concepts were produced. Please try again.');
  return out.concepts.slice(0, input.count);
}

// ------------------------------------------------------------------ Image analysis
const InspirationSchema = z.object({
  garment: z.enum(GARMENTS),
  colorName: z.string(),
  color: hex,
  silhouette: z.string(),
  fabric: z.enum(FABRICS),
  pattern: z.enum(PATTERNS),
  style: z.enum(STYLES),
  occasion: z.enum(OCCASIONS),
  summary: z.string().describe('One sentence describing the look'),
  isClothing: z.boolean().describe('False if the image does not show clothing'),
});
export type InspirationAnalysis = z.infer<typeof InspirationSchema>;

export async function analyzeInspiration(img: ImageSource): Promise<InspirationAnalysis> {
  return structured(
    InspirationSchema,
    `${DESIGNER_SYSTEM} Analyse the garment in the photo so the atelier can design an original piece inspired by its attributes.`,
    [imageBlock(img), { type: 'text', text: 'Analyse the main garment in this image.' }]
  );
}

const FabricSchema = z.object({
  fabric: z.enum(FABRICS).describe('Closest fabric type'),
  colorName: z.string(),
  color: hex,
  pattern: z.enum(PATTERNS),
  texture: z.string(),
  appearance: z.string().describe('Sheen, drape and hand in one sentence'),
  recommendedGarments: z.array(z.enum(GARMENTS)).describe('3-5 garments this fabric suits'),
  isFabric: z.boolean().describe('False if the image does not show a textile'),
});
export type FabricAnalysis = z.infer<typeof FabricSchema>;

export async function analyzeFabric(img: ImageSource): Promise<FabricAnalysis> {
  return structured(
    FabricSchema,
    `${DESIGNER_SYSTEM} You are also an expert textile specialist.`,
    [imageBlock(img), { type: 'text', text: 'Analyse this fabric swatch.' }]
  );
}

// ------------------------------------------------------------------ Stylist
const StylistSchema = z.object({
  reply: z.string().describe('Your answer to the client, 2-5 sentences, warm and specific'),
  suggestedActions: z.array(z.enum(['SHOW LOOKS', 'CREATE OUTFIT', 'TRY ON'])).describe('Up to 3 next steps'),
  recommendations: z
    .array(z.object({ title: z.string(), description: z.string(), config: ConfigSchema }))
    .describe('0-3 garment ideas the client could design next; empty if not relevant'),
});
export type StylistReply = z.infer<typeof StylistSchema>;

export async function stylistChat(input: {
  message: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  context: Record<string, unknown>;
}): Promise<StylistReply> {
  const system =
    'You are the personal AI stylist of VALOIR ATELIER, a luxury bespoke fashion house. ' +
    'Give concise, specific styling advice based on the client profile below. Only discuss fashion, style, ' +
    'garments, fit and occasions; politely steer other topics back to style. Never invent items the client does not own.\n\n' +
    `Client profile (JSON): ${JSON.stringify(input.context)}`;
  const history: Anthropic.Beta.BetaMessageParam[] = input.history.slice(-12).map((m) => ({ role: m.role, content: m.content }));
  return structured(StylistSchema, system, input.message, history);
}

// ------------------------------------------------------------------ Wardrobe outfits
const OutfitsSchema = z.object({
  outfits: z.array(
    z.object({
      title: z.string(),
      description: z.string(),
      occasion: z.string(),
      itemIds: z.array(z.string()).describe('ids of wardrobe items that make up the look'),
    })
  ),
});

export async function curateOutfits(input: {
  items: Array<{ id: string; name: string; category: string; color?: string; fabric?: string }>;
  anchorItemId?: string;
  prompt?: string;
}) {
  const brief =
    `Wardrobe items (JSON): ${JSON.stringify(input.items)}\n` +
    (input.anchorItemId ? `Every look must include item ${input.anchorItemId}.\n` : '') +
    (input.prompt ? `Client request: ${input.prompt}\n` : '') +
    'Compose up to 3 complete looks using only these items (2-4 items each).';
  const out = await structured(OutfitsSchema, 'You are the personal stylist of VALOIR ATELIER.', brief);
  return out.outfits;
}
