import Application, { APPLICATION_STATUSES } from '../models/Application.js';

const notFound = () => {
  const error = new Error('Application not found.');
  error.status = 404;
  return error;
};

export async function listApplications(userId, filters = {}) {
  const query = { user: userId };
  const { status, search } = filters;

  if (status && APPLICATION_STATUSES.includes(status)) query.status = status;
  if (typeof search === 'string' && search.trim()) {
    const safeSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.$or = ['company', 'role', 'location'].map(field => ({
      [field]: { $regex: safeSearch, $options: 'i' }
    }));
  }

  return Application.find(query).sort({ appliedAt: -1, createdAt: -1 });
}

export async function createApplication(userId, data) {
  return Application.create({ ...data, user: userId });
}

export async function getApplication(userId, applicationId) {
  const application = await Application.findOne({ _id: applicationId, user: userId });
  if (!application) throw notFound();
  return application;
}

export async function updateApplication(userId, applicationId, data) {
  const application = await Application.findOneAndUpdate(
    { _id: applicationId, user: userId },
    data,
    { new: true, runValidators: true }
  );
  if (!application) throw notFound();
  return application;
}

export async function deleteApplication(userId, applicationId) {
  const application = await Application.findOneAndDelete({ _id: applicationId, user: userId });
  if (!application) throw notFound();
  return application;
}

export async function updateApplicationStatus(userId, applicationId, status) {
  return updateApplication(userId, applicationId, { status });
}
