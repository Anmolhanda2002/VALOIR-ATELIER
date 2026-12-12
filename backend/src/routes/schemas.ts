import { z } from 'zod';
import {
  FABRICS, FITS, GARMENTS, LENGTHS, NECKLINES, OCCASIONS, PATTERNS, SLEEVES, STYLES,
} from '../services/ai/options';
import { isValidId } from '../db/models';

export const hexColor = z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, 'Colour must be a hex code like #0A0A0B');
export const objectId = z.string().refine(isValidId, 'Invalid id');
export const imageRef = z.string().regex(/^\/(uploads|assets)\//, 'Upload the image first');

export const fashionConfig = z.object({
  garment: z.enum(GARMENTS),
  neckline: z.enum(NECKLINES).optional(),
  sleeves: z.enum(SLEEVES).optional(),
  length: z.enum(LENGTHS).optional(),
  fit: z.enum(FITS).optional(),
  fabric: z.enum(FABRICS),
  color: hexColor,
  pattern: z.enum(PATTERNS).optional(),
  style: z.enum(STYLES),
  occasion: z.enum(OCCASIONS).optional(),
  details: z.array(z.string().trim().max(60)).max(8).optional(),
  prompt: z.string().trim().max(1000).optional(),
});

export const partialFashionConfig = fashionConfig.partial();
