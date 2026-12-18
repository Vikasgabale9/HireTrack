import { updateProfile, changePassword } from '../services/user.service.js';
import User from '../models/User.js';
import { setProfilePhoto, removeProfilePhoto } from '../services/photo.service.js';

export async function profile(req, res) {
  const user = await User.findById(req.user.id).select('name email profilePhotoUrl');
  res.json({ success: true, user });
}
export async function update(req, res) {
  const user = await updateProfile(req.user.id, req.validated.body);
  res.json({ success: true, user });
}
export async function updatePassword(req, res) {
  await changePassword(req.user.id, req.validated.body);
  res.json({ success: true, message: 'Password updated successfully.' });
}
export async function uploadPhoto(req, res) {
  if (!req.file) return res.status(400).json({ success: false, message: 'Choose an image to upload.' });
  const result = await setProfilePhoto(req.user.id, req.file);
  res.json({ success: true, ...result });
}
export async function deletePhoto(req, res) {
  await removeProfilePhoto(req.user.id);
  res.json({ success: true, message: 'Profile photo removed.' });
}
