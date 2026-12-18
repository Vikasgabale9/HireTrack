import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { z } from 'zod';
import { applicationSchema } from '../validators/application.validator.js';
import { list, create, getById, update, updateStatus, remove } from '../controllers/application.controller.js';

const router = Router();
router.use(protect);
router.get('/', asyncHandler(list));
router.post('/', validate(applicationSchema), asyncHandler(create));
router.get('/:id', asyncHandler(getById));
router.put('/:id', validate(applicationSchema.partial()), asyncHandler(update));
router.patch('/:id/status', validate(z.object({ status: z.enum(['Applied', 'Under Review', 'Interview', 'Offer', 'Rejected', 'Withdrawn']) })), asyncHandler(updateStatus));
router.delete('/:id', asyncHandler(remove));
export default router;
