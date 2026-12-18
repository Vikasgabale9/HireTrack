import mongoose from 'mongoose';
const passwordResetSchema = new mongoose.Schema({
  email: { type: String, required: true, lowercase: true, unique: true, index: true },
  otpHash: { type: String, required: true },
  otpSalt: { type: String, required: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
  attempts: { type: Number, default: 0 },
  verifiedAt: { type: Date, default: null },
  resetTokenHash: { type: String, default: null },
  resetTokenExpiresAt: { type: Date, default: null },
  lastSentAt: { type: Date, default: Date.now }
}, { timestamps: true });
export default mongoose.model('PasswordReset', passwordResetSchema);
