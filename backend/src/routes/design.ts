import { Router } from 'express';
import { z } from 'zod';
import { Design, Job, Order, User, isValidId } from '../db/models';
import { authenticate, asyncHandler, AuthenticatedRequest } from '../middleware/auth';
import { HttpError } from '../middleware/errorHandler';
import { enqueueJob, serializeJob } from '../services/jobs';
import { deleteFile, userCanUseImage } from '../services/storage';
import { fashionConfig, imageRef, objectId, partialFashionConfig } from './schemas';
import { GARMENTS } from '../services/ai/options';

const router = Router();
router.use(authenticate);

type Req = AuthenticatedRequest;
const uid = (req: Req) => String(req.user!._id);

/** Adds the per-user `isFavorite` flag to designs. */
function withFavorites(req: Req, designs: any[]) {
  const favs = new Set((req.user!.favoriteDesignIds || []).map(String));
  return designs.map((d) => {
    const json = typeof d.toJSON === 'function' ? d.toJSON() : d;
    return { ...json, isFavorite: favs.has(String(json.id ?? json._id)) };
  });
}

async function findVisibleDesign(req: Req, id: string) {
  if (!isValidId(id)) throw new HttpError(404, 'Design not found');
  const design = await Design.findById(id);
  if (!design || (!design.isPublic && String(design.userId) !== uid(req))) throw new HttpError(404, 'Design not found');
  return design;
}

function jobResponse(job: any) {
  return { success: true, jobId: String(job._id), status: job.status, currentStage: job.currentStage, stages: job.stages };
}

// ---------------------------------------------------------------- generation jobs
router.post(
  '/generate',
  asyncHandler(async (req: Req, res) => {
    const body = partialFashionConfig.extend({ prompt: z.string().trim().max(1000).optional() }).parse(req.body);
    if (!body.prompt && !body.garment) throw new HttpError(400, 'Describe your idea or choose a garment.');
    const { prompt, ...cfg } = body;
    const job = await enqueueJob(uid(req), 'text_to_design', { prompt, config: cfg, count: 4 });
    res.status(202).json(jobResponse(job));
  })
);

router.post(
  '/image-to-design',
  asyncHandler(async (req: Req, res) => {
    const { imageUrl } = z.object({ imageUrl: imageRef }).parse(req.body);
    if (!(await userCanUseImage(uid(req), imageUrl))) throw new HttpError(400, 'Please upload your inspiration photo again.');
    const job = await enqueueJob(uid(req), 'image_to_design', { imageUrl, count: 4 });
    res.status(202).json(jobResponse(job));
  })
);

router.post(
  '/fabric-to-design',
  asyncHandler(async (req: Req, res) => {
    const body = z.object({ fabricImageUrl: imageRef, garment: z.enum(GARMENTS).optional() }).parse(req.body);
    if (!(await userCanUseImage(uid(req), body.fabricImageUrl))) throw new HttpError(400, 'Please upload your fabric photo again.');
    const job = await enqueueJob(uid(req), 'fabric_to_design', { ...body, count: 4 });
    res.status(202).json(jobResponse(job));
  })
);

router.post(
  '/customize',
  asyncHandler(async (req: Req, res) => {
    const body = z
      .object({ baseDesignId: objectId.optional(), config: fashionConfig, version: z.number().int().min(1).max(999).optional() })
      .parse(req.body);
    let version = body.version ?? 1;
    if (body.baseDesignId) version = (await findVisibleDesign(req, body.baseDesignId)).version ?? version;
    const job = await enqueueJob(uid(req), 'customize', { baseDesignId: body.baseDesignId, config: body.config, version });
    res.status(202).json(jobResponse(job));
  })
);

router.get(
  '/job/:jobId',
  asyncHandler(async (req: Req, res) => {
    const job = isValidId(req.params.jobId) ? await Job.findOne({ _id: req.params.jobId, userId: req.user!._id }) : null;
    if (!job) throw new HttpError(404, 'Job not found');
    const out = serializeJob(job);
    // Refresh favourite flags for designs in the result.
    const result = out.result as any;
    if (result?.designs) result.designs = withFavorites(req, result.designs);
    res.json({ success: true, job: out });
  })
);

// ---------------------------------------------------------------- browsing
const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get(
  '/feed',
  asyncHandler(async (req: Req, res) => {
    const category = String(req.query.category || 'all').toLowerCase().slice(0, 40);
    const search = String(req.query.search || '').trim().slice(0, 80);
    const filter: Record<string, any> = { isPublic: true };
    if (category !== 'all') {
      const rx = new RegExp(`^${escapeRegex(category)}$`, 'i');
      filter.$or = [
        { 'configuration.garment': rx },
        { 'configuration.style': rx },
        { 'configuration.occasion': rx },
        { tags: rx },
      ];
    }
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$and = [
        { $or: [{ title: rx }, { description: rx }, { tags: rx }, { 'configuration.fabric': rx }, { 'configuration.garment': rx }] },
      ];
    }
    const designs = await Design.find(filter).sort({ createdAt: -1 }).limit(100);
    res.json({ success: true, count: designs.length, designs: withFavorites(req, designs) });
  })
);

router.get(
  '/user/designs',
  asyncHandler(async (req: Req, res) => {
    const tab = String(req.query.tab || 'all').toLowerCase();
    const filter: Record<string, any> = { userId: req.user!._id };
    if (tab === 'saved') filter.status = 'saved';
    else if (tab === 'drafts') filter.status = 'draft';
    else if (tab === 'ordered') filter.status = 'ordered';
    else if (tab === 'favorites') {
      delete filter.userId;
      filter._id = { $in: req.user!.favoriteDesignIds || [] };
    }
    const designs = await Design.find(filter).sort({ createdAt: -1 }).limit(200);
    res.json({ success: true, designs: withFavorites(req, designs) });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req: Req, res) => {
    const design = await findVisibleDesign(req, req.params.id);
    res.json({ success: true, design: withFavorites(req, [design])[0] });
  })
);

router.post(
  '/:id/favorite',
  asyncHandler(async (req: Req, res) => {
    const design = await findVisibleDesign(req, req.params.id);
    const isFav = (req.user!.favoriteDesignIds || []).some((f) => String(f) === String(design._id));
    await User.updateOne(
      { _id: req.user!._id },
      isFav ? { $pull: { favoriteDesignIds: design._id } } : { $addToSet: { favoriteDesignIds: design._id } }
    );
    res.json({ success: true, isFavorite: !isFav });
  })
);

/** Keeps a generated draft in the client's collection. */
router.post(
  '/:id/save',
  asyncHandler(async (req: Req, res) => {
    const design = await Design.findOne({ _id: isValidId(req.params.id) ? req.params.id : null, userId: req.user!._id });
    if (!design) throw new HttpError(404, 'Design not found');
    if (design.status === 'draft') {
      design.status = 'saved';
      await design.save();
    }
    res.json({ success: true, design: withFavorites(req, [design])[0] });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req: Req, res) => {
    const design = await Design.findOne({ _id: isValidId(req.params.id) ? req.params.id : null, userId: req.user!._id });
    if (!design) throw new HttpError(404, 'Design not found');
    if (await Order.exists({ designId: design._id })) throw new HttpError(409, 'This design has an order and cannot be deleted.');
    await deleteFile(design.imageUrl);
    await design.deleteOne();
    res.json({ success: true });
  })
);

export default router;
