import mongoose from 'mongoose';

export const APPLICATION_STATUSES = [
  'Applied', 'Under Review', 'Interview', 'Offer', 'Rejected', 'Withdrawn'
];

const interviewSchema = new mongoose.Schema({
  round: { type: String, trim: true, maxlength: 100, default: 'Interview' },
  type: {
    type: String,
    enum: ['HR', 'Technical', 'Managerial', 'Coding Assessment', 'System Design', 'Other'],
    default: 'Other'
  },
  scheduledAt: { type: Date, required: true },
  interviewerName: { type: String, trim: true, maxlength: 120, default: '' },
  meetingLink: { type: String, trim: true, maxlength: 500, default: '' },
  status: {
    type: String,
    enum: ['Scheduled', 'Completed', 'Cancelled', 'Rescheduled'],
    default: 'Scheduled'
  },
  notes: { type: String, maxlength: 3000, default: '' },
  feedback: { type: String, maxlength: 3000, default: '' }
}, { timestamps: true });

const applicationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  company: { type: String, required: true, trim: true, maxlength: 120 },
  role: { type: String, required: true, trim: true, maxlength: 120 },
  location: { type: String, trim: true, maxlength: 120, default: '' },
  status: { type: String, enum: APPLICATION_STATUSES, default: 'Applied' },
  appliedAt: { type: Date, default: Date.now },
  jobUrl: { type: String, trim: true, maxlength: 500, default: '' },
  jobDescription: { type: String, maxlength: 10000, default: '' },
  notes: { type: String, maxlength: 3000, default: '' },
  followUpDate: { type: Date, default: null },
  salaryRange: { type: String, trim: true, maxlength: 100, default: '' },
  employmentType: { type: String, trim: true, maxlength: 60, default: '' },
  recruiterName: { type: String, trim: true, maxlength: 120, default: '' },
  recruiterEmail: { type: String, trim: true, lowercase: true, maxlength: 254, default: '' },
  interviews: { type: [interviewSchema], default: [] }
}, { timestamps: true });

applicationSchema.index({ user: 1, createdAt: -1 });
applicationSchema.index({ user: 1, status: 1 });
export default mongoose.model('Application', applicationSchema);
