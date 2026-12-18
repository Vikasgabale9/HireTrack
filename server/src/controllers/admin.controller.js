import crypto from 'node:crypto';
import { verifyAdminCredentials, getAdminOverview, listAdminUsers, listAdminApplications, getAdminUserDetail, getAdminApplicationDetail, toggleUserActive } from '../services/admin.service.js';
export function loginPage(req, res) {
  req.session.csrfToken ||= crypto.randomBytes(32).toString('hex');
  res.render('admin/login', { csrfToken: req.session.csrfToken, error: null });
}
export async function login(req, res, next) {
  try {
    const admin = await verifyAdminCredentials(String(req.body.email || ''), String(req.body.password || ''));
    if (!admin) {
      req.session.csrfToken = crypto.randomBytes(32).toString('hex');
      return res.status(401).render('admin/login', { csrfToken: req.session.csrfToken, error: 'Invalid admin email or password.' });
    }
    req.session.regenerate(error => {
      if (error) return next(error);
      req.session.adminId = admin.id;
      req.session.adminEmail = admin.email;
      req.session.csrfToken = crypto.randomBytes(32).toString('hex');
      res.redirect('/admin');
    });
  } catch (error) { next(error); }
}
export async function dashboard(req, res) {
  res.render('admin/dashboard', { ...(await getAdminOverview()), csrfToken: req.session.csrfToken, adminEmail: req.session.adminEmail });
}
export async function users(req, res) {
  const q = String(req.query.q || '');
  const page = Math.max(1, Number.parseInt(req.query.page || '1', 10) || 1);
  const result = await listAdminUsers(q, page);
  res.render('admin/users', { ...result, users: result.items, q, previousPage: Math.max(1, page - 1), nextPage: Math.min(result.pages, page + 1), csrfToken: req.session.csrfToken, adminEmail: req.session.adminEmail });
}
export async function userDetail(req, res) {
  const result = await getAdminUserDetail(req.params.id);
  if (!result) return res.status(404).render('admin/not-found', { message: 'User not found.' });
  res.render('admin/user-detail', { ...result, csrfToken: req.session.csrfToken, adminEmail: req.session.adminEmail });
}
export async function applications(req, res) {
  const q = String(req.query.q || '');
  const page = Math.max(1, Number.parseInt(req.query.page || '1', 10) || 1);
  const result = await listAdminApplications(q, page);
  res.render('admin/applications', { ...result, applications: result.items, q, previousPage: Math.max(1, page - 1), nextPage: Math.min(result.pages, page + 1), csrfToken: req.session.csrfToken, adminEmail: req.session.adminEmail });
}
export async function applicationDetail(req, res) {
  const application = await getAdminApplicationDetail(req.params.id);
  if (!application) return res.status(404).render('admin/not-found', { message: 'Application not found.' });
  res.render('admin/application-detail', { application, csrfToken: req.session.csrfToken, adminEmail: req.session.adminEmail });
}
export async function toggleUser(req, res) {
  await toggleUserActive(req.params.id);
  res.redirect('/admin/users');
}
export function logout(req, res) {
  req.session.destroy(() => res.clearCookie('hiretrack_admin.sid', { path: '/admin' }).redirect('/admin/login'));
}
