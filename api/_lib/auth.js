import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { query } from './db.js';
import { HttpError, getIp, parseCookies, readJson, send, serializeCookie } from './http.js';

const COOKIE = 'session';
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days
const MAX_FAILED_ATTEMPTS = 5; // per IP per 15 minutes
const isProd = () => Boolean(process.env.VERCEL) || process.env.NODE_ENV === 'production';

function secretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    console.error('AUTH_SECRET is missing or shorter than 32 characters.');
    throw new HttpError(500, 'The server is not configured (AUTH_SECRET).');
  }
  return new TextEncoder().encode(secret);
}

const loginSchema = z.object({
  email: z.string().trim().email().max(200),
  password: z.string().min(1).max(200),
});

let dummyHash;

export async function login(req, res) {
  const { email, password } = loginSchema.parse(await readJson(req, 10_000));
  const ip = getIp(req);

  await query("DELETE FROM login_attempts WHERE created_at < now() - interval '1 day'");
  const [{ count }] = await query(
    "SELECT count(*)::int AS count FROM login_attempts WHERE ip = $1 AND created_at > now() - interval '15 minutes'",
    [ip],
  );
  if (count >= MAX_FAILED_ATTEMPTS) throw new HttpError(429, 'Too many failed attempts. Try again in 15 minutes.');

  const [user] = await query('SELECT id, email, password_hash FROM admin_users WHERE email = $1', [
    email.toLowerCase(),
  ]);
  // Always run bcrypt so response time does not reveal whether the email exists.
  dummyHash ??= bcrypt.hashSync('not-a-real-password', 12);
  const ok = await bcrypt.compare(password, user ? user.password_hash : dummyHash);

  if (!user || !ok) {
    await query('INSERT INTO login_attempts (ip) VALUES ($1)', [ip]);
    throw new HttpError(401, 'Invalid email or password.');
  }

  const token = await new SignJWT({ email: user.email })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(user.id))
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secretKey());

  send(res, 200, { user: { id: user.id, email: user.email } }, {
    'Set-Cookie': serializeCookie(COOKIE, token, { maxAge: MAX_AGE, secure: isProd() }),
    'Cache-Control': 'no-store',
  });
}

export function logout(res) {
  send(res, 200, { ok: true }, {
    'Set-Cookie': serializeCookie(COOKIE, '', { maxAge: 0, secure: isProd() }),
    'Cache-Control': 'no-store',
  });
}

// Verifies the cookie AND that the admin still exists. Used by every protected route.
export async function requireAdmin(req) {
  const token = parseCookies(req.headers.cookie || '')[COOKIE];
  if (!token) throw new HttpError(401, 'Not signed in.');
  let payload;
  try {
    ({ payload } = await jwtVerify(token, secretKey(), { algorithms: ['HS256'] }));
  } catch (err) {
    if (err instanceof HttpError) throw err;
    throw new HttpError(401, 'Your session has expired. Please sign in again.');
  }
  const [user] = await query('SELECT id, email FROM admin_users WHERE id = $1', [Number(payload.sub)]);
  if (!user) throw new HttpError(401, 'Not signed in.');
  return user;
}
