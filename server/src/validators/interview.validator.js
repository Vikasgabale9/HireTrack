import { z } from 'zod';

export const interviewSchema = z.object({
  applicationId: z.string().min(1),
  round: z.string().trim().min(1).max(100).optional().default('Interview'),
  type: z.enum(['HR', 'Technical', 'Managerial', 'Coding Assessment', 'System Design', 'Other']).optional().default('Other'),
  scheduledAt: z.coerce.date(),
  interviewerName: z.string().trim().max(120).optional().default(''),
  meetingLink: z.string().trim().max(500).optional().default(''),
  status: z.enum(['Scheduled', 'Completed', 'Cancelled', 'Rescheduled']).optional().default('Scheduled'),
  notes: z.string().max(3000).optional().default(''),
  feedback: z.string().max(3000).optional().default('')
});

export const interviewUpdateSchema = interviewSchema.omit({ applicationId: true }).partial();
