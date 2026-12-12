import { Design, Job, JobDoc, TryOnResult, User } from '../db/models';
import { config } from '../config';
import * as ai from './ai';
import { FashionConfig } from './ai/options';
import { quotePrice } from './pricing';
import { resolveLocalFile } from './storage';

export type JobType = 'text_to_design' | 'image_to_design' | 'fabric_to_design' | 'customize' | 'virtual_try_on';

export const JOB_COST: Record<JobType, number> = {
  text_to_design: 2,
  image_to_design: 2,
  fabric_to_design: 2,
  customize: 1,
  virtual_try_on: 3,
};

const STAGES: Record<JobType, string[]> = {
  text_to_design: ['Understanding your idea', 'Designing concepts', 'Rendering fashion looks', 'Finishing'],
  image_to_design: ['Analysing inspiration', 'Designing concepts', 'Rendering fashion looks', 'Finishing'],
  fabric_to_design: ['Analysing fabric', 'Designing concepts', 'Rendering fashion looks', 'Finishing'],
  customize: ['Applying your changes', 'Rendering fashion look', 'Finishing'],
  virtual_try_on: ['Preparing your photo', 'Preparing garment', 'Generating virtual try-on', 'Finishing'],
};

export class InsufficientCreditsError extends Error {
  status = 402;
}

const MAX_CONCURRENT = 2;
const pending: string[] = [];
let running = 0;

/** Charges credits atomically and queues the job. */
export async function enqueueJob(userId: string, type: JobType, inputPayload: Record<string, unknown>): Promise<JobDoc> {
  const cost = JOB_COST[type];
  const charged = await User.findOneAndUpdate({ _id: userId, credits: { $gte: cost } }, { $inc: { credits: -cost } });
  if (!charged) {
    throw new InsufficientCreditsError(`This needs ${cost} credits and your balance is too low.`);
  }
  const job = await Job.create({
    userId,
    type,
    stages: STAGES[type],
    currentStage: STAGES[type][0],
    progressPercent: 0,
    creditsCharged: cost,
    inputPayload,
  });
  pending.push(String(job._id));
  setImmediate(pump);
  return job;
}

function pump() {
  while (running < MAX_CONCURRENT && pending.length) {
    const id = pending.shift()!;
    running++;
    runJob(id)
      .catch((err) => console.error(`[jobs] ${id} crashed:`, err))
      .finally(() => {
        running--;
        pump();
      });
  }
}

async function stage(job: JobDoc, index: number) {
  job.currentStage = job.stages[index];
  job.progressPercent = Math.round((index / job.stages.length) * 100);
  await job.save();
}

async function runJob(id: string) {
  const job = await Job.findById(id);
  if (!job || job.status !== 'queued') return;
  job.status = 'processing';
  job.startedAt = new Date();
  await stage(job, 0);

  try {
    const p = job.inputPayload as Record<string, any>;
    const userId = String(job.userId);
    let result: Record<string, unknown>;

    switch (job.type as JobType) {
      case 'text_to_design': {
        const concepts = await ai.createConcepts({ count: p.count, prompt: p.prompt, config: p.config });
        await stage(job, 1);
        result = { designs: await renderAndSave(job, userId, concepts, p.prompt) };
        break;
      }
      case 'image_to_design': {
        const file = mustResolve(p.imageUrl);
        const analysis = await ai.analyzeInspiration(file);
        await stage(job, 1);
        const concepts = await ai.createConcepts({
          count: p.count,
          config: { garment: analysis.garment, fabric: analysis.fabric, color: analysis.color, style: analysis.style, occasion: analysis.occasion },
          inspiration: `${analysis.summary} Silhouette: ${analysis.silhouette}. Colour: ${analysis.colorName}. Create original designs inspired by these attributes, not a copy.`,
        });
        result = { analysis, designs: await renderAndSave(job, userId, concepts) };
        break;
      }
      case 'fabric_to_design': {
        const file = mustResolve(p.fabricImageUrl);
        const fabricAnalysis = await ai.analyzeFabric(file);
        await stage(job, 1);
        const concepts = await ai.createConcepts({
          count: p.count,
          config: {
            garment: p.garment || fabricAnalysis.recommendedGarments[0],
            fabric: fabricAnalysis.fabric,
            color: fabricAnalysis.color,
            pattern: fabricAnalysis.pattern,
          },
          inspiration: `Fabric: ${fabricAnalysis.texture}. ${fabricAnalysis.appearance}`,
        });
        result = { fabricAnalysis, designs: await renderAndSave(job, userId, concepts) };
        break;
      }
      case 'customize': {
        const [concept] = await ai.createConcepts({ count: 1, config: p.config, prompt: p.config?.prompt });
        // The client's explicit choices win over anything the model varied.
        concept.config = { ...concept.config, ...p.config };
        await stage(job, 1);
        const [design] = await renderAndSave(job, userId, [concept], p.config?.prompt, {
          status: 'saved',
          version: (p.version || 1) + 1,
          parentDesignId: p.baseDesignId,
        });
        result = { design };
        break;
      }
      case 'virtual_try_on': {
        const person = mustResolve(p.userPhotoUrl);
        await stage(job, 1);
        const garment = mustResolve(p.designImageUrl);
        await stage(job, 2);
        const out = await ai.tryOn({
          userId,
          personPath: person,
          garmentPath: garment,
          garmentImageUrl: p.designImageUrl,
          description: p.description || 'couture garment',
          garment: p.garment,
        });
        const tryon = await TryOnResult.create({
          userId,
          userPhotoUrl: p.userPhotoUrl,
          designId: p.designId,
          designImageUrl: p.designImageUrl,
          resultImageUrl: out.resultImageUrl,
          isPreview: out.isPreview,
          disclaimer: out.isPreview ? ai.PREVIEW_NOTICE : ai.TRYON_DISCLAIMER,
        });
        job.isPreview = out.isPreview;
        result = { tryon: tryon.toJSON() };
        break;
      }
      default:
        throw new Error(`Unknown job type ${job.type}`);
    }

    job.status = 'completed';
    job.currentStage = job.stages[job.stages.length - 1];
    job.progressPercent = 100;
    job.result = result;
    job.completedAt = new Date();
    await job.save();
  } catch (err: any) {
    await failJob(job, err?.message || 'Generation failed. Please try again.');
    if (!config.isTest) console.error(`[jobs] ${id} (${job.type}) failed:`, err?.message || err);
  }
}

function mustResolve(url: string): string {
  const file = resolveLocalFile(url);
  if (!file) throw new Error('The uploaded image could not be found. Please upload it again.');
  return file;
}

async function renderAndSave(
  job: JobDoc,
  userId: string,
  concepts: Awaited<ReturnType<typeof ai.createConcepts>>,
  prompt?: string,
  overrides: Record<string, unknown> = {}
) {
  await stage(job, job.stages.length - 2);
  // Render in parallel; keep whichever succeed (at least one is required).
  const rendered = await Promise.allSettled(concepts.map((c, i) => ai.renderConcept(userId, c, i)));
  const designs = [];
  let firstError: unknown;
  for (let i = 0; i < concepts.length; i++) {
    const r = rendered[i];
    if (r.status === 'rejected') {
      firstError ??= r.reason;
      continue;
    }
    const c = concepts[i];
    const cfg: FashionConfig = { ...c.config, prompt };
    const { price, deliveryDays } = quotePrice(cfg);
    const design = await Design.create({
      userId,
      title: c.title,
      description: c.description,
      imageUrl: r.value.imageUrl,
      configuration: cfg,
      status: 'draft',
      isPreview: r.value.isPreview,
      tags: [cfg.style, cfg.fabric, cfg.garment].filter(Boolean),
      pricingEstimate: price,
      estimatedDeliveryDays: deliveryDays,
      ...overrides,
    });
    if (r.value.isPreview) job.isPreview = true;
    designs.push(design.toJSON());
  }
  if (!designs.length) throw firstError instanceof Error ? firstError : new Error('Rendering failed. Please try again.');
  await stage(job, job.stages.length - 1);
  return designs;
}

async function failJob(job: JobDoc, message: string) {
  job.status = 'failed';
  job.error = message;
  job.completedAt = new Date();
  await job.save();
  if (job.creditsCharged) {
    await User.updateOne({ _id: job.userId }, { $inc: { credits: job.creditsCharged } });
  }
}

/** On start-up: jobs interrupted by a restart are failed and refunded. */
export async function recoverInterruptedJobs() {
  const stale = await Job.find({ status: { $in: ['queued', 'processing'] } });
  for (const job of stale) await failJob(job, 'Interrupted by a server restart. Your credits were refunded; please try again.');
  if (stale.length && !config.isTest) console.log(`[jobs] Refunded ${stale.length} interrupted job(s)`);
}

export function serializeJob(job: JobDoc) {
  return {
    id: String(job._id),
    type: job.type,
    status: job.status,
    currentStage: job.currentStage,
    stages: job.stages,
    progressPercent: job.progressPercent,
    isPreview: job.isPreview,
    result: job.result,
    error: job.error,
    createdAt: (job as any).createdAt,
    completedAt: job.completedAt,
  };
}
