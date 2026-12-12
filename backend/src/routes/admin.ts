import { Router } from 'express';
import { z } from 'zod';
import { Design, Job, ORDER_STATUSES, Order, TryOnResult, User, isValidId } from '../db/models';
import { authenticate, asyncHandler, requireAdmin, AuthenticatedRequest } from '../middleware/auth';
import { HttpError } from '../middleware/errorHandler';
import { aiStatus } from '../services/ai';
import { sendEmail } from '../services/email';

const router = Router();
router.use(authenticate, requireAdmin);
type Req = AuthenticatedRequest;

const limitOf = (req: Req) => Math.min(Math.max(parseInt(String(req.query.limit || '100'), 10) || 100, 1), 500);

router.get(
  '/metrics',
  asyncHandler(async (_req, res) => {
    const dayAgo = new Date(Date.now() - 86400000);
    const [totalUsers, totalDesigns, totalTryOns, totalOrders, revenue, activeJobs, failed24h, latency] = await Promise.all([
      User.countDocuments(),
      Design.countDocuments({ isPublic: false }),
      TryOnResult.countDocuments(),
      Order.countDocuments({ status: { $ne: 'cancelled' } }),
      Order.aggregate([{ $match: { status: { $ne: 'cancelled' } } }, { $group: { _id: null, total: { $sum: '$price' } } }]),
      Job.countDocuments({ status: { $in: ['queued', 'processing'] } }),
      Job.countDocuments({ status: 'failed', createdAt: { $gte: dayAgo } }),
      Job.aggregate([
        { $match: { status: 'completed', startedAt: { $exists: true }, completedAt: { $gte: dayAgo } } },
        { $group: { _id: null, avg: { $avg: { $subtract: ['$completedAt', '$startedAt'] } } } },
      ]),
    ]);
    res.json({
      success: true,
      metrics: {
        totalUsers,
        totalDesigns,
        totalTryOnGenerations: totalTryOns,
        totalOrders,
        quotedOrderValueUSD: revenue[0]?.total ?? 0,
        activeJobsQueue: activeJobs,
        failedJobs24h: failed24h,
        averageJobSeconds24h: latency[0]?.avg ? Math.round(latency[0].avg / 100) / 10 : null,
      },
      ai: aiStatus(),
    });
  })
);

router.get('/ai-status', (_req, res) => res.json({ success: true, ...aiStatus() }));

router.get(
  '/jobs',
  asyncHandler(async (req: Req, res) => {
    const jobs = await Job.find().sort({ createdAt: -1 }).limit(limitOf(req)).select('-inputPayload -result').populate('userId', 'email name').lean();
    res.json({ success: true, count: jobs.length, jobs: jobs.map((j: any) => ({ ...j, id: String(j._id), user: j.userId })) });
  })
);

router.get(
  '/designs',
  asyncHandler(async (req: Req, res) => {
    const designs = await Design.find().sort({ createdAt: -1 }).limit(limitOf(req));
    res.json({ success: true, count: designs.length, designs: designs.map((d) => d.toJSON()) });
  })
);

router.get(
  '/orders',
  asyncHandler(async (req: Req, res) => {
    const orders = await Order.find().sort({ createdAt: -1 }).limit(limitOf(req)).populate('userId', 'email name');
    res.json({ success: true, count: orders.length, orders: orders.map((o) => o.toJSON()) });
  })
);

router.patch(
  '/orders/:id',
  asyncHandler(async (req: Req, res) => {
    const body = z
      .object({
        status: z.enum(ORDER_STATUSES).optional(),
        note: z.string().trim().max(500).optional(),
        trackingNumber: z.string().trim().max(80).optional(),
        paymentStatus: z.enum(['unpaid', 'paid', 'refunded']).optional(),
        price: z.number().positive().max(1_000_000).optional(),
        notifyClient: z.boolean().optional(),
      })
      .parse(req.body);
    const order = isValidId(req.params.id) ? await Order.findById(req.params.id).populate('userId', 'email name') : null;
    if (!order) throw new HttpError(404, 'Order not found');

    if (body.trackingNumber !== undefined) order.trackingNumber = body.trackingNumber;
    if (body.paymentStatus) order.paymentStatus = body.paymentStatus;
    if (body.price) order.price = body.price;
    if (body.status && body.status !== order.status) {
      order.status = body.status;
      order.statusHistory.push({ status: body.status, timestamp: new Date(), note: body.note || `Status updated to ${body.status.replace(/_/g, ' ')}.` });
    }
    await order.save();

    const client = order.userId as any;
    if (body.notifyClient && body.status && client?.email) {
      sendEmail(
        client.email,
        `Update on commission ${order.orderNumber}`,
        `Hello ${client.name},\n\nYour commission ${order.orderNumber} is now: ${body.status.replace(/_/g, ' ')}.` +
          (body.note ? `\n\n${body.note}` : '') +
          (order.trackingNumber ? `\n\nTracking number: ${order.trackingNumber}` : '')
      ).catch((err) => console.error('[admin] notify email failed:', err?.message || err));
    }
    res.json({ success: true, order: order.toJSON() });
  })
);

router.get(
  '/users',
  asyncHandler(async (req: Req, res) => {
    const users = await User.find().sort({ createdAt: -1 }).limit(limitOf(req));
    res.json({
      success: true,
      count: users.length,
      users: users.map((u) => {
        const j = u.toJSON() as any;
        return { id: j.id, name: j.name, email: j.email, role: j.role, tier: j.tier, credits: j.credits, createdAt: j.createdAt };
      }),
    });
  })
);

/** Grants (or removes, with a negative amount) credits, e.g. after a client pays the atelier. */
router.post(
  '/users/:id/credits',
  asyncHandler(async (req: Req, res) => {
    const { amount } = z.object({ amount: z.number().int().min(-10000).max(10000).refine((n) => n !== 0, 'Amount cannot be 0') }).parse(req.body);
    const user = isValidId(req.params.id) ? await User.findById(req.params.id) : null;
    if (!user) throw new HttpError(404, 'User not found');
    user.credits = Math.max(0, user.credits + amount);
    await user.save();
    res.json({ success: true, credits: user.credits });
  })
);

router.patch(
  '/users/:id',
  asyncHandler(async (req: Req, res) => {
    const body = z.object({ tier: z.enum(['free', 'pro']).optional(), role: z.enum(['user', 'admin']).optional() }).parse(req.body);
    const user = isValidId(req.params.id) ? await User.findById(req.params.id) : null;
    if (!user) throw new HttpError(404, 'User not found');
    if (body.role && String(user._id) === String(req.user!._id) && body.role !== 'admin') {
      throw new HttpError(400, 'You cannot remove your own admin role.');
    }
    if (body.tier) user.tier = body.tier;
    if (body.role) user.role = body.role;
    await user.save();
    res.json({ success: true });
  })
);

export default router;
