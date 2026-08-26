import { createHmac, timingSafeEqual } from 'node:crypto';

const COOKIE_NAME = 'nht_order_session';
const SESSION_AGE_SECONDS = 24 * 60 * 60;

type OrderAccessSession = {
  orderNumber: string;
  email: string;
  exp: number;
};

function sessionSecret() {
  return process.env.CUSTOMER_SESSION_SECRET
    ?? (process.env.NODE_ENV === 'production' ? '' : 'local-development-customer-session-secret');
}

function safeEqual(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

function sign(payload: string, secret: string) {
  return createHmac('sha256', secret).update(`order-access:${payload}`).digest('base64url');
}

export function createOrderAccessSession(orderNumber: string, email: string) {
  const secret = sessionSecret();
  if (!secret) throw new Error('Customer session security is not configured.');
  const data: OrderAccessSession = {
    orderNumber: orderNumber.trim().toUpperCase(),
    email: email.trim().toLowerCase(),
    exp: Math.floor(Date.now() / 1000) + SESSION_AGE_SECONDS,
  };
  const payload = Buffer.from(JSON.stringify(data)).toString('base64url');
  return `${payload}.${sign(payload, secret)}`;
}

export function readOrderAccessSession(token?: string): OrderAccessSession | null {
  if (!token) return null;
  const secret = sessionSecret();
  if (!secret) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, signature] = parts;
  if (!payload || !signature || !safeEqual(signature, sign(payload, secret))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString()) as Partial<OrderAccessSession>;
    if (typeof data.orderNumber !== 'string' || !data.orderNumber || typeof data.email !== 'string' || !data.email || typeof data.exp !== 'number' || data.exp <= Math.floor(Date.now() / 1000)) return null;
    return { orderNumber: data.orderNumber, email: data.email, exp: data.exp };
  } catch {
    return null;
  }
}

export const orderAccessCookie = {
  name: COOKIE_NAME,
  options: {
    httpOnly: true,
    sameSite: 'strict' as const,
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_AGE_SECONDS * 1000,
    path: '/',
  },
};
