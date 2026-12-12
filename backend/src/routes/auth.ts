import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { z } from 'zod';
import { User } from '../db/models';
import { config } from '../config';
import { authenticate, asyncHandler, signToken, AuthenticatedRequest } from '../middleware/auth';
import { sendPasswordResetCode } from '../services/email';

const router = Router();

const email = z.string().trim().toLowerCase().email('Enter a valid email address').max(254);
const password = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128)
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/[0-9]/, 'Password must contain a number');

const RESET_TTL_MS = 15 * 60_000;
const MAX_RESET_ATTEMPTS = 5;
// Used to keep response time constant when an email is unknown.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const body = z
      .object({ name: z.string().trim().min(2, 'Enter your name').max(80), email, password })
      .parse(req.body);

    if (await User.exists({ email: body.email })) {
      return res.status(409).json({ success: false, error: 'An account with this email already exists. Try signing in.' });
    }
    const user = await User.create({
      name: body.name,
      email: body.email,
      passwordHash: await bcrypt.hash(body.password, 12),
      credits: config.signupCredits,
    });
    return res.status(201).json({ success: true, token: signToken(user), user: user.toJSON() });
  })
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const body = z.object({ email, password: z.string().min(1, 'Enter your password').max(128) }).parse(req.body);
    const user = await User.findOne({ email: body.email });
    const ok = await bcrypt.compare(body.password, user?.passwordHash || DUMMY_HASH);
    if (!user || !ok) {
      return res.status(401).json({ success: false, error: 'Incorrect email or password.' });
    }
    return res.json({ success: true, token: signToken(user), user: user.toJSON() });
  })
);

const GENERIC_RESET_MESSAGE = 'If an account exists for that email, a 6-digit reset code has been sent to it.';

router.post(
  '/forgot-password',
  asyncHandler(async (req, res) => {
    const body = z.object({ email }).parse(req.body);
    const user = await User.findOne({ email: body.email });
    if (user) {
      const code = crypto.randomInt(0, 1_000_000).toString().padStart(6, '0');
      user.resetCodeHash = await bcrypt.hash(code, 10);
      user.resetCodeExpires = new Date(Date.now() + RESET_TTL_MS);
      user.resetAttempts = 0;
      await user.save();
      await sendPasswordResetCode(user.email, user.name, code);
    }
    // Same answer either way, so the endpoint cannot be used to discover accounts.
    return res.json({ success: true, message: GENERIC_RESET_MESSAGE });
  })
);

async function checkResetCode(emailAddr: string, code: string) {
  const user = await User.findOne({ email: emailAddr });
  const invalid = { ok: false as const, error: 'That code is invalid or has expired. Request a new one.' };
  if (!user?.resetCodeHash || !user.resetCodeExpires || user.resetCodeExpires.getTime() < Date.now()) return invalid;
  if ((user.resetAttempts ?? 0) >= MAX_RESET_ATTEMPTS) {
    return { ok: false as const, error: 'Too many incorrect attempts. Request a new code.' };
  }
  if (!(await bcrypt.compare(code, user.resetCodeHash))) {
    user.resetAttempts = (user.resetAttempts ?? 0) + 1;
    await user.save();
    return invalid;
  }
  return { ok: true as const, user };
}

const codeField = z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit code from the email');

router.post(
  '/verify-otp',
  asyncHandler(async (req, res) => {
    const body = z.object({ email, code: codeField }).parse(req.body);
    const check = await checkResetCode(body.email, body.code);
    if (!check.ok) return res.status(400).json({ success: false, error: check.error });
    return res.json({ success: true, message: 'Code verified.' });
  })
);

router.post(
  '/reset-password',
  asyncHandler(async (req, res) => {
    const body = z.object({ email, code: codeField, newPassword: password }).parse(req.body);
    const check = await checkResetCode(body.email, body.code);
    if (!check.ok) return res.status(400).json({ success: false, error: check.error });
    const user = check.user;
    user.passwordHash = await bcrypt.hash(body.newPassword, 12);
    user.resetCodeHash = undefined;
    user.resetCodeExpires = undefined;
    user.resetAttempts = 0;
    user.tokenVersion = (user.tokenVersion ?? 0) + 1; // sign out other devices
    await user.save();
    return res.json({ success: true, message: 'Password updated.', token: signToken(user), user: user.toJSON() });
  })
);

router.get('/me', authenticate, (req: AuthenticatedRequest, res: Response) => {
  res.json({ success: true, user: req.user!.toJSON() });
});

/** Signs out every device by invalidating all existing tokens. */
router.post(
  '/logout-all',
  authenticate,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    req.user!.tokenVersion = (req.user!.tokenVersion ?? 0) + 1;
    await req.user!.save();
    res.json({ success: true });
  })
);

export default router;
