import bcrypt from 'bcryptjs';
import { prisma } from '../db/client.js';
import { HttpError } from '../errors/http-error.js';
import { clearSessionCookie, createSession, setSessionCookie, toPublicUser } from '../auth/session.js';
import {
  authenticateCredentials,
  consumePasswordReset,
  queuePasswordReset,
  registerAccount,
  updatePasswordAndRotateSessions,
} from '../services/auth.service.js';

export async function register(request, response, next) {
  const { email, password } = response.locals.validated.body;
  try {
    const { user, session } = await registerAccount({ email, password });
    setSessionCookie(response, session.token, session.csrfToken);
    return response.status(201).json({ user: toPublicUser(user), csrfToken: session.csrfToken });
  } catch (error) {
    if (error?.code === 'P2002') {
      return next(new HttpError(409, 'ACCOUNT_EXISTS', 'An account with this email already exists.'));
    }
    return next(error);
  }
}

export async function login(request, response, next) {
  const credentials = response.locals.validated.body;
  try {
    const result = await authenticateCredentials(credentials);
    if (!result) {
      return next(new HttpError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.'));
    }
    setSessionCookie(response, result.session.token, result.session.csrfToken);
    return response.status(200).json({
      user: toPublicUser(result.user),
      csrfToken: result.session.csrfToken,
    });
  } catch (error) {
    return next(error);
  }
}

export async function logout(request, response, next) {
  try {
    await prisma.session.deleteMany({ where: { id: request.auth.sessionId } });
    clearSessionCookie(response);
    return response.status(204).end();
  } catch (error) {
    return next(error);
  }
}

export async function me(request, response, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: request.auth.user.id },
      select: {
        id: true,
        email: true,
        createdAt: true,
        roleAssignments: { select: { role: { select: { name: true } } } },
      },
    });
    if (!user) return next(new HttpError(401, 'AUTHENTICATION_REQUIRED', 'Authentication is required.'));
    return response.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        createdAt: user.createdAt,
        roles: user.roleAssignments.map(({ role }) => role.name),
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function changePassword(request, response, next) {
  const { currentPassword, newPassword } = response.locals.validated.body;
  try {
    const user = await prisma.user.findUnique({
      where: { id: request.auth.user.id },
      select: { passwordHash: true },
    });
    if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
      return next(new HttpError(400, 'CURRENT_PASSWORD_INVALID', 'Current password is incorrect.'));
    }

    const session = await updatePasswordAndRotateSessions(request.auth.user.id, newPassword);
    setSessionCookie(response, session.token, session.csrfToken);
    return response.status(200).json({ csrfToken: session.csrfToken });
  } catch (error) {
    return next(error);
  }
}

export function forgotPassword(request, response) {
  const { email } = response.locals.validated.body;
  queuePasswordReset(email);
  return response.status(202).json({
    message: 'If an account matches that address, password reset instructions will be sent.',
  });
}

export async function resetPassword(request, response, next) {
  const { token, newPassword } = response.locals.validated.body;
  try {
    const reset = await consumePasswordReset({ token, newPassword });
    if (!reset) {
      return next(new HttpError(400, 'RESET_TOKEN_INVALID', 'The reset token is invalid or expired.'));
    }
    clearSessionCookie(response);
    return response.status(200).json({ message: 'Password has been reset.' });
  } catch (error) {
    return next(error);
  }
}
