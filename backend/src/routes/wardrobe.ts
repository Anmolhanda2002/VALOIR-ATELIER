import { Router } from 'express';
import { z } from 'zod';
import { WardrobeItem, isValidId } from '../db/models';
import { authenticate, asyncHandler, AuthenticatedRequest } from '../middleware/auth';
import { HttpError } from '../middleware/errorHandler';
import { deleteFile, userCanUseImage } from '../services/storage';
import { WARDROBE_CATEGORIES } from '../services/ai/options';
import { hexColor, imageRef } from './schemas';
import * as ai from '../services/ai';

const router = Router();
router.use(authenticate);
type Req = AuthenticatedRequest;

router.get(
  '/',
  asyncHandler(async (req: Req, res) => {
    const filter: Record<string, unknown> = { userId: req.user!._id };
    const category = String(req.query.category || '').toLowerCase();
    if ((WARDROBE_CATEGORIES as readonly string[]).includes(category)) filter.category = category;
    const items = await WardrobeItem.find(filter).sort({ createdAt: -1 }).limit(500);
    res.json({ success: true, count: items.length, items: items.map((i) => i.toJSON()) });
  })
);

router.post(
  '/upload',
  asyncHandler(async (req: Req, res) => {
    const body = z
      .object({
        name: z.string().trim().min(1, 'Give the garment a name').max(80),
        category: z.enum(WARDROBE_CATEGORIES),
        imageUrl: imageRef,
        color: hexColor.optional(),
        fabric: z.string().trim().max(40).optional(),
        tags: z.array(z.string().trim().max(30)).max(10).optional(),
      })
      .parse(req.body);
    if (!(await userCanUseImage(String(req.user!._id), body.imageUrl))) throw new HttpError(400, 'Please upload the garment photo again.');
    const item = await WardrobeItem.create({ ...body, userId: req.user!._id, tags: body.tags ?? [body.category] });
    res.status(201).json({ success: true, item: item.toJSON() });
  })
);

router.post(
  '/outfit',
  asyncHandler(async (req: Req, res) => {
    const body = z
      .object({ selectedItemId: z.string().optional(), prompt: z.string().trim().max(500).optional() })
      .parse(req.body);
    const items = await WardrobeItem.find({ userId: req.user!._id }).limit(80);
    if (items.length < 2) throw new HttpError(400, 'Add at least two garments to your wardrobe to build outfits.');

    const list = items.map((i) => ({ id: String(i._id), name: i.name, category: i.category, color: i.color ?? undefined, fabric: i.fabric ?? undefined }));
    const anchor = body.selectedItemId && list.some((i) => i.id === body.selectedItemId) ? body.selectedItemId : undefined;
    const result = await ai.outfits({ items: list, anchorItemId: anchor, prompt: body.prompt });

    const byId = new Map(items.map((i) => [String(i._id), i.toJSON()]));
    const outfits = result.outfits.map((o, idx) => {
      const pieces = o.itemIds.map((id) => byId.get(id)).filter(Boolean) as any[];
      return {
        id: `look_${idx + 1}`,
        title: o.title,
        description: o.description,
        occasion: o.occasion,
        imageUrl: pieces[0]?.imageUrl,
        items: pieces,
        garmentPieces: pieces.map((p) => p.name),
      };
    });
    res.json({ success: true, selectedItem: anchor ? byId.get(anchor) : undefined, outfits, isPreview: result.isPreview });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req: Req, res) => {
    const item = isValidId(req.params.id) ? await WardrobeItem.findOne({ _id: req.params.id, userId: req.user!._id }) : null;
    if (!item) throw new HttpError(404, 'Garment not found');
    await deleteFile(item.imageUrl);
    await item.deleteOne();
    res.json({ success: true, message: 'Garment removed from wardrobe' });
  })
);

export default router;
