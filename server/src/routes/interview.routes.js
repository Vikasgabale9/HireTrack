import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { interviewSchema, interviewUpdateSchema } from '../validators/interview.validator.js';
import { list, create, getById, update, remove } from '../controllers/interview.controller.js';

const router = Router();
router.use(protect);
router.get('/', asyncHandler(list));
router.post('/', validate(interviewSchema), asyncHandler(create));
router.get('/:id', asyncHandler(getById));
router.put('/:id', validate(interviewUpdateSchema), asyncHandler(update));
router.delete('/:id', asyncHandler(remove));
export default router;
