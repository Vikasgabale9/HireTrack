import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { stats } from '../controllers/dashboard.controller.js';

const router = Router();
router.get('/stats', protect, asyncHandler(stats));
export default router;
