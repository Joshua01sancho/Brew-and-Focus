import 'dotenv/config';
import { z } from 'zod';

const originList = z
  .string()
  .default('http://127.0.0.1:4173,http://localhost:4173')
  .transform((value) => value.split(',').map((origin) => origin.trim()).filter(Boolean))
  .pipe(z.array(z.string().url().transform((origin) => new URL(origin).origin)));

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  DATABASE_URL: z.string().url(),
  CORS_ORIGINS: originList,
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  const invalidKeys = parsed.error.issues.map((issue) => issue.path.join('.')).filter(Boolean);
  throw new Error(`Invalid environment configuration. Check: ${[...new Set(invalidKeys)].join(', ')}`);
}

export const env = Object.freeze(parsed.data);
