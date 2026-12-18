import { getDashboardStats } from '../services/dashboard.service.js';

export async function stats(req, res) {
  const result = await getDashboardStats(req.user._id);
  res.json({ success: true, stats: result });
}
