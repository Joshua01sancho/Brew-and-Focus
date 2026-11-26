import cors from 'cors';
import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { HttpError } from './errors/http-error.js';
import { errorHandler } from './middleware/error-handler.js';
import { notFound } from './middleware/not-found.js';
import { requestLogger } from './middleware/request-logger.js';
import { apiV1Router } from './routes/v1/index.js';

export const app = express();

app.disable('x-powered-by');
app.use(requestLogger);
app.use(helmet());
app.use(cors({
  credentials: true,
  origin(origin, callback) {
    if (!origin || env.CORS_ORIGINS.includes(origin)) {
      return callback(null, true);
    }
    return callback(new HttpError(403, 'CORS_ORIGIN_DENIED', 'This origin is not allowed.'));
  },
}));
app.use(cookieParser());
app.use(express.json({ limit: '100kb' }));
app.use('/api/v1', apiV1Router);
app.use(notFound);
app.use(errorHandler);
