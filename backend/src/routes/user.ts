import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { Design, Job, Order, TryOnResult, User, WardrobeItem } from '../db/models';
import { authenticate, asyncHandler, signToken, AuthenticatedRequest } from '../middleware/auth';
import { HttpError } from '../middleware/errorHandler';
import { deleteUserUploads } from '../services/storage';
import { FABRICS, GARMENTS, OCCASIONS, STYLES } from '../services/ai/options';
import { hexColor } from './schemas';
import { aiStatus } from '../services/ai';
import { JOB_COST } from '../services/jobs';

const router = Router();
router.use(authenticate);
type Req = AuthenticatedRequest;

router.get('/profile', (req: Req, res) => {
  res.json({ success: true, user: req.user!.toJSON() });
});

router.patch(
  '/profile',
  asyncHandler(async (req: Req, res) => {
    const body = z.object({ name: z.string().trim().min(2).max(80) }).parse(req.body);
    req.user!.name = body.name;
    await req.user!.save();
    res.json({ success: true, user: req.user!.toJSON() });
  })
);

router.put(
  '/style-profile',
  asyncHandler(async (req: Req, res) => {
    const body = z
      .object({
        preferredStyles: z.array(z.enum(STYLES)).max(STYLES.length),
        preferredColors: z.array(hexColor).max(12),
        preferredGarments: z.array(z.enum(GARMENTS)).max(GARMENTS.length),
        preferredFabrics: z.array(z.enum(FABRICS)).max(FABRICS.length),
        preferredOccasions: z.array(z.enum(OCCASIONS)).max(OCCASIONS.length),
      })
      .partial()
      .parse(req.body);
    const user = req.user!;
    const current = user.toObject().styleProfile ?? {};
    user.set('styleProfile', { ...current, ...body });
    await user.save();
    res.json({ success: true, styleProfile: user.toJSON().styleProfile });
  })
);

const cm = (min: number, max: number) => z.coerce.number().min(min, `must be at least ${min} cm`).max(max, `must be at most ${max} cm`);

router.put(
  '/measurements',
  asyncHandler(async (req: Req, res) => {
    const body = z
      .object({
        height: cm(50, 250),
        bust: cm(30, 200),
        waist: cm(30, 200),
        hip: cm(30, 200),
        shoulder: cm(20, 80),
        sleeve: cm(20, 100),
        inseam: cm(30, 130),
        isAiEstimated: z.boolean(),
      })
      .partial()
      .parse(req.body);
    const user = req.user!;
    const current = user.toObject().measurements ?? {};
    user.set('measurements', { ...current, ...body, isAiEstimated: body.isAiEstimated ?? false });
    await user.save();
    res.json({ success: true, measurements: user.toJSON().measurements });
  })
);

router.get('/credits', (req: Req, res) => {
  res.json({ success: true, credits: req.user!.credits, tier: req.user!.tier, costs: JOB_COST });
});

/** Which AI features are live on this server, so the app can label previews honestly. */
router.get('/ai-status', (_req, res) => {
  res.json({ success: true, ...aiStatus() });
});

router.post(
  '/change-password',
  asyncHandler(async (req: Req, res) => {
    const body = z
      .object({
        currentPassword: z.string().min(1),
        newPassword: z.string().min(8, 'Password must be at least 8 characters').max(128).regex(/[A-Za-z]/).regex(/[0-9]/, 'Password must contain a number'),
      })
      .parse(req.body);
    const user = req.user!;
    if (!(await bcrypt.compare(body.currentPassword, user.passwordHash))) throw new HttpError(400, 'Your current password is incorrect.');
    user.passwordHash = await bcrypt.hash(body.newPassword, 12);
    user.tokenVersion = (user.tokenVersion ?? 0) + 1;
    await user.save();
    res.json({ success: true, token: signToken(user) });
  })
);

/** Deletes uploaded photos, try-on results and AI job history. Designs, wardrobe and orders are kept. */
router.delete(
  '/privacy/clear-data',
  asyncHandler(async (req: Req, res) => {
    const userId = req.user!._id;
    const files = await deleteUserUploads(String(userId), ['portrait', 'inspiration', 'fabric', 'tryon']);
    const [tryons, jobs] = await Promise.all([
      TryOnResult.deleteMany({ userId }),
      Job.deleteMany({ userId, status: { $in: ['completed', 'failed'] } }),
    ]);
    res.json({
      success: true,
      message: 'Your uploaded photos and try-on history have been permanently deleted.',
      deleted: { files, tryOnResults: tryons.deletedCount, jobs: jobs.deletedCount },
    });
  })
);

/** Permanently deletes the account and all of its data. Requires the password. */
router.delete(
  '/account',
  asyncHandler(async (req: Req, res) => {
    const { password } = z.object({ password: z.string().min(1, 'Enter your password to confirm') }).parse(req.body);
    const user = req.user!;
    if (!(await bcrypt.compare(password, user.passwordHash))) throw new HttpError(400, 'Incorrect password.');
    const active = await Order.exists({ userId: user._id, status: { $in: ['production', 'quality_check', 'shipped'] } });
    if (active) throw new HttpError(409, 'You have an order in production. Please contact the atelier to close your account.');

    const userId = user._id;
    await deleteUserUploads(String(userId));
    await Promise.all([
      Design.deleteMany({ userId }),
      WardrobeItem.deleteMany({ userId }),
      TryOnResult.deleteMany({ userId }),
      Job.deleteMany({ userId }),
      Order.deleteMany({ userId }),
    ]);
    await User.deleteOne({ _id: userId });
    res.json({ success: true, message: 'Your account and all associated data have been deleted.' });
  })
);

export default router;
