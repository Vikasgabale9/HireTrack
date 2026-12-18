import { requestPasswordReset, verifyPasswordResetOtp, resetPassword } from '../services/password-reset.service.js';
export async function forgotPassword(req, res) {
  const result = await requestPasswordReset(req.validated.body.email);
  res.json({ success: true, message: result.message });
}
export async function verifyResetOtp(req, res) {
  const result = await verifyPasswordResetOtp(req.validated.body.email, req.validated.body.otp);
  res.json({ success: true, ...result });
}
export async function completePasswordReset(req, res) {
  await resetPassword(req.validated.body.email, req.validated.body.resetToken, req.validated.body.newPassword);
  res.json({ success: true, message: 'Password reset successfully. Please sign in with your new password.' });
}
