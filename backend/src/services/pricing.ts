/**
 * Bespoke price quote (USD) and delivery estimate from a design's configuration.
 * The order is a quote request: the atelier confirms the final price before production.
 */
const GARMENT_BASE: Record<string, number> = {
  gown: 1200,
  lehenga: 1400,
  saree: 900,
  dress: 750,
  jacket: 850,
  kurta: 450,
  shirt: 320,
  blouse: 300,
  trousers: 380,
  custom: 900,
};

const FABRIC_MULTIPLIER: Record<string, number> = {
  silk: 1.35,
  velvet: 1.3,
  organza: 1.25,
  satin: 1.2,
  chiffon: 1.1,
  linen: 1.0,
  denim: 0.95,
  cotton: 0.9,
};

const LENGTH_MULTIPLIER: Record<string, number> = { mini: 0.9, midi: 1.0, maxi: 1.1, floor: 1.15 };

export function quotePrice(cfg: {
  garment?: string;
  fabric?: string;
  length?: string;
  pattern?: string;
  details?: string[];
}): { price: number; deliveryDays: number } {
  const base = GARMENT_BASE[cfg.garment || ''] ?? GARMENT_BASE.custom;
  let price = base * (FABRIC_MULTIPLIER[cfg.fabric || ''] ?? 1) * (LENGTH_MULTIPLIER[cfg.length || ''] ?? 1);
  if (cfg.pattern === 'embroidery') price *= 1.25;
  else if (cfg.pattern && cfg.pattern !== 'plain') price *= 1.08;
  price += Math.min(cfg.details?.length ?? 0, 6) * 40;

  const deliveryDays = Math.round(10 + (base / 1400) * 6 + (cfg.pattern === 'embroidery' ? 5 : 0));
  // Round to a clean figure, e.g. 1,437 -> 1,440
  return { price: Math.round(price / 10) * 10, deliveryDays };
}
