import { createHash, randomBytes } from 'node:crypto';
import { env } from '../config/env.js';

export const SESSION_COOKIE_NAME = 'bf_session';
export const CSRF_COOKIE_NAME = 'bf_csrf';
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function hashSecret(value) {
  return createHash('sha256').update(value).digest('hex');
}

export async function createSession(client, userId) {
  const token = randomBytes(32).toString('base64url');
  const csrfToken = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  const now = new Date();

  await client.session.deleteMany({ where: { userId, expiresAt: { lte: now } } });
  const session = await client.session.create({
    data: {
      userId,
      tokenHash: hashSecret(token),
      csrfTokenHash: hashSecret(csrfToken),
      expiresAt,
    },
  });

  return { token, csrfToken, session };
}

export function setSessionCookie(response, token, csrfToken) {
  response.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/v1',
    maxAge: SESSION_TTL_MS,
  });
  response.cookie(CSRF_COOKIE_NAME, csrfToken, {
    httpOnly: false,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_MS,
  });
}

export function clearSessionCookie(response) {
  response.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/v1',
  });
  response.clearCookie(CSRF_COOKIE_NAME, {
    httpOnly: false,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });
}

export function toPublicUser(user) {
  return {
    id: user.id,
    email: user.email,
    roles: user.roleAssignments.map(({ role }) => role.name),
    createdAt: user.createdAt,
  };
}
