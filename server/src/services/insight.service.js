import Application, { APPLICATION_STATUSES } from '../models/Application.js';

export async function getInsights(userId) {
  const match = { user: userId };
  const [grouped, monthly, topCompanies, interviewRows] = await Promise.all([
    Application.aggregate([
      { $match: match },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]),
    Application.aggregate([
      { $match: match },
      { $group: {
        _id: { year: { $year: '$appliedAt' }, month: { $month: '$appliedAt' } },
        count: { $sum: 1 }
      } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 }
    ]),
    Application.aggregate([
      { $match: match },
      { $group: { _id: '$company', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $limit: 5 }
    ]),
    Application.aggregate([
      { $match: match },
      { $unwind: { path: '$interviews', preserveNullAndEmptyArrays: false } },
      { $group: { _id: '$interviews.status', count: { $sum: 1 } } }
    ])
  ]);

  const byStatus = Object.fromEntries(APPLICATION_STATUSES.map(status => [status, 0]));
  grouped.forEach(row => { byStatus[row._id] = row.count; });
  const total = Object.values(byStatus).reduce((sum, count) => sum + count, 0);
  const interviewCount = interviewRows.reduce((sum, row) => sum + row.count, 0);
  const interviewApplications = byStatus.Interview + byStatus.Offer;
  const percentage = value => total ? Number(((value / total) * 100).toFixed(1)) : 0;

  return {
    totalApplications: total,
    byStatus,
    conversionRates: {
      interview: percentage(interviewApplications),
      offer: percentage(byStatus.Offer),
      rejection: percentage(byStatus.Rejected)
    },
    monthlyApplications: monthly.map(row => ({
      year: row._id.year,
      month: row._id.month,
      count: row.count
    })),
    topCompanies: topCompanies.map(row => ({ company: row._id, count: row.count })),
    interviews: {
      total: interviewCount,
      byStatus: Object.fromEntries(interviewRows.map(row => [row._id, row.count]))
    }
  };
}
