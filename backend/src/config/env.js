import 'dotenv/config';
import { z } from 'zod';

const originList = z
  .string()
  .default('http://127.0.0.1:4173,http://localhost:4173')
  .transform((value) => value.split(',').map((origin) => origin.trim()).filter(Boolean))
  .pipe(z.array(z.string().url().transform((origin) => new URL(origin).origin)));

const optionalText = z.preprocess(
  (value) => typeof value === 'string' && value.trim() === '' ? undefined : value,
  z.string().trim().min(1).optional(),
);
const optionalPort = z.preprocess(
  (value) => value === '' || value === undefined ? undefined : Number(value),
  z.number().int().min(1).max(65535).optional(),
);

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  ENABLE_DEV_PAYMENTS: z.enum(['true', 'false']).default('false').transform((value) => value === 'true'),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  DATABASE_URL: z.string().url(),
  CORS_ORIGINS: originList,
  SMTP_HOST: optionalText,
  SMTP_PORT: optionalPort,
  SMTP_USER: optionalText,
  SMTP_PASSWORD: optionalText,
  SMTP_FROM: optionalText,
  PASSWORD_RESET_URL: z.preprocess(
    (value) => typeof value === 'string' && value.trim() === '' ? undefined : value,
    z.string().url().optional(),
  ),
}).superRefine((value, context) => {
  const mailKeys = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASSWORD', 'SMTP_FROM', 'PASSWORD_RESET_URL'];
  const hasMailSetting = mailKeys.some((key) => value[key] !== undefined);
  const allMailSettingsPresent = mailKeys.every((key) => value[key] !== undefined);
  if (hasMailSetting && !allMailSettingsPresent) {
    context.addIssue({
      code: 'custom',
      path: ['SMTP_HOST'],
      message: 'Configure all SMTP and PASSWORD_RESET_URL settings together, or leave them all blank.',
    });
  }
  if (value.NODE_ENV === 'production' && value.ENABLE_DEV_PAYMENTS) {
    context.addIssue({ code: 'custom', path: ['ENABLE_DEV_PAYMENTS'], message: 'Development payment simulation cannot be enabled in production.' });
  }
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  const invalidKeys = parsed.error.issues.map((issue) => issue.path.join('.')).filter(Boolean);
  throw new Error(`Invalid environment configuration. Check: ${[...new Set(invalidKeys)].join(', ')}`);
}

export const env = Object.freeze({
  ...parsed.data,
  smtpConfigured: Boolean(parsed.data.SMTP_HOST),
});
