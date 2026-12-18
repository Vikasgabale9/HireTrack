import { z } from 'zod';
import { APPLICATION_STATUSES } from '../models/Application.js';

export const applicationSchema = z.object({
  company: z.string().trim().min(1).max(120),
  role: z.string().trim().min(1).max(120),
  location: z.string().trim().max(120).optional().default(''),
  status: z.enum(APPLICATION_STATUSES).optional().default('Applied'),
  appliedAt: z.coerce.date().optional(),
  jobUrl: z.string().trim().max(500).optional().default(''),
  jobDescription: z.string().max(10000).optional().default(''),
  notes: z.string().max(3000).optional().default(''),
  followUpDate: z.preprocess(
    value => value === '' || value === null ? null : value,
    z.coerce.date().nullable()
  ).optional().default(null),
  salaryRange: z.string().trim().max(100).optional().default(''),
  employmentType: z.string().trim().max(60).optional().default(''),
  recruiterName: z.string().trim().max(120).optional().default(''),
  recruiterEmail: z.union([z.string().trim().email().max(254), z.literal('')]).optional().default('')
});
