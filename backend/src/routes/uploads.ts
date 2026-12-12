import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { authenticate, asyncHandler, AuthenticatedRequest } from '../middleware/auth';
import { ALLOWED_IMAGE_TYPES, saveBuffer } from '../services/storage';
import { HttpError } from '../middleware/errorHandler';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_TYPES[file.mimetype]) cb(null, true);
    else cb(new HttpError(400, 'Please upload a JPEG, PNG, WebP or HEIC image.'));
  },
});

/** True if the buffer starts with a JPEG/PNG/WebP/HEIC signature (don't trust the declared type alone). */
function looksLikeImage(buf: Buffer): boolean {
  if (buf.length < 12) return false;
  if (buf[0] === 0xff && buf[1] === 0xd8) return true; // JPEG
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return true; // PNG
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return true;
  if (buf.toString('ascii', 4, 8) === 'ftyp') return true; // HEIC/HEIF
  return false;
}

/**
 * POST /api/uploads  (multipart/form-data, field "file", optional field "kind")
 * Returns { url } to reference in design, try-on and wardrobe requests.
 */
router.post(
  '/',
  authenticate,
  upload.single('file'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    if (!req.file) throw new HttpError(400, 'No image was attached.');
    if (!looksLikeImage(req.file.buffer)) throw new HttpError(400, 'That file is not a valid image.');
    const kind = z
      .enum(['portrait', 'inspiration', 'fabric', 'wardrobe', 'other'])
      .catch('other')
      .parse(req.body?.kind);
    const url = await saveBuffer(String(req.user!._id), req.file.buffer, ALLOWED_IMAGE_TYPES[req.file.mimetype], kind);
    res.status(201).json({ success: true, url });
  })
);

export default router;
