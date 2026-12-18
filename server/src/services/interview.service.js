import Application from '../models/Application.js';

function notFound() {
  const error = new Error('Interview not found.');
  error.status = 404;
  return error;
}

async function findOwnedApplication(userId, applicationId) {
  const application = await Application.findOne({ _id: applicationId, user: userId });
  if (!application) {
    const error = new Error('Application not found.');
    error.status = 404;
    throw error;
  }
  return application;
}

export async function listInterviews(userId, filters = {}) {
  const applications = await Application.find({ user: userId })
    .select('company role interviews')
    .sort({ 'interviews.scheduledAt': 1 });

  return applications.flatMap(application =>
    application.interviews.map(interview => ({
      ...interview.toObject(),
      application: {
        id: application.id,
        company: application.company,
        role: application.role
      }
    }))
  ).filter(interview => !filters.status || interview.status === filters.status)
   .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));
}

export async function createInterview(userId, data) {
  const application = await findOwnedApplication(userId, data.applicationId);
  application.interviews.push({
    round: data.round,
    type: data.type,
    scheduledAt: data.scheduledAt,
    interviewerName: data.interviewerName,
    meetingLink: data.meetingLink,
    status: data.status,
    notes: data.notes,
    feedback: data.feedback
  });
  await application.save();
  const interview = application.interviews[application.interviews.length - 1];
  return {
    ...interview.toObject(),
    application: { id: application.id, company: application.company, role: application.role }
  };
}


export async function getInterview(userId, interviewId) {
  const application = await Application.findOne({ user: userId, 'interviews._id': interviewId });
  if (!application) throw notFound();
  const interview = application.interviews.id(interviewId);
  return {
    ...interview.toObject(),
    application: { id: application.id, company: application.company, role: application.role }
  };
}

export async function updateInterview(userId, interviewId, data) {
  const application = await Application.findOne({ user: userId, 'interviews._id': interviewId });
  if (!application) throw notFound();
  const interview = application.interviews.id(interviewId);
  Object.assign(interview, data);
  await application.save();
  return {
    ...interview.toObject(),
    application: { id: application.id, company: application.company, role: application.role }
  };
}

export async function deleteInterview(userId, interviewId) {
  const application = await Application.findOne({ user: userId, 'interviews._id': interviewId });
  if (!application) throw notFound();
  application.interviews.pull(interviewId);
  await application.save();
}
