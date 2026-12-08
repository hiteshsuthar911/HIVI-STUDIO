import crypto from 'node:crypto';
import type { AstroCookies } from 'astro';

export const SESSION_COOKIE = 'hivi_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function readEnv(key: string): string {
  const proc = typeof process !== 'undefined' ? process.env[key] : undefined;
  const meta = (import.meta.env as Record<string, string | undefined>)[key];
  return (proc ?? meta ?? '').trim();
}

function getAuthConfig() {
  return {
    adminEmail: readEnv('ADMIN_EMAIL'),
    adminPassword: readEnv('ADMIN_PASSWORD'),
    sessionSecret: readEnv('SESSION_SECRET'),
  };
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function sign(payloadB64: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
}

export function isAuthConfigured(): boolean {
  const { adminEmail, adminPassword, sessionSecret } = getAuthConfig();
  return Boolean(adminEmail && adminPassword && sessionSecret.length >= 16);
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  const { adminEmail, adminPassword, sessionSecret } = getAuthConfig();
  if (!adminEmail || !adminPassword || sessionSecret.length < 16) return false;
  return safeEqual(email.trim().toLowerCase(), adminEmail.toLowerCase()) && safeEqual(password, adminPassword);
}

export function createSessionToken(email: string): string {
  const { sessionSecret } = getAuthConfig();
  if (sessionSecret.length < 16) {
    throw new Error('SESSION_SECRET must be at least 16 characters');
  }
  const payload = Buffer.from(
    JSON.stringify({
      email: email.trim().toLowerCase(),
      exp: Date.now() + SESSION_TTL_MS,
    }),
  ).toString('base64url');
  const sig = sign(payload, sessionSecret);
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): { email: string } | null {
  if (!token) return null;
  const { sessionSecret } = getAuthConfig();
  if (sessionSecret.length < 16) return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  const expectedSig = sign(payloadB64, sessionSecret);
  if (!safeEqual(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      email?: string;
      exp?: number;
    };
    if (!parsed.email || !parsed.exp || Date.now() > parsed.exp) return null;
    return { email: parsed.email };
  } catch {
    return null;
  }
}

export function getSession(cookies: AstroCookies): { email: string } | null {
  return verifySessionToken(cookies.get(SESSION_COOKIE)?.value);
}

export function setSessionCookie(cookies: AstroCookies, email: string, requestUrl: URL, request?: Request): void {
  const token = createSessionToken(email);
  const forwardedProto = request?.headers.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase();
  const isHttps = requestUrl.protocol === 'https:' || forwardedProto === 'https';
  cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
    maxAge: SESSION_TTL_MS / 1000,
  });
}

export function clearSessionCookie(cookies: AstroCookies): void {
  cookies.delete(SESSION_COOKIE, { path: '/' });
}

export function createReceiptToken(orderRef: string): string {
  const { sessionSecret } = getAuthConfig();
  if (sessionSecret.length < 16) return '';
  return sign(`receipt:${orderRef}`, sessionSecret);
}

export function verifyReceiptToken(orderRef: string, token: string): boolean {
  if (!orderRef || !token) return false;
  const expected = createReceiptToken(orderRef);
  if (!expected) return false;
  return safeEqual(token, expected);
}
