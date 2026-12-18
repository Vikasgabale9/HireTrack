import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { overview } from '../controllers/insight.controller.js';

const router = Router();
router.get('/overview', protect, asyncHandler(overview));
export default router;
