import { timingSafeEqual } from 'node:crypto';
import { prisma } from '../db/client.js';
import { HttpError } from '../errors/http-error.js';
import { clearSessionCookie, hashSecret, SESSION_COOKIE_NAME } from '../auth/session.js';

export async function authenticate(request, response, next) {
  const token = request.cookies?.[SESSION_COOKIE_NAME];
  if (!token) return next();
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(token)) {
    clearSessionCookie(response);
    return next();
  }

  try {
    const session = await prisma.session.findUnique({
      where: { tokenHash: hashSecret(token) },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            isActive: true,
            roleAssignments: { select: { role: { select: { name: true } } } },
          },
        },
      },
    });

    if (!session || session.expiresAt <= new Date() || !session.user.isActive) {
      if (session) await prisma.session.deleteMany({ where: { id: session.id } });
      clearSessionCookie(response);
      return next();
    }

    request.auth = {
      sessionId: session.id,
      csrfTokenHash: session.csrfTokenHash,
      user: {
        id: session.user.id,
        email: session.user.email,
        roles: session.user.roleAssignments.map(({ role }) => role.name),
      },
    };
    return next();
  } catch (error) {
    return next(error);
  }
}

export function requireAuth(request, response, next) {
  if (!request.auth) {
    return next(new HttpError(401, 'AUTHENTICATION_REQUIRED', 'Authentication is required.'));
  }
  return next();
}

export function requireRole(...allowedRoles) {
  return (request, response, next) => {
    if (!request.auth) {
      return next(new HttpError(401, 'AUTHENTICATION_REQUIRED', 'Authentication is required.'));
    }
    if (!request.auth.user.roles.some((role) => allowedRoles.includes(role))) {
      return next(new HttpError(403, 'FORBIDDEN', 'You do not have permission to perform this action.'));
    }
    return next();
  };
}

export function requireCsrf(request, response, next) {
  if (!request.auth) return next();
  const supplied = request.get('X-CSRF-Token');
  if (typeof supplied !== 'string') {
    return next(new HttpError(403, 'CSRF_TOKEN_REQUIRED', 'A valid CSRF token is required.'));
  }

  const expectedHash = Buffer.from(request.auth.csrfTokenHash, 'hex');
  const suppliedHash = Buffer.from(hashSecret(supplied), 'hex');
  if (expectedHash.length !== suppliedHash.length || !timingSafeEqual(expectedHash, suppliedHash)) {
    return next(new HttpError(403, 'CSRF_TOKEN_INVALID', 'A valid CSRF token is required.'));
  }
  return next();
}
