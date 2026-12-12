import { Router } from 'express';
import crypto from 'crypto';
import { z } from 'zod';
import { Design, Order, isValidId } from '../db/models';
import { authenticate, asyncHandler, AuthenticatedRequest } from '../middleware/auth';
import { HttpError } from '../middleware/errorHandler';
import { sendOrderConfirmation } from '../services/email';
import { objectId } from './schemas';

const router = Router();
router.use(authenticate);
type Req = AuthenticatedRequest;

const text = (max: number, label: string) => z.string().trim().min(1, `${label} is required`).max(max);

export const shippingAddressSchema = z.object({
  fullName: text(100, 'Full name'),
  phone: z.string().trim().max(30).optional(),
  street: text(200, 'Street address'),
  city: text(80, 'City'),
  state: z.string().trim().max(80).optional(),
  country: text(80, 'Country'),
  postalCode: text(20, 'Postal code'),
});

const measurementsSchema = z
  .object({
    height: z.number().min(50).max(250),
    bust: z.number().min(30).max(200),
    waist: z.number().min(30).max(200),
    hip: z.number().min(30).max(200),
    shoulder: z.number().min(20).max(80),
    sleeve: z.number().min(20).max(100),
    inseam: z.number().min(30).max(130),
  })
  .partial();

async function newOrderNumber(): Promise<string> {
  for (let i = 0; i < 5; i++) {
    const n = `VL-${new Date().getFullYear()}-${crypto.randomInt(100000, 999999)}`;
    if (!(await Order.exists({ orderNumber: n }))) return n;
  }
  throw new Error('Could not allocate an order number');
}

/** Places a commission request. No payment is taken: the atelier confirms price and payment with the client. */
router.post(
  '/',
  asyncHandler(async (req: Req, res) => {
    const body = z
      .object({
        designId: objectId,
        shippingAddress: shippingAddressSchema,
        measurements: measurementsSchema.optional(),
        notes: z.string().trim().max(1000).optional(),
      })
      .parse(req.body);
    const user = req.user!;

    const design = await Design.findById(body.designId);
    if (!design || (!design.isPublic && String(design.userId) !== String(user._id))) throw new HttpError(404, 'Design not found');

    const measurements = { ...(user.toObject().measurements ?? {}), ...(body.measurements ?? {}) } as Record<string, unknown>;
    delete measurements.isAiEstimated;
    if (!measurements.bust || !measurements.waist || !measurements.hip) {
      throw new HttpError(400, 'Add your bust, waist and hip measurements before ordering.');
    }

    const now = new Date();
    const order = await Order.create({
      orderNumber: await newOrderNumber(),
      userId: user._id,
      designId: design._id,
      designTitle: design.title,
      designImageUrl: design.imageUrl,
      configuration: design.configuration,
      measurements,
      status: 'design_submitted',
      statusHistory: [{ status: 'design_submitted', timestamp: now, note: 'Commission request received. The atelier will contact you to confirm price and payment.' }],
      price: design.pricingEstimate,
      currency: 'USD',
      notes: body.notes,
      shippingAddress: body.shippingAddress,
      estimatedDelivery: new Date(now.getTime() + (design.estimatedDeliveryDays || 14) * 86400000),
    });

    if (String(design.userId) === String(user._id) && design.status !== 'ordered') {
      design.status = 'ordered';
      await design.save();
    }

    sendOrderConfirmation(user.email, user.name, order).catch((err) =>
      console.error(`[orders] confirmation email for ${order.orderNumber} failed:`, err?.message || err)
    );

    res.status(201).json({ success: true, order: order.toJSON() });
  })
);

router.get(
  '/',
  asyncHandler(async (req: Req, res) => {
    const orders = await Order.find({ userId: req.user!._id }).sort({ createdAt: -1 }).limit(200);
    res.json({ success: true, orders: orders.map((o) => o.toJSON()) });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req: Req, res) => {
    const order = isValidId(req.params.id) ? await Order.findOne({ _id: req.params.id, userId: req.user!._id }) : null;
    if (!order) throw new HttpError(404, 'Order not found');
    res.json({ success: true, order: order.toJSON() });
  })
);

router.post(
  '/:id/cancel',
  asyncHandler(async (req: Req, res) => {
    const order = isValidId(req.params.id) ? await Order.findOne({ _id: req.params.id, userId: req.user!._id }) : null;
    if (!order) throw new HttpError(404, 'Order not found');
    if (!['design_submitted', 'design_review'].includes(order.status)) {
      throw new HttpError(409, 'This order is already in production and can no longer be cancelled online. Please contact the atelier.');
    }
    order.status = 'cancelled';
    order.statusHistory.push({ status: 'cancelled', timestamp: new Date(), note: 'Cancelled by client.' });
    await order.save();
    res.json({ success: true, order: order.toJSON() });
  })
);

export default router;
