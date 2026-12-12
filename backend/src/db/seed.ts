import bcrypt from 'bcryptjs';
import { config } from '../config';
import { Design, User } from './models';
import { quotePrice } from '../services/pricing';

/**
 * Curated lookbook shown in Explore. These are editorial photographs shipped with the app
 * (backend/public/assets), owned by the atelier rather than any user.
 */
const LOOKBOOK = [
  {
    title: 'Sculptural Obsidian Gala Gown',
    description:
      'Architectural evening gown in midnight raw silk with cascading asymmetric cape folds and a pleated waist contour.',
    imageUrl: '/assets/hero.jpg',
    aspectRatio: '9:16',
    configuration: {
      garment: 'gown', neckline: 'boat', sleeves: 'sleeveless', length: 'floor', fit: 'fitted',
      fabric: 'silk', color: '#0A0A0B', pattern: 'plain', style: 'luxury', occasion: 'wedding',
      details: ['asymmetric pleating', 'corseted bodice'],
    },
    tags: ['Gala', 'Couture', 'Silk', 'Evening'],
  },
  {
    title: 'Minimalist Ivory Silk Column Gown',
    description: 'Heavy silk crepe column gown with an integrated draped cape shoulder and sculpted bias drape.',
    imageUrl: '/assets/concept1.jpg',
    aspectRatio: '3:4',
    configuration: {
      garment: 'gown', neckline: 'high_neck', sleeves: 'sleeveless', length: 'floor', fit: 'regular',
      fabric: 'silk', color: '#F9F6F0', pattern: 'plain', style: 'minimal', occasion: 'wedding',
      details: ['cape shoulder', 'bias cut', 'train'],
    },
    tags: ['Minimalist', 'Bridal', 'Silk'],
  },
  {
    title: 'Midnight Tuxedo Blazer Dress',
    description: 'Double-breasted tailoring in midnight navy with duchess satin peak lapels and structured shoulders.',
    imageUrl: '/assets/concept2.jpg',
    aspectRatio: '3:4',
    configuration: {
      garment: 'jacket', neckline: 'v_neck', sleeves: 'full', length: 'mini', fit: 'fitted',
      fabric: 'satin', color: '#0F172A', pattern: 'plain', style: 'modern', occasion: 'party',
      details: ['satin lapels', 'double breasted'],
    },
    tags: ['Tailored', 'Satin', 'Cocktail'],
  },
  {
    title: 'Liquid Champagne Pleated Gown',
    description: 'Micro-pleated metallic silk gown with a one-shoulder neckline and fluid side slit.',
    imageUrl: '/assets/concept3.jpg',
    aspectRatio: '3:4',
    configuration: {
      garment: 'dress', neckline: 'sweetheart', sleeves: 'short', length: 'maxi', fit: 'regular',
      fabric: 'satin', color: '#E6CA65', pattern: 'geometric', style: 'luxury', occasion: 'party',
      details: ['micro pleating', 'high slit'],
    },
    tags: ['Pleated', 'Gold', 'Party'],
  },
  {
    title: 'Imperial Crimson Velvet Gown',
    description: 'Deep crimson velvet evening gown with structured shoulders, plunging neckline and side slit.',
    imageUrl: '/assets/concept4.jpg',
    aspectRatio: '3:4',
    configuration: {
      garment: 'gown', neckline: 'v_neck', sleeves: 'full', length: 'floor', fit: 'bodycon',
      fabric: 'velvet', color: '#7F1D1D', pattern: 'plain', style: 'luxury', occasion: 'wedding',
      details: ['structured shoulders', 'side slit'],
    },
    tags: ['Velvet', 'Crimson', 'Gala'],
  },
  {
    title: 'Emerald Silk Wrap Gown',
    description: 'Emerald mulberry silk wrap gown with a surplice neckline and matching sash.',
    imageUrl: '/assets/tryon_after.jpg',
    aspectRatio: '9:16',
    configuration: {
      garment: 'gown', neckline: 'v_neck', sleeves: 'sleeveless', length: 'floor', fit: 'fitted',
      fabric: 'silk', color: '#064E3B', pattern: 'plain', style: 'elegant', occasion: 'party',
      details: ['wrap bodice', 'silk sash'],
    },
    tags: ['Emerald', 'Silk', 'Evening'],
  },
];

export async function seedDatabase() {
  if ((await Design.countDocuments({ isPublic: true })) === 0) {
    await Design.insertMany(
      LOOKBOOK.map((d) => {
        const { price, deliveryDays } = quotePrice(d.configuration);
        return { ...d, status: 'saved', isPublic: true, pricingEstimate: price, estimatedDeliveryDays: deliveryDays };
      })
    );
    if (!config.isTest) console.log(`[seed] Added ${LOOKBOOK.length} lookbook designs`);
  }

  if (config.adminEmail && config.adminPassword) {
    const existing = await User.findOne({ email: config.adminEmail });
    if (!existing) {
      await User.create({
        email: config.adminEmail,
        name: 'Atelier Admin',
        passwordHash: await bcrypt.hash(config.adminPassword, 12),
        role: 'admin',
        credits: 1000,
        tier: 'pro',
      });
      if (!config.isTest) console.log(`[seed] Created admin account ${config.adminEmail}`);
    } else if (existing.role !== 'admin') {
      existing.role = 'admin';
      await existing.save();
      if (!config.isTest) console.log(`[seed] Promoted ${config.adminEmail} to admin`);
    }
  } else if (!config.isTest) {
    console.log('[seed] No ADMIN_EMAIL / ADMIN_PASSWORD set: the admin dashboard has no account yet.');
  }
}
