import { registerUser, loginUser } from '../services/auth.service.js';

export async function register(req, res) {
  const result = await registerUser(req.validated.body);
  res.status(201).json({ success: true, ...result });
}

export async function login(req, res) {
  const result = await loginUser(req.validated.body);
  res.json({ success: true, ...result });
}

export function currentUser(req, res) {
  res.json({ success: true, user: { id: req.user.id, name: req.user.name, email: req.user.email, profilePhotoUrl: req.user.profilePhotoUrl || '' } });
}
