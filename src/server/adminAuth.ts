import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const ADMIN_COOKIE_NAME = 'lgd_admin_session';
export const ADMIN_SESSION_DURATION_SECONDS = 8 * 60 * 60;

export const getAdminAuthConfig = () => {
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;

  if (!password || !secret || Buffer.byteLength(secret, 'utf8') < 32) {
    return null;
  }

  return { password, secret };
};

export const verifyAdminPassword = (submitted: string, configured: string) => {
  const submittedHash = createHash('sha256').update(submitted).digest();
  const configuredHash = createHash('sha256').update(configured).digest();
  return timingSafeEqual(submittedHash, configuredHash);
};

export const createAdminSessionToken = (secret: string, now = Date.now()) => {
  const expiresAt = now + ADMIN_SESSION_DURATION_SECONDS * 1000;
  const payload = String(expiresAt);
  const signature = createHmac('sha256', secret).update(payload).digest('hex');
  return `${payload}.${signature}`;
};

export const isAdminSessionTokenValid = (
  token: string | undefined,
  secret: string,
  now = Date.now()
) => {
  const match = token?.match(/^(\d+)\.([a-f0-9]{64})$/);
  if (!match) return false;

  const [, expiresAt, signature] = match;
  const expiration = Number(expiresAt);
  if (
    !Number.isSafeInteger(expiration) ||
    expiration <= now ||
    expiration > now + ADMIN_SESSION_DURATION_SECONDS * 1000
  ) {
    return false;
  }

  const expectedSignature = createHmac('sha256', secret).update(expiresAt).digest();
  return timingSafeEqual(Buffer.from(signature, 'hex'), expectedSignature);
};

export const getAdminSessionToken = (cookieHeader: string | undefined) => {
  const cookie = cookieHeader
    ?.split(';')
    .map(value => value.trim())
    .find(value => value.startsWith(`${ADMIN_COOKIE_NAME}=`));
  return cookie?.slice(ADMIN_COOKIE_NAME.length + 1);
};

export const serializeAdminSessionCookie = (
  token: string,
  maxAge: number,
  secure: boolean
) =>
  `${ADMIN_COOKIE_NAME}=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${secure ? '; Secure' : ''}`;
