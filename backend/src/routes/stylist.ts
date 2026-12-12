import { Router } from 'express';
import { z } from 'zod';
import { Design, WardrobeItem } from '../db/models';
import { authenticate, asyncHandler, AuthenticatedRequest } from '../middleware/auth';
import * as ai from '../services/ai';

const router = Router();

router.post(
  '/chat',
  authenticate,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const body = z
      .object({
        message: z.string().trim().min(1, 'Type a message').max(2000),
        occasion: z.string().trim().max(60).optional(),
        history: z
          .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().max(4000) }))
          .max(30)
          .optional(),
      })
      .parse(req.body);

    const user = req.user!;
    const [wardrobe, favorites] = await Promise.all([
      WardrobeItem.find({ userId: user._id }).limit(60).lean(),
      Design.find({ _id: { $in: user.favoriteDesignIds || [] } }).limit(20).lean(),
    ]);

    const reply = await ai.stylist({
      message: body.message,
      history: body.history ?? [],
      context: {
        name: user.name,
        styleProfile: user.styleProfile,
        measurementsCm: user.measurements,
        occasion: body.occasion,
        wardrobe: wardrobe.map((w) => ({ name: w.name, category: w.category, color: w.color, fabric: w.fabric })),
        favouriteDesigns: favorites.map((d) => ({ title: d.title, garment: d.configuration?.garment, fabric: d.configuration?.fabric, color: d.configuration?.color })),
      },
    });

    res.json({
      success: true,
      reply: reply.reply,
      suggestedActions: reply.suggestedActions,
      outfitRecommendations: reply.recommendations,
      isPreview: reply.isPreview,
    });
  })
);

export default router;
