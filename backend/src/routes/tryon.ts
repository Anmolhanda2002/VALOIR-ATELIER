import { Router } from 'express';
import { z } from 'zod';
import { Design, Job, TryOnResult, isValidId } from '../db/models';
import { authenticate, asyncHandler, AuthenticatedRequest } from '../middleware/auth';
import { HttpError } from '../middleware/errorHandler';
import { enqueueJob, serializeJob } from '../services/jobs';
import { deleteFile, userCanUseImage } from '../services/storage';
import { imageRef, objectId } from './schemas';

const router = Router();
router.use(authenticate);
type Req = AuthenticatedRequest;

router.post(
  '/process',
  asyncHandler(async (req: Req, res) => {
    const body = z.object({ userPhotoUrl: imageRef, designId: objectId }).parse(req.body);
    const userId = String(req.user!._id);
    if (!(await userCanUseImage(userId, body.userPhotoUrl))) throw new HttpError(400, 'Please upload your photo again.');

    const design = await Design.findById(body.designId);
    if (!design || (!design.isPublic && String(design.userId) !== userId)) throw new HttpError(404, 'Design not found');

    const job = await enqueueJob(userId, 'virtual_try_on', {
      userPhotoUrl: body.userPhotoUrl,
      designId: String(design._id),
      designImageUrl: design.imageUrl,
      description: design.title,
      garment: design.configuration?.garment,
    });
    res.status(202).json({ success: true, jobId: String(job._id), status: job.status, stages: job.stages, currentStage: job.currentStage });
  })
);

router.get(
  '/job/:jobId',
  asyncHandler(async (req: Req, res) => {
    const job = isValidId(req.params.jobId)
      ? await Job.findOne({ _id: req.params.jobId, userId: req.user!._id, type: 'virtual_try_on' })
      : null;
    if (!job) throw new HttpError(404, 'Try-on job not found');
    res.json({ success: true, job: serializeJob(job) });
  })
);

router.get(
  '/history',
  asyncHandler(async (req: Req, res) => {
    const history = await TryOnResult.find({ userId: req.user!._id }).sort({ createdAt: -1 }).limit(100);
    res.json({ success: true, history: history.map((h) => h.toJSON()) });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req: Req, res) => {
    const result = isValidId(req.params.id) ? await TryOnResult.findOne({ _id: req.params.id, userId: req.user!._id }) : null;
    if (!result) throw new HttpError(404, 'Result not found');
    if (result.resultImageUrl && !result.isPreview) await deleteFile(result.resultImageUrl);
    await result.deleteOne();
    res.json({ success: true, message: 'Try-on result permanently deleted.' });
  })
);

export default router;
