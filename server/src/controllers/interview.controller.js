import {
  listInterviews, createInterview, getInterview, updateInterview, deleteInterview
} from '../services/interview.service.js';

export async function list(req, res) {
  const interviews = await listInterviews(req.user.id, req.query);
  res.json({ success: true, interviews });
}

export async function create(req, res) {
  const interview = await createInterview(req.user.id, req.validated.body);
  res.status(201).json({ success: true, interview });
}

export async function getById(req, res) {
  const interview = await getInterview(req.user.id, req.params.id);
  res.json({ success: true, interview });
}

export async function update(req, res) {
  const interview = await updateInterview(req.user.id, req.params.id, req.validated.body);
  res.json({ success: true, interview });
}

export async function remove(req, res) {
  await deleteInterview(req.user.id, req.params.id);
  res.json({ success: true, message: 'Interview deleted.' });
}
