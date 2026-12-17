import { Router } from 'express';
import { z } from 'zod';
import Application, { APPLICATION_STATUSES } from '../models/Application.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router = Router();
router.use(protect);
const schema = z.object({
  company: z.string().trim().min(1).max(120), role: z.string().trim().min(1).max(120),
  location: z.string().trim().max(120).optional().default(''),
  status: z.enum(APPLICATION_STATUSES).optional().default('Applied'),
  appliedAt: z.coerce.date().optional(), jobUrl: z.string().trim().max(500).optional().default(''),
  notes: z.string().max(3000).optional().default(''),
  followUpDate: z.preprocess(value => value === '' || value === null ? null : value, z.coerce.date().nullable()).optional().default(null)
});
router.get('/', asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const query = { user: req.user.id };
  if (status && APPLICATION_STATUSES.includes(status)) query.status = status;
  if (search?.trim()) {
    const safeSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.$or = ['company', 'role', 'location'].map(k => ({ [k]: { $regex: safeSearch, $options: 'i' } }));
  }
  const items = await Application.find(query).sort({ appliedAt: -1, createdAt: -1 });
  res.json({ success: true, applications: items });
}));
router.post('/', asyncHandler(async (req, res) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message || 'Invalid application.' });
  const item = await Application.create({ ...parsed.data, user: req.user.id });
  res.status(201).json({ success: true, application: item });
}));
router.get('/:id', asyncHandler(async (req, res) => {
  const item = await Application.findOne({ _id: req.params.id, user: req.user.id });
  if (!item) return res.status(404).json({ success: false, message: 'Application not found.' });
  res.json({ success: true, application: item });
}));
router.put('/:id', asyncHandler(async (req, res) => {
  const parsed = schema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message || 'Invalid application.' });
  const item = await Application.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, parsed.data, { new: true, runValidators: true });
  if (!item) return res.status(404).json({ success: false, message: 'Application not found.' });
  res.json({ success: true, application: item });
}));
router.delete('/:id', asyncHandler(async (req, res) => {
  const item = await Application.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!item) return res.status(404).json({ success: false, message: 'Application not found.' });
  res.json({ success: true, message: 'Application deleted.' });
}));
export default router;
