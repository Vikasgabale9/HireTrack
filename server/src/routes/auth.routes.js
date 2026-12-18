import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { registerSchema, loginSchema } from '../validators/auth.validator.js';
import { register, login, currentUser } from '../controllers/auth.controller.js';
import { forgotPassword, verifyResetOtp, completePasswordReset } from '../controllers/password-reset.controller.js';
import { forgotPasswordSchema, verifyOtpSchema, resetPasswordSchema } from '../validators/password-reset.validator.js';

const router = Router();
const recoveryLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: true, legacyHeaders: false, message: { success: false, message: 'Too many password recovery attempts. Try again later.' } });
router.post('/register', validate(registerSchema), asyncHandler(register));
router.post('/login', validate(loginSchema), asyncHandler(login));
router.post('/forgot-password', recoveryLimiter, validate(forgotPasswordSchema), asyncHandler(forgotPassword));
router.post('/verify-reset-otp', recoveryLimiter, validate(verifyOtpSchema), asyncHandler(verifyResetOtp));
router.post('/reset-password', recoveryLimiter, validate(resetPasswordSchema), asyncHandler(completePasswordReset));
router.get('/me', protect, currentUser);
export default router;
