import { z } from 'zod';
export const forgotPasswordSchema = z.object({ email: z.string().trim().email().max(254) });
export const verifyOtpSchema = z.object({ email: z.string().trim().email(), otp: z.string().regex(/^[0-9]{6,8}$/) });
export const resetPasswordSchema = z.object({
  email: z.string().trim().email(),
  resetToken: z.string().min(32).max(200),
  newPassword: z.string().min(8).max(72)
});
