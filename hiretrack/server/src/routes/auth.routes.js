import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router = Router();
const registerSchema = z.object({ name: z.string().trim().min(2).max(80), email: z.string().trim().email().max(254), password: z.string().min(8).max(72) });
const loginSchema = z.object({ email: z.string().trim().email(), password: z.string().min(1).max(72) });
const makeToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
router.post('/register', asyncHandler(async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message || 'Invalid input.' });
  const { name, email, password } = parsed.data;
  if (await User.exists({ email: email.toLowerCase() })) return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 12) });
  res.status(201).json({ success: true, token: makeToken(user.id), user: { id: user.id, name: user.name, email: user.email } });
}));
router.post('/login', asyncHandler(async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: 'Enter a valid email and password.' });
  const user = await User.findOne({ email: parsed.data.email.toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(parsed.data.password, user.password))) return res.status(401).json({ success: false, message: 'Email or password is incorrect.' });
  res.json({ success: true, token: makeToken(user.id), user: { id: user.id, name: user.name, email: user.email } });
}));
router.get('/me', protect, (req, res) => res.json({ success: true, user: req.user }));
export default router;
