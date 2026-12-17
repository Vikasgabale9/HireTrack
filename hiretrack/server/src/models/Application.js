import mongoose from 'mongoose';
export const APPLICATION_STATUSES = ['Applied', 'Under Review', 'Interview', 'Offer', 'Rejected'];
const applicationSchema = new mongoose.Schema({ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }, company: { type: String, required: true, trim: true, maxlength: 120 }, role: { type: String, required: true, trim: true, maxlength: 120 }, location: { type: String, trim: true, maxlength: 120, default: '' }, status: { type: String, enum: APPLICATION_STATUSES, default: 'Applied' }, appliedAt: { type: Date, default: Date.now }, jobUrl: { type: String, trim: true, maxlength: 500, default: '' }, notes: { type: String, maxlength: 3000, default: '' }, followUpDate: { type: Date, default: null } }, { timestamps: true });
applicationSchema.index({ user: 1, createdAt: -1 });
export default mongoose.model('Application', applicationSchema);
