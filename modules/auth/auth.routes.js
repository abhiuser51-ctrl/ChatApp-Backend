import { Router } from 'express';
import {
  register,
  login,
  loginFlowTask,
  syncUser,
  refresh,
  logout,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
  getMe,
  updatePreferences,
  updateAvatar,
  searchUsers,
  getFlowTaskUsers,
} from './auth.controller.js';
import { protect } from './auth.middleware.js';
import { refreshLimiter, passwordResetLimiter } from '../../middleware/rateLimiter.js';
import { validate } from '../../middleware/validate.js';
import { uploadSingle, handleMulterError } from '../../middleware/upload.js';
import {
  registerSchema,
  loginSchema,
  loginFlowTaskSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../../middleware/schemas.js';

const router = Router();

/**
 * Auth Routes
 *
 * ── Public (No auth required) ──────────────────────────────────────────
 * POST   /register             — Register native user
 * POST   /login                — Login with email/password
 * POST   /login/flowtask       — Login with FlowTask JWT
 * POST   /sync                 — Legacy: Sync user from FlowTask JWT
 * POST   /refresh              — Refresh access token
 * GET    /verify-email         — Verify email (via link)
 * POST   /resend-verification  — Resend verification email
 * POST   /forgot-password      — Request password reset
 * POST   /reset-password       — Reset password with token
 *
 * ── Protected (Auth required) ──────────────────────────────────────────
 * GET    /me                   — Get current user
 * PUT    /preferences          — Update chat preferences
 * POST   /logout               — Logout (revoke refresh token)
 */

// Public auth routes (rate-limited)
router.post('/register', validate({ body: registerSchema }), register);
router.post('/login', validate({ body: loginSchema }), login);
router.post('/login/flowtask', validate({ body: loginFlowTaskSchema }), loginFlowTask);
router.post('/sync', syncUser);
router.post('/refresh', refreshLimiter, validate({ body: refreshTokenSchema }), refresh);

// Email verification
router.get('/verify-email', verifyEmail);
router.post('/resend-verification', resendVerification);

// Password reset
router.post('/forgot-password', passwordResetLimiter, validate({ body: forgotPasswordSchema }), forgotPassword);
router.post('/reset-password', passwordResetLimiter, validate({ body: resetPasswordSchema }), resetPassword);

// Protected routes
router.get('/me', protect, getMe);
router.put('/preferences', protect, updatePreferences);
router.post('/avatar', protect, uploadSingle, handleMulterError, updateAvatar);
// Logout doesn't require valid access token - user might be logged out already
// It accepts refresh token from body to revoke it
router.post('/logout', logout);

// User search (protected)
router.get('/users/search', protect, searchUsers);
router.get('/users/flowtask', protect, getFlowTaskUsers);

export default router;
