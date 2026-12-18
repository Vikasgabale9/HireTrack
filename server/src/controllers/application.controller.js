import {
  listApplications, createApplication, getApplication,
  updateApplication, updateApplicationStatus, deleteApplication
} from '../services/application.service.js';

export async function list(req, res) {
  const applications = await listApplications(req.user.id, req.query);
  res.json({ success: true, applications });
}

export async function create(req, res) {
  const application = await createApplication(req.user.id, req.validated.body);
  res.status(201).json({ success: true, application });
}

export async function getById(req, res) {
  const application = await getApplication(req.user.id, req.params.id);
  res.json({ success: true, application });
}

export async function update(req, res) {
  const application = await updateApplication(req.user.id, req.params.id, req.validated.body);
  res.json({ success: true, application });
}

export async function updateStatus(req, res) {
  const application = await updateApplicationStatus(req.user.id, req.params.id, req.validated.body.status);
  res.json({ success: true, application });
}

export async function remove(req, res) {
  await deleteApplication(req.user.id, req.params.id);
  res.json({ success: true, message: 'Application deleted.' });
}
