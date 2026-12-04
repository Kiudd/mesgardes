import { createHmac, pbkdf2Sync, randomBytes, timingSafeEqual } from 'node:crypto';

const COOKIE_NAME = 'mg_session';
const PASSWORD_ITERATIONS = 310_000;
const SESSION_SECONDS = 8 * 60 * 60;
const REMEMBER_SECONDS = 30 * 24 * 60 * 60;

export function configReady() {
  return Boolean(process.env.AUTH_USERNAME && process.env.AUTH_PASSWORD_HASH && process.env.AUTH_SESSION_SECRET);
}

function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && timingSafeEqual(left, right);
}

export function verifyCredentials(username, password) {
  if (!configReady() || typeof username !== 'string' || typeof password !== 'string') return false;
  const validUsername = safeEqual(username.trim().toLowerCase(), process.env.AUTH_USERNAME.trim().toLowerCase());
  const [saltHex, hashHex, extra] = process.env.AUTH_PASSWORD_HASH.split('.');
  if (extra || !/^[a-f\d]{32,128}$/i.test(saltHex || '') || !/^[a-f\d]{64}$/i.test(hashHex || '')) return false;

  const actual = pbkdf2Sync(password, Buffer.from(saltHex, 'hex'), PASSWORD_ITERATIONS, 32, 'sha256').toString('hex');
  return validUsername && safeEqual(actual, hashHex.toLowerCase());
}

export function createSession(remember = false) {
  const maxAge = remember ? REMEMBER_SECONDS : SESSION_SECONDS;
  const payload = Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + maxAge })).toString('base64url');
  const signature = createHmac('sha256', process.env.AUTH_SESSION_SECRET).update(payload).digest('base64url');
  return { token: `${payload}.${signature}`, maxAge };
}

export function hasValidSession(req) {
  const cookie = (req.headers.cookie || '').split(';').map(part => part.trim()).find(part => part.startsWith(`${COOKIE_NAME}=`));
  if (!cookie) return false;
  const token = decodeURIComponent(cookie.slice(COOKIE_NAME.length + 1));
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra) return false;
  const expected = createHmac('sha256', process.env.AUTH_SESSION_SECRET).update(payload).digest('base64url');
  if (!safeEqual(signature, expected)) return false;
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString()).exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export function sessionCookie(token, maxAge) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`;
}

export function clearedSessionCookie() {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure}`;
}

export function sendJson(res, status, body, headers = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  for (const [name, value] of Object.entries(headers)) res.setHeader(name, value);
  res.end(JSON.stringify(body));
}

export async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 10_000) throw new Error('Request body too large');
  }
  return JSON.parse(raw || '{}');
}
