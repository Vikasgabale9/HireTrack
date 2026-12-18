import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import PasswordReset from '../models/PasswordReset.js';
import { sendPasswordResetOtp } from './email.service.js';

const hash = value => crypto.createHmac('sha256', process.env.JWT_SECRET).update(value).digest('hex');
const safeEqual = (a, b) => { const left = Buffer.from(a); const right = Buffer.from(b || ''); return left.length === right.length && crypto.timingSafeEqual(left, right); };
const otpLength = () => { const value = Number(process.env.OTP_LENGTH || 6); return Number.isInteger(value) && value >= 6 && value <= 8 ? value : 6; };
const expiryMs = () => { const value = Number(process.env.OTP_EXPIRY_MINUTES || 5); return (Number.isFinite(value) && value >= 1 && value <= 15 ? value : 5) * 60 * 1000; };
const cooldownMs = 60 * 1000;
const genericMessage = 'If an account exists for that email, a verification code has been sent.';

export async function requestPasswordReset(rawEmail) {
  const email = rawEmail.toLowerCase().trim();
  if (email === 'admin@hiretrack.com') return { message: genericMessage };
  const user = await User.findOne({ email, $or: [{ isActive: true }, { isActive: { $exists: false } }] }).select('_id email');
  if (!user) return { message: genericMessage };
  const existing = await PasswordReset.findOne({ email });
  if (existing && Date.now() - existing.lastSentAt.getTime() < cooldownMs) {
    return { message: genericMessage };
  }
  const otp = crypto.randomInt(0, 10 ** otpLength()).toString().padStart(otpLength(), '0');
  const salt = crypto.randomBytes(16).toString('hex');
  const record = await PasswordReset.findOneAndUpdate(
    { email },
    { email, otpSalt: salt, otpHash: hash(`${salt}:${otp}`), expiresAt: new Date(Date.now() + expiryMs()), attempts: 0, verifiedAt: null, resetTokenHash: null, resetTokenExpiresAt: null, lastSentAt: new Date() },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  try {
    await sendPasswordResetOtp(email, otp);
  } catch (error) {
    await PasswordReset.deleteOne({ _id: record._id });
    const failure = new Error('Password reset email could not be sent. Check SMTP configuration and try again later.');
    failure.status = 503;
    throw failure;
  }
  return { message: genericMessage };
}

export async function verifyPasswordResetOtp(rawEmail, otp) {
  const email = rawEmail.toLowerCase().trim();
  if (email === 'admin@hiretrack.com') { const error = new Error('The verification code is invalid or expired.'); error.status = 400; throw error; }
  const record = await PasswordReset.findOne({ email });
  const invalid = () => { const error = new Error('The verification code is invalid or expired.'); error.status = 400; return error; };
  if (!record || record.verifiedAt || record.expiresAt <= new Date() || record.attempts >= 5 || !/^[0-9]{6,8}$/.test(otp)) throw invalid();
  if (!safeEqual(hash(`${record.otpSalt}:${otp}`), record.otpHash)) {
    record.attempts += 1;
    await record.save();
    throw invalid();
  }
  const resetToken = crypto.randomBytes(32).toString('hex');
  record.verifiedAt = new Date();
  record.otpHash = hash(crypto.randomBytes(32).toString('hex'));
  record.resetTokenHash = hash(resetToken);
  record.resetTokenExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
  record.expiresAt = record.resetTokenExpiresAt;
  await record.save();
  return { resetToken, message: 'Code verified. You can now choose a new password.' };
}

export async function resetPassword(rawEmail, resetToken, newPassword) {
  const email = rawEmail.toLowerCase().trim();
  if (email === 'admin@hiretrack.com') { const error = new Error('Password reset is unavailable for this account.'); error.status = 403; throw error; }
  const record = await PasswordReset.findOne({ email });
  if (!record || !record.verifiedAt || !record.resetTokenHash || record.resetTokenExpiresAt <= new Date() || !safeEqual(hash(resetToken), record.resetTokenHash)) {
    const error = new Error('Password reset session is invalid or expired. Request a new code.');
    error.status = 400;
    throw error;
  }
  const user = await User.findOne({ email }).select('+password');
  if (!user) { await PasswordReset.deleteOne({ _id: record._id }); const error = new Error('Unable to reset password.'); error.status = 400; throw error; }
  user.password = await bcrypt.hash(newPassword, 12);
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  await user.save();
  await PasswordReset.deleteOne({ _id: record._id });
}
