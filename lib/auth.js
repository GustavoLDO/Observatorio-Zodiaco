import crypto from 'crypto';
import { promises as fs } from 'fs';
import path from 'path';
import { cookies } from 'next/headers';

const USERS_FILE = path.join(process.cwd(), 'users.json');
const COOKIE_NAME = 'oz_session';
export const COMPANY_DOMAIN = '@superinfoproducts.com';

const SECRET = process.env.AUTH_SECRET || 'observatorio-zodiacal-dev-secret';
const SESSION_SECONDS = 60 * 60 * 8;

function base64url(input) {
  return Buffer.from(input).toString('base64url');
}

function sign(payload) {
  return crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
}

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function normalizeUserEntry(entry) {
  if (typeof entry === 'string') {
    return { email: normalizeEmail(entry), name: '' };
  }

  return {
    email: normalizeEmail(entry?.email),
    name: String(entry?.name || '').trim(),
  };
}

function formatNameFromEmail(email) {
  const localPart = String(email || '').split('@')[0];
  return localPart
    .split(/[._\-\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

function safeUser(user) {
  const formattedFromEmail = formatNameFromEmail(user.email);
  const providedName = String(user.name || '').trim();

  return {
    email: user.email,
    name: providedName.includes(' ') ? providedName : formattedFromEmail,
    role: user.role,
  };
}

export async function readUsers() {
  const raw = await fs.readFile(USERS_FILE, 'utf8');
  return JSON.parse(raw);
}

export async function findAllowedUserByEmail(email) {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail.endsWith(COMPANY_DOMAIN)) return null;

  const users = await readUsers();
  const editors = Array.isArray(users.editors) ? users.editors.map(normalizeUserEntry) : [];
  const viewers = Array.isArray(users.viewers) ? users.viewers.map(normalizeUserEntry) : [];
  const editor = editors.find((item) => item.email === normalizedEmail);
  const viewer = viewers.find((item) => item.email === normalizedEmail);

  if (editor) {
    return safeUser({ email: normalizedEmail, name: editor.name, role: 'editor' });
  }

  if (viewer) {
    return safeUser({ email: normalizedEmail, name: viewer.name, role: 'viewer' });
  }

  return null;
}

export function createToken(user) {
  const payload = base64url(JSON.stringify({
    ...user,
    exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS,
  }));
  return `${payload}.${sign(payload)}`;
}

export function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [payload, signature] = token.split('.');
  if (signature !== sign(payload)) return null;

  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!session.exp || session.exp < Math.floor(Date.now() / 1000)) return null;
    return safeUser(session);
  } catch {
    return null;
  }
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  return verifyToken(cookieStore.get(COOKIE_NAME)?.value);
}

export function setSessionCookie(response, user) {
  response.cookies.set(COOKIE_NAME, createToken(user), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_SECONDS,
  });
  return response;
}

export function clearSessionCookie(response) {
  response.cookies.set(COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return response;
}

export function canSeeDashboard(user) {
  return user?.role === 'editor' || user?.role === 'viewer';
}

export function canEditDashboard(user) {
  return user?.role === 'editor';
}
