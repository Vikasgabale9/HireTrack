import { getInsights } from '../services/insight.service.js';

export async function overview(req, res) {
  const insights = await getInsights(req.user._id);
  res.json({ success: true, insights });
}
