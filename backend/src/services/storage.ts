import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { config } from '../config';
import { Upload } from '../db/models';

/**
 * Files live on local disk under UPLOADS_DIR and are served at /uploads/<userId>/<random>.<ext>.
 * File names are random 128-bit ids, so URLs cannot be guessed.
 * For multi-server production, point UPLOADS_DIR at shared storage (or swap this module for S3).
 */
export const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
};

export type UploadKind = 'portrait' | 'inspiration' | 'fabric' | 'wardrobe' | 'generated' | 'tryon' | 'other';

fs.mkdirSync(config.uploadsDir, { recursive: true });

export async function saveBuffer(userId: string, buffer: Buffer, ext: string, kind: UploadKind): Promise<string> {
  const dir = path.join(config.uploadsDir, userId);
  await fs.promises.mkdir(dir, { recursive: true });
  const fileName = `${crypto.randomBytes(16).toString('hex')}.${ext}`;
  await fs.promises.writeFile(path.join(dir, fileName), buffer);
  const url = `/uploads/${userId}/${fileName}`;
  await Upload.create({ userId, url, kind });
  return url;
}

/** Downloads a remote image (e.g. a Replicate output, which expires after an hour) into storage. */
export async function saveRemoteImage(userId: string, remoteUrl: string, kind: UploadKind): Promise<string> {
  const res = await fetch(remoteUrl, { signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`Could not download generated image (${res.status})`);
  const type = (res.headers.get('content-type') || 'image/png').split(';')[0];
  const ext = ALLOWED_IMAGE_TYPES[type] || 'png';
  return saveBuffer(userId, Buffer.from(await res.arrayBuffer()), ext, kind);
}

const PUBLIC_DIR = path.resolve(__dirname, '../../public');

/** Maps an app URL (/uploads/... or /assets/...) to a file on disk, refusing anything outside our folders. */
export function resolveLocalFile(url: string): string | null {
  let base: string;
  let rel: string;
  if (url.startsWith('/uploads/')) {
    base = config.uploadsDir;
    rel = url.slice('/uploads/'.length);
  } else if (url.startsWith('/assets/')) {
    base = path.join(PUBLIC_DIR, 'assets');
    rel = url.slice('/assets/'.length);
  } else {
    return null;
  }
  const full = path.resolve(base, decodeURIComponent(rel));
  if (!full.startsWith(base + path.sep) || !fs.existsSync(full)) return null;
  return full;
}

export function mediaTypeFor(file: string): 'image/jpeg' | 'image/png' | 'image/webp' {
  const ext = path.extname(file).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  return 'image/jpeg';
}

/** True if `url` is a file this user uploaded, or a bundled asset. Used to validate image references. */
export async function userCanUseImage(userId: string, url: unknown): Promise<boolean> {
  if (typeof url !== 'string') return false;
  if (url.startsWith('/assets/')) return resolveLocalFile(url) !== null;
  if (url.startsWith('/uploads/')) {
    return Boolean(await Upload.exists({ userId, url })) && resolveLocalFile(url) !== null;
  }
  return false;
}

export async function deleteFile(url: string) {
  if (!url.startsWith('/uploads/')) return;
  const file = resolveLocalFile(url);
  if (file) await fs.promises.rm(file, { force: true });
  await Upload.deleteOne({ url });
}

export async function deleteUserUploads(userId: string, kinds?: UploadKind[]) {
  const filter: Record<string, unknown> = { userId };
  if (kinds) filter.kind = { $in: kinds };
  const uploads = await Upload.find(filter).lean();
  for (const u of uploads) await deleteFile(u.url);
  return uploads.length;
}
