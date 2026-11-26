import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { prisma } from '../db/client.js';
import { env } from '../config/env.js';
import { logger } from '../lib/logger.js';
import { sendPasswordResetEmail } from '../lib/mailer.js';
import { createSession, hashSecret } from '../auth/session.js';

const BCRYPT_ROUNDS = 12;
const RESET_TOKEN_TTL_MS = 30 * 60 * 1000;
const dummyPasswordHash = bcrypt.hash(randomBytes(32).toString('hex'), BCRYPT_ROUNDS);

export async function registerAccount({ email, password }) {
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  return prisma.$transaction(async (transaction) => {
    const user = await transaction.user.create({
      data: {
        email,
        passwordHash,
        roleAssignments: {
          create: { role: { connect: { name: 'CUSTOMER' } } },
        },
      },
      include: { roleAssignments: { include: { role: true } } },
    });
    const session = await createSession(transaction, user.id);
    return { user, session };
  });
}

export async function authenticateCredentials({ email, password }) {
  const user = await prisma.user.findUnique({
    where: { email },
    include: { roleAssignments: { include: { role: true } } },
  });
  const passwordMatches = await bcrypt.compare(password, user?.passwordHash ?? await dummyPasswordHash);
  if (!user || !user.isActive || !passwordMatches) return null;

  const session = await createSession(prisma, user.id);
  return { user, session };
}

export async function updatePasswordAndRotateSessions(userId, newPassword) {
  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  return prisma.$transaction(async (transaction) => {
    await transaction.user.update({ where: { id: userId }, data: { passwordHash } });
    await transaction.session.deleteMany({ where: { userId } });
    return createSession(transaction, userId);
  });
}

async function issueResetEmail(email) {
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true, email: true } });
  if (!user) return;

  const token = randomBytes(32).toString('base64url');
  const tokenHash = hashSecret(token);
  const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

  await prisma.$transaction(async (transaction) => {
    await transaction.passwordResetToken.deleteMany({
      where: { userId: user.id, consumedAt: null },
    });
    await transaction.passwordResetToken.create({
      data: { userId: user.id, tokenHash, expiresAt },
    });
  });

  try {
    await sendPasswordResetEmail(user.email, token);
  } catch (error) {
    await prisma.passwordResetToken.deleteMany({ where: { tokenHash } });
    logger.warn({ errorCode: error?.code ?? 'unknown' }, 'Password reset email delivery failed');
  }
}

export function queuePasswordReset(email) {
  if (!env.smtpConfigured) return;
  setImmediate(() => {
    void issueResetEmail(email).catch((error) => {
      logger.warn({ errorCode: error?.code ?? 'unknown' }, 'Password reset request could not be processed');
    });
  });
}

export async function consumePasswordReset({ token, newPassword }) {
  const tokenHash = hashSecret(token);
  const resetRecord = await prisma.passwordResetToken.findUnique({ where: { tokenHash } });
  const now = new Date();
  if (!resetRecord || resetRecord.consumedAt || resetRecord.expiresAt <= now) return false;

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  return prisma.$transaction(async (transaction) => {
    const consumed = await transaction.passwordResetToken.updateMany({
      where: { id: resetRecord.id, consumedAt: null, expiresAt: { gt: now } },
      data: { consumedAt: now },
    });
    if (consumed.count !== 1) return false;
    await transaction.user.update({ where: { id: resetRecord.userId }, data: { passwordHash } });
    await transaction.session.deleteMany({ where: { userId: resetRecord.userId } });
    return true;
  });
}
