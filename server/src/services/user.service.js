import bcrypt from 'bcryptjs';
import User from '../models/User.js';
export async function updateProfile(userId, data) {
  if (data.email) {
    data.email = data.email.toLowerCase();
    const duplicate = await User.exists({ email: data.email, _id: { $ne: userId } });
    if (duplicate) { const error = new Error('That email is already in use.'); error.status = 409; throw error; }
  }
  const user = await User.findByIdAndUpdate(userId, data, { new: true, runValidators: true }).select('name email profilePhotoUrl');
  if (!user) { const error = new Error('User not found.'); error.status = 404; throw error; }
  return user;
}
export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+password');
  if (!user || !(await bcrypt.compare(currentPassword, user.password))) { const error = new Error('Current password is incorrect.'); error.status = 400; throw error; }
  user.password = await bcrypt.hash(newPassword, 12);
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  await user.save();
}
