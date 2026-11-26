import { z } from 'zod';

const email = z.string().trim().toLowerCase().pipe(z.email().max(320));
const password = z.string()
  .min(12, 'Password must contain at least 12 characters.')
  .refine((value) => Buffer.byteLength(value, 'utf8') <= 72, 'Password must not exceed 72 UTF-8 bytes.');
const loginPassword = z.string()
  .min(1)
  .refine((value) => Buffer.byteLength(value, 'utf8') <= 72, 'Password is invalid.');
const resetToken = z.string().regex(/^[A-Za-z0-9_-]{43}$/, 'Reset token is invalid.');

export const registerSchema = z.object({
  body: z.object({ email, password }),
});

export const loginSchema = z.object({
  body: z.object({
    email,
    password: loginPassword,
  }),
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1).max(256),
    newPassword: password,
  }),
});

export const forgotPasswordSchema = z.object({
  body: z.object({ email }),
});

export const resetPasswordSchema = z.object({
  body: z.object({ token: resetToken, newPassword: password }),
});
