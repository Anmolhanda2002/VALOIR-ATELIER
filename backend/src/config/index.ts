import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';
const isTest = nodeEnv === 'test';

function list(value: string | undefined): string[] {
  return (value || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

const DEV_JWT_SECRET = 'dev-only-insecure-secret-change-me';
const jwtSecret = process.env.JWT_SECRET || (isProduction ? '' : DEV_JWT_SECRET);

export const config = {
  nodeEnv,
  isProduction,
  isTest,
  port: parseInt(process.env.PORT || '5000', 10),
  baseUrl: (process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`).replace(/\/+$/, ''),

  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',

  // Empty = use an embedded MongoDB (development only), stored in backend/.data/mongo
  mongoUri: process.env.MONGODB_URI || '',
  dataDir: path.resolve(__dirname, '../../.data'),
  uploadsDir: path.resolve(process.env.UPLOADS_DIR || path.join(__dirname, '../../uploads')),

  corsOrigins: list(process.env.CORS_ORIGINS),

  // Bootstrap admin account (created or promoted on start-up)
  adminEmail: (process.env.ADMIN_EMAIL || '').toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || '',

  signupCredits: parseInt(process.env.SIGNUP_CREDITS || '20', 10),

  ai: {
    replicateToken: process.env.REPLICATE_API_TOKEN || '',
    imageModel: process.env.REPLICATE_IMAGE_MODEL || 'black-forest-labs/flux-schnell',
    tryOnModel: process.env.REPLICATE_TRYON_MODEL || 'cuuupid/idm-vton',
    claudeModel: process.env.CLAUDE_MODEL || 'claude-opus-5-5',
    claudeEnabled: Boolean(
      process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN || process.env.ANTHROPIC_ENABLED === 'true'
    ),
    // Sample (preview) results when an AI key is missing. Off by default in production.
    allowPreview: process.env.AI_PREVIEW_MODE
      ? process.env.AI_PREVIEW_MODE === 'true'
      : !isProduction,
  },

  mail: {
    host: process.env.SMTP_HOST || '',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.MAIL_FROM || 'VALOIR ATELIER <no-reply@valoir.local>',
  },
};

export function assertProductionConfig() {
  const problems: string[] = [];
  if (!config.isProduction) return;
  if (!config.jwtSecret || config.jwtSecret.length < 32) problems.push('JWT_SECRET must be set (32+ characters).');
  if (!config.mongoUri) problems.push('MONGODB_URI must be set.');
  if (!config.mail.host) problems.push('SMTP_HOST must be set so password-reset emails can be sent.');
  if (problems.length) {
    throw new Error(`Invalid production configuration:\n  - ${problems.join('\n  - ')}`);
  }
}
