import Application, { APPLICATION_STATUSES } from '../models/Application.js';

export async function getDashboardStats(userId) {
  const [grouped, applications] = await Promise.all([
    Application.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]),
    Application.find({ user: userId }).select('company role interviews')
  ]);

  const counts = Object.fromEntries(APPLICATION_STATUSES.map(status => [status, 0]));
  grouped.forEach(row => { counts[row._id] = row.count; });
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const now = new Date();

  const upcomingInterviews = applications.flatMap(application =>
    application.interviews
      .filter(interview => ['Scheduled', 'Rescheduled'].includes(interview.status) && new Date(interview.scheduledAt) >= now)
      .map(interview => ({
        ...interview.toObject(),
        application: { id: application.id, company: application.company, role: application.role }
      }))
  ).sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt)).slice(0, 5);

  const interviewCount = applications.reduce((sum, app) => sum + app.interviews.length, 0);
  return {
    total,
    interviews: counts.Interview,
    scheduledInterviews: upcomingInterviews.length,
    totalInterviewEvents: interviewCount,
    offers: counts.Offer,
    awaiting: counts.Applied + counts['Under Review'],
    rejected: counts.Rejected,
    byStatus: counts,
    upcomingInterviews
  };
}
