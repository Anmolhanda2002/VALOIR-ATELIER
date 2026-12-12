/** Allowed values for every customization option. Shared by validation, prompts and AI schemas. */
export const GARMENTS = ['dress', 'gown', 'saree', 'lehenga', 'blouse', 'shirt', 'jacket', 'trousers', 'kurta', 'custom'] as const;
export const OCCASIONS = ['wedding', 'party', 'casual', 'office', 'vacation', 'festival'] as const;
export const STYLES = ['minimal', 'elegant', 'traditional', 'luxury', 'modern', 'streetwear'] as const;
export const NECKLINES = ['round', 'v_neck', 'square', 'sweetheart', 'boat', 'high_neck'] as const;
export const SLEEVES = ['sleeveless', 'short', 'half', 'three_quarter', 'full', 'puff', 'bell'] as const;
export const LENGTHS = ['mini', 'midi', 'maxi', 'floor'] as const;
export const FITS = ['relaxed', 'regular', 'fitted', 'bodycon'] as const;
export const FABRICS = ['cotton', 'silk', 'satin', 'linen', 'velvet', 'chiffon', 'organza', 'denim'] as const;
export const PATTERNS = ['plain', 'floral', 'geometric', 'embroidery', 'print', 'custom'] as const;
export const WARDROBE_CATEGORIES = ['tops', 'bottoms', 'dresses', 'outerwear', 'shoes', 'accessories'] as const;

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

const label = (v?: string) => (v ? v.replace(/_/g, ' ') : '');

/** Turns a configuration into a text-to-image prompt for an editorial fashion render. */
export function imagePromptFor(cfg: FashionConfig, extra?: string): string {
  const parts = [
    `${label(cfg.style)} ${label(cfg.garment)}`,
    cfg.fabric && `made of ${cfg.fabric}`,
    cfg.color && `in colour ${cfg.color}`,
    cfg.neckline && `${label(cfg.neckline)} neckline`,
    cfg.sleeves && `${label(cfg.sleeves)} sleeves`,
    cfg.length && `${label(cfg.length)} length`,
    cfg.fit && `${label(cfg.fit)} fit`,
    cfg.pattern && cfg.pattern !== 'plain' && `${label(cfg.pattern)} pattern`,
    cfg.details?.length && `details: ${cfg.details.join(', ')}`,
    cfg.occasion && `for a ${cfg.occasion}`,
  ].filter(Boolean);
  return [
    extra,
    `High-end fashion editorial photograph of a model wearing an original ${parts.join(', ')}.`,
    'Full-length shot, studio lighting, neutral backdrop, sharp fabric detail, haute couture, photorealistic.',
  ]
    .filter(Boolean)
    .join(' ');
}
