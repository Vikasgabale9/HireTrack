import { Router } from 'express';
import Application, { APPLICATION_STATUSES } from '../models/Application.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router = Router();
router.get('/stats', protect, asyncHandler(async (req, res) => {
  const grouped = await Application.aggregate([{ $match: { user: req.user._id } }, { $group: { _id: '$status', count: { $sum: 1 } } }]);
  const counts = Object.fromEntries(APPLICATION_STATUSES.map(s => [s, 0]));
  grouped.forEach(row => { counts[row._id] = row.count; });
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  res.json({ success: true, stats: { total, interviews: counts.Interview, offers: counts.Offer, awaiting: counts.Applied + counts['Under Review'], rejected: counts.Rejected, byStatus: counts } });
}));
export default router;
