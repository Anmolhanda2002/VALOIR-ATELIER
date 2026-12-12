import mongoose, { Schema, InferSchemaType, HydratedDocument } from 'mongoose';

const HIDDEN_FIELDS = ['_id', '__v', 'favoriteDesignIds', 'passwordHash', 'resetCodeHash', 'resetCodeExpires', 'resetAttempts', 'tokenVersion'];

/** Every model serialises as { id, ...fields } with secrets removed. */
const toJSON = {
  virtuals: false,
  transform(_doc: unknown, ret: Record<string, any>) {
    ret.id = String(ret._id);
    for (const f of HIDDEN_FIELDS) delete ret[f];
    return ret;
  },
};

const opts = { timestamps: true, toJSON, toObject: toJSON } as const;

const configSchema = new Schema(
  {
    garment: { type: String, required: true },
    neckline: String,
    sleeves: String,
    length: String,
    fit: String,
    fabric: { type: String, required: true },
    color: { type: String, required: true },
    pattern: String,
    style: { type: String, required: true },
    occasion: String,
    details: [String],
    prompt: String,
  },
  { _id: false }
);

// ---------------------------------------------------------------- Users
const userSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    avatarUrl: String,
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    credits: { type: Number, default: 0, min: 0 },
    tier: { type: String, enum: ['free', 'pro'], default: 'free' },
    styleProfile: {
      preferredStyles: { type: [String], default: [] },
      preferredColors: { type: [String], default: [] },
      preferredGarments: { type: [String], default: [] },
      preferredFabrics: { type: [String], default: [] },
      preferredOccasions: { type: [String], default: [] },
    },
    measurements: {
      height: Number,
      bust: Number,
      waist: Number,
      hip: Number,
      shoulder: Number,
      sleeve: Number,
      inseam: Number,
      isAiEstimated: { type: Boolean, default: false },
    },
    favoriteDesignIds: { type: [Schema.Types.ObjectId], ref: 'Design', default: [] },
    // Password reset
    resetCodeHash: String,
    resetCodeExpires: Date,
    resetAttempts: { type: Number, default: 0 },
    // Bumped on password change / logout-everywhere to invalidate old tokens
    tokenVersion: { type: Number, default: 0 },
  },
  opts
);

// ---------------------------------------------------------------- Designs
const designSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    imageUrl: { type: String, required: true },
    aspectRatio: { type: String, default: '3:4' },
    configuration: { type: configSchema, required: true },
    status: { type: String, enum: ['draft', 'saved', 'ordered'], default: 'draft' },
    version: { type: Number, default: 1 },
    parentDesignId: { type: Schema.Types.ObjectId, ref: 'Design' },
    /** Curated lookbook pieces shown in Explore to everyone. */
    isPublic: { type: Boolean, default: false, index: true },
    /** True when the image is a sample picture, not an AI render (AI key not configured). */
    isPreview: { type: Boolean, default: false },
    tags: { type: [String], default: [] },
    pricingEstimate: { type: Number, required: true },
    estimatedDeliveryDays: { type: Number, default: 14 },
  },
  opts
);
designSchema.index({ title: 'text', description: 'text', tags: 'text' });

// ---------------------------------------------------------------- Wardrobe
const wardrobeSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true },
    category: {
      type: String,
      enum: ['tops', 'bottoms', 'dresses', 'outerwear', 'shoes', 'accessories'],
      required: true,
    },
    imageUrl: { type: String, required: true },
    color: { type: String, default: '#0A0A0B' },
    fabric: String,
    tags: { type: [String], default: [] },
  },
  opts
);

// ---------------------------------------------------------------- Orders
export const ORDER_STATUSES = [
  'design_submitted',
  'design_review',
  'production',
  'quality_check',
  'shipped',
  'delivered',
  'cancelled',
] as const;

const orderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    designId: { type: Schema.Types.ObjectId, ref: 'Design', required: true },
    designTitle: String,
    designImageUrl: String,
    configuration: configSchema,
    measurements: { type: Schema.Types.Mixed, default: {} },
    status: { type: String, enum: ORDER_STATUSES, default: 'design_submitted' },
    statusHistory: [
      {
        _id: false,
        status: { type: String, enum: ORDER_STATUSES },
        timestamp: { type: Date, default: Date.now },
        note: String,
      },
    ],
    price: { type: Number, required: true },
    currency: { type: String, default: 'USD' },
    /** Orders are placed as quote requests; payment is arranged by the atelier. */
    paymentStatus: { type: String, enum: ['unpaid', 'paid', 'refunded'], default: 'unpaid' },
    notes: String,
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: String,
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: String,
      country: { type: String, required: true },
      postalCode: { type: String, required: true },
    },
    trackingNumber: String,
    estimatedDelivery: Date,
  },
  opts
);

// ---------------------------------------------------------------- AI jobs
const jobSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: ['text_to_design', 'image_to_design', 'fabric_to_design', 'customize', 'virtual_try_on'],
      required: true,
    },
    status: { type: String, enum: ['queued', 'processing', 'completed', 'failed'], default: 'queued' },
    stages: [String],
    currentStage: String,
    progressPercent: { type: Number, default: 0 },
    creditsCharged: { type: Number, default: 0 },
    inputPayload: Schema.Types.Mixed,
    result: Schema.Types.Mixed,
    error: String,
    isPreview: { type: Boolean, default: false },
    startedAt: Date,
    completedAt: Date,
  },
  opts
);

// ---------------------------------------------------------------- Try-on results
const tryOnSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    userPhotoUrl: String,
    designId: { type: Schema.Types.ObjectId, ref: 'Design' },
    designImageUrl: String,
    resultImageUrl: String,
    isPreview: { type: Boolean, default: false },
    disclaimer: String,
  },
  opts
);

// ---------------------------------------------------------------- Uploaded files (for privacy purge)
const uploadSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    url: { type: String, required: true, unique: true },
    kind: { type: String, enum: ['portrait', 'inspiration', 'fabric', 'wardrobe', 'generated', 'tryon', 'other'] },
  },
  opts
);

export const User = mongoose.model('User', userSchema);
export const Design = mongoose.model('Design', designSchema);
export const WardrobeItem = mongoose.model('WardrobeItem', wardrobeSchema);
export const Order = mongoose.model('Order', orderSchema);
export const Job = mongoose.model('Job', jobSchema);
export const TryOnResult = mongoose.model('TryOnResult', tryOnSchema);
export const Upload = mongoose.model('Upload', uploadSchema);

export type UserDoc = HydratedDocument<InferSchemaType<typeof userSchema>>;
export type DesignDoc = HydratedDocument<InferSchemaType<typeof designSchema>>;
export type JobDoc = HydratedDocument<InferSchemaType<typeof jobSchema>>;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const isValidId = (id: unknown): id is string =>
  typeof id === 'string' && mongoose.Types.ObjectId.isValid(id) && /^[a-f0-9]{24}$/i.test(id);
