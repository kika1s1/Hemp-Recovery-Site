import { createHmac, timingSafeEqual } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

const COOKIE_NAME = 'nht_admin_session';
const SESSION_AGE_SECONDS = 8 * 60 * 60;

function credentials() {
  return {
    email: process.env.ADMIN_EMAIL ?? (process.env.NODE_ENV === 'production' ? '' : 'admin@naturalhemp.com'),
    password: process.env.ADMIN_PASSWORD ?? (process.env.NODE_ENV === 'production' ? '' : 'Admin123!'),
    secret: process.env.ADMIN_SESSION_SECRET ?? (process.env.NODE_ENV === 'production' ? '' : 'local-development-session-secret'),
  };
}

function safeEqual(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

function sign(payload: string, secret: string) {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

export function validateAdminCredentials(email: string, password: string) {
  const config = credentials();
  if (!config.email || !config.password || !config.secret) return false;
  return safeEqual(email.toLowerCase().trim(), config.email.toLowerCase()) && safeEqual(password, config.password);
}

export function createAdminSession(email: string) {
  const config = credentials();
  const payload = Buffer.from(JSON.stringify({ email, exp: Math.floor(Date.now() / 1000) + SESSION_AGE_SECONDS })).toString('base64url');
  return `${payload}.${sign(payload, config.secret)}`;
}

export function isAdminSession(token?: string) {
  if (!token) return false;
  const config = credentials();
  if (!config.secret) return false;
  const [payload, signature] = token.split('.');
  if (!payload || !signature || !safeEqual(signature, sign(payload, config.secret))) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { exp?: number };
    return typeof data.exp === 'number' && data.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export function requireSuperAdmin(req: Request, res: Response, next: NextFunction) {
  if (!isAdminSession(req.cookies?.[COOKIE_NAME])) {
    return res.status(401).json({ error: 'Super admin authentication required' });
  }
  return next();
}

export const adminCookie = {
  name: COOKIE_NAME,
  options: {
    httpOnly: true,
    sameSite: 'strict' as const,
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_AGE_SECONDS * 1000,
    path: '/',
  },
};
