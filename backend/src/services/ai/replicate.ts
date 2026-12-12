import fs from 'fs';
import path from 'path';
import { config } from '../../config';
import { mediaTypeFor } from '../storage';

const API = 'https://api.replicate.com/v1';

interface Prediction {
  id: string;
  status: 'starting' | 'processing' | 'succeeded' | 'failed' | 'canceled';
  output?: unknown;
  error?: string | null;
}

async function call<T>(method: string, urlPath: string, body?: unknown, extraHeaders: Record<string, string> = {}): Promise<T> {
  const res = await fetch(`${API}${urlPath}`, {
    method,
    headers: {
      Authorization: `Bearer ${config.ai.replicateToken}`,
      ...(body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...extraHeaders,
    },
    body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(120_000),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    if (res.status === 401) throw new Error('Image service rejected the API token (check REPLICATE_API_TOKEN).');
    if (res.status === 402) throw new Error('Image service account has no credit left.');
    if (res.status === 429) throw new Error('Image service is busy. Please try again in a minute.');
    throw new Error(`Image service error ${res.status}: ${text.slice(0, 200)}`);
  }
  return (await res.json()) as T;
}

/** Waits for a prediction to finish (Replicate holds the request up to 60s, then we poll). */
async function waitFor(prediction: Prediction, timeoutMs = 5 * 60_000): Promise<Prediction> {
  const deadline = Date.now() + timeoutMs;
  let p = prediction;
  while (p.status === 'starting' || p.status === 'processing') {
    if (Date.now() > deadline) throw new Error('Image generation timed out. Please try again.');
    await new Promise((r) => setTimeout(r, 2000));
    p = await call<Prediction>('GET', `/predictions/${p.id}`);
  }
  if (p.status !== 'succeeded') throw new Error(p.error ? `Image generation failed: ${p.error}` : 'Image generation failed.');
  return p;
}

function firstUrl(output: unknown): string {
  const url = Array.isArray(output) ? output[0] : output;
  if (typeof url !== 'string') throw new Error('Image service returned no image.');
  return url;
}

/** Runs an official model ("owner/name") or a community model (resolved to its latest version). */
async function run(model: string, input: Record<string, unknown>, official: boolean): Promise<string> {
  let p: Prediction;
  if (official) {
    p = await call<Prediction>('POST', `/models/${model}/predictions`, { input }, { Prefer: 'wait=60' });
  } else {
    const info = await call<{ latest_version?: { id: string } }>('GET', `/models/${model}`);
    if (!info.latest_version) throw new Error(`Model ${model} has no published version.`);
    p = await call<Prediction>('POST', '/predictions', { version: info.latest_version.id, input }, { Prefer: 'wait=60' });
  }
  return firstUrl((await waitFor(p)).output);
}

/** Uploads a local image to Replicate's file storage and returns a URL its models can read. */
async function uploadFile(filePath: string): Promise<string> {
  const form = new FormData();
  const blob = new Blob([fs.readFileSync(filePath)], { type: mediaTypeFor(filePath) });
  form.append('content', blob, path.basename(filePath));
  const file = await call<{ urls: { get: string } }>('POST', '/files', form);
  return file.urls.get;
}

/** Text-to-image. Returns a temporary URL (download it; Replicate deletes outputs after about an hour). */
export async function generateImage(prompt: string, aspectRatio = '3:4'): Promise<string> {
  return run(
    config.ai.imageModel,
    { prompt, aspect_ratio: aspectRatio, num_outputs: 1, output_format: 'jpg', output_quality: 90 },
    true
  );
}

/** Garment category IDM-VTON understands. */
export function tryOnCategory(garment?: string): 'upper_body' | 'lower_body' | 'dresses' {
  if (garment === 'trousers') return 'lower_body';
  if (['shirt', 'blouse', 'jacket', 'kurta'].includes(garment || '')) return 'upper_body';
  return 'dresses';
}

/** Virtual try-on: dresses the person in `personPath` with the garment in `garmentPath`. */
export async function virtualTryOn(personPath: string, garmentPath: string, garmentDescription: string, garment?: string) {
  const [humanUrl, garmentUrl] = await Promise.all([uploadFile(personPath), uploadFile(garmentPath)]);
  return run(
    config.ai.tryOnModel,
    {
      human_img: humanUrl,
      garm_img: garmentUrl,
      garment_des: garmentDescription.slice(0, 200),
      category: tryOnCategory(garment),
      crop: true,
      steps: 30,
    },
    false
  );
}
