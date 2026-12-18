import bcrypt from 'bcryptjs';
import Admin from '../models/Admin.js';
import User from '../models/User.js';
import Application from '../models/Application.js';

export async function ensureAdminAccount() {
  const email = (process.env.ADMIN_EMAIL || 'admin@hiretrack.com').toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (email !== 'admin@hiretrack.com') throw new Error('ADMIN_EMAIL must be admin@hiretrack.com.');
  if (!password || password === 'REPLACE_WITH_MY_ADMIN_PASSWORD' || password.length < 12) {
    throw new Error('Set ADMIN_PASSWORD in server/.env to a strong password of at least 12 characters.');
  }
  const existing = await Admin.findOne({ email });
  if (!existing) await Admin.create({ email, password: await bcrypt.hash(password, 12) });
  // Deliberately do not overwrite an existing admin password on startup.
}
export async function verifyAdminCredentials(email, password) {
  const admin = await Admin.findOne({ email: email.toLowerCase() }).select('+password');
  if (!admin || admin.email !== 'admin@hiretrack.com' || !(await bcrypt.compare(password, admin.password))) return null;
  return admin;
}
export async function getAdminOverview() {
  const [users, applications, recentUsers, recentApplications, statusGroups] = await Promise.all([
    User.countDocuments(), Application.countDocuments(),
    User.find().select('name email createdAt isActive').sort({ createdAt: -1 }).limit(8).lean(),
    Application.find().select('company role status appliedAt user').populate('user', 'name email').sort({ createdAt: -1 }).limit(8).lean(),
    Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }, { $sort: { count: -1 } }])
  ]);
  const interviews = await Application.aggregate([{ $unwind: '$interviews' }, { $count: 'total' }]);
  return { users, applications, interviews: interviews[0]?.total || 0, recentUsers, recentApplications, statusGroups };
}
export async function listAdminUsers(search = '', page = 1, limit = 25) {
  const filter = search ? { $or: [{ name: new RegExp(escapeRegex(search), 'i') }, { email: new RegExp(escapeRegex(search), 'i') }] } : {};
  const [items, total] = await Promise.all([
    User.find(filter).select('name email isActive createdAt').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    User.countDocuments(filter)
  ]);
  return { items, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}
export async function listAdminApplications(search = '', page = 1, limit = 25) {
  const filter = search ? { $or: [{ company: new RegExp(escapeRegex(search), 'i') }, { role: new RegExp(escapeRegex(search), 'i') }] } : {};
  const [items, total] = await Promise.all([
    Application.find(filter).populate('user', 'name email').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Application.countDocuments(filter)
  ]);
  return { items, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}
export async function getAdminUserDetail(id) {
  const user = await User.findById(id).select('name email isActive createdAt profilePhotoUrl').lean();
  if (!user) return null;
  const applications = await Application.find({ user: id }).sort({ createdAt: -1 }).lean();
  return { user, applications };
}
export async function getAdminApplicationDetail(id) {
  return Application.findById(id).populate('user', 'name email').lean();
}
export async function toggleUserActive(id) {
  const user = await User.findById(id);
  if (!user) return false;
  user.isActive = !user.isActive;
  await user.save();
  return true;
}
function escapeRegex(value) { return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
