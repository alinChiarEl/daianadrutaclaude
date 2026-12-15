// The admin account and login sessions.
// The password itself is never stored, only a salted scrypt hash of it.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';

const scrypt = promisify(crypto.scrypt);
const file = path.resolve(process.env.ACCOUNT_FILE ?? 'private/account.json');
const COOKIE = 'admin_session';
const MINUTE = 60_000;
const IDLE = 2 * 60 * MINUTE; // logged out after 2 hours without activity
const MAX_AGE = 12 * 60 * MINUTE; // and after 12 hours in any case
const TRIES = 5; // wrong passwords allowed per visitor...
const LOCK = 15 * MINUTE; // ...before a 15 minute wait

// Kept in memory, so restarting the server logs everyone out.
const memory = (globalThis.__adminAuth ??= { sessions: new Map(), tries: new Map() });

const hash = (password, salt) => scrypt(password.normalize('NFKC'), salt, 64, { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 2 ** 20 });
const digest = (s) => crypto.createHash('sha256').update(s).digest();
const key = (token) => digest(token).toString('hex');

export const hasAccount = () => fs.existsSync(file);

export async function createAccount(username, password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const account = { username, salt, hash: (await hash(password, salt)).toString('hex') };
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // "wx" refuses to replace an account that already exists
  fs.writeFileSync(file, JSON.stringify(account, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
}

/** Returns 'ok', 'wrong' or 'locked'. */
export async function checkLogin(username, password, visitor) {
  const now = Date.now();
  for (const [v, t] of memory.tries) if (t.until < now) memory.tries.delete(v);
  const entry = memory.tries.get(visitor) ?? { count: 0, until: now + LOCK };
  if (entry.count >= TRIES) return 'locked';
  // Count the attempt before the slow check, so parallel guesses are counted too.
  entry.count++;
  entry.until = now + LOCK;
  memory.tries.set(visitor, entry);

  const account = JSON.parse(fs.readFileSync(file, 'utf8'));
  const given = await hash(password.slice(0, 200), account.salt);
  const passwordOk = crypto.timingSafeEqual(given, Buffer.from(account.hash, 'hex'));
  const userOk = crypto.timingSafeEqual(digest(username.trim().toLowerCase()), digest(account.username.toLowerCase()));
  if (!passwordOk || !userOk) return 'wrong';
  memory.tries.delete(visitor);
  return 'ok';
}

const cookieOptions = { path: '/admin', httpOnly: true, sameSite: 'strict', secure: import.meta.env.PROD };

export function startSession(cookies) {
  const now = Date.now();
  for (const [k, s] of memory.sessions) if (s.seen + IDLE < now || s.start + MAX_AGE < now) memory.sessions.delete(k);
  const token = crypto.randomBytes(32).toString('base64url');
  memory.sessions.set(key(token), { start: now, seen: now });
  cookies.set(COOKIE, token, cookieOptions);
}

export function isLoggedIn(cookies) {
  const token = cookies.get(COOKIE)?.value;
  const session = token && memory.sessions.get(key(token));
  if (!session) return false;
  const now = Date.now();
  if (session.seen + IDLE < now || session.start + MAX_AGE < now) {
    memory.sessions.delete(key(token));
    return false;
  }
  session.seen = now;
  return true;
}

export function endSession(cookies) {
  const token = cookies.get(COOKIE)?.value;
  if (token) memory.sessions.delete(key(token));
  cookies.delete(COOKIE, { path: '/admin' });
}
