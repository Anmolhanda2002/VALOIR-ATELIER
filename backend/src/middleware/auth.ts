import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { User, UserDoc, isValidId } from '../db/models';

export interface AuthenticatedRequest extends Request {
  user?: UserDoc;
}

interface TokenPayload {
  sub: string;
  v: number;
}

export function signToken(user: UserDoc): string {
  return jwt.sign({ sub: String(user._id), v: user.tokenVersion ?? 0 } satisfies TokenPayload, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  });
}

/** Requires a valid `Authorization: Bearer <token>`. No token, no access. */
export const authenticate = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'Please sign in to continue.' });
  }
  try {
    const payload = jwt.verify(header.slice(7), config.jwtSecret) as TokenPayload;
    if (!isValidId(payload.sub)) throw new Error('bad subject');
    const user = await User.findById(payload.sub);
    if (!user || (user.tokenVersion ?? 0) !== payload.v) throw new Error('revoked');
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ success: false, error: 'Your session has expired. Please sign in again.' });
  }
};

export const requireAdmin = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ success: false, error: 'Admin access required.' });
  }
  next();
};

/** Wraps async route handlers so rejected promises reach the error handler. */
export const asyncHandler =
  <T extends Request>(fn: (req: T, res: Response, next: NextFunction) => Promise<unknown>) =>
  (req: T, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
