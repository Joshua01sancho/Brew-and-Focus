import { Router } from 'express';
import { requireAuth, authenticate, requireCsrf } from '../../middleware/authenticate.js';
import { authRateLimit } from '../../middleware/auth-rate-limit.js';
import { validateRequest } from '../../middleware/validate-request.js';
import {
  changePassword,
  forgotPassword,
  login,
  logout,
  me,
  register,
  resetPassword,
} from '../../controllers/auth.controller.js';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '../../validation/auth.schemas.js';

export const authRouter = Router();
authRouter.use(authenticate);

authRouter.post('/register', authRateLimit({ limit: 5, windowMs: 60 * 60 * 1000 }), validateRequest(registerSchema), register);
authRouter.post('/login', authRateLimit({ limit: 10 }), validateRequest(loginSchema), login);
authRouter.post('/logout', requireAuth, requireCsrf, logout);
authRouter.get('/me', requireAuth, me);
authRouter.post('/password/change', requireAuth, requireCsrf, validateRequest(changePasswordSchema), changePassword);
authRouter.post('/password/forgot', requireCsrf, authRateLimit({ limit: 5 }), validateRequest(forgotPasswordSchema), forgotPassword);
authRouter.post('/password/reset', requireCsrf, authRateLimit({ limit: 10 }), validateRequest(resetPasswordSchema), resetPassword);
