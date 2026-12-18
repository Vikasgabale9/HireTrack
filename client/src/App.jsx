import { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, NavLink, Outlet, useNavigate, useLocation, useParams } from 'react-router-dom';
import {
  BriefcaseBusiness, LayoutDashboard, CalendarDays, ChartNoAxesCombined, UserRound,
  Settings, LogOut, RefreshCw, Plus, Search, Pencil, Trash2, X, Menu, ExternalLink, Eye, EyeOff, Camera
} from 'lucide-react';
import api, { errorMessage } from './api';
import { AuthProvider, useAuth } from './context/AuthContext';

const STATUSES = ['Applied', 'Under Review', 'Interview', 'Offer', 'Rejected', 'Withdrawn'];
const INTERVIEW_STATUSES = ['Scheduled', 'Completed', 'Cancelled', 'Rescheduled'];
const TYPES = ['HR', 'Technical', 'Managerial', 'Coding Assessment', 'System Design', 'Other'];
const dateLabel = value => value ? new Date(value).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const dateTimeLabel = value => value ? new Date(value).toLocaleString() : '—';

function ProtectedRoute() {
  const { token } = useAuth();
  return token ? <Outlet /> : <Navigate to="/login" replace />;
}

function App() {
  return <BrowserRouter><AuthProvider><Routes>
    <Route path="/login" element={<AuthPage mode="login" />} />
    <Route path="/register" element={<AuthPage mode="register" />} />
    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    <Route element={<ProtectedRoute />}>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/applications" element={<ApplicationsPage />} />
        <Route path="/applications/new" element={<ApplicationsPage createOnLoad />} />
        <Route path="/applications/:id" element={<ApplicationDetailsPage />} />
        <Route path="/applications/:id/edit" element={<ApplicationsPage />} />
        <Route path="/interviews" element={<InterviewsPage />} />
        <Route path="/insights" element={<InsightsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes></AuthProvider></BrowserRouter>;
}

function AuthPage({ mode }) {
  const { token, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  useEffect(() => { if (token) navigate('/dashboard', { replace: true }); }, [token, navigate]);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const { data } = await api.post(endpoint, form);
      login(data); navigate('/dashboard', { replace: true });
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  return <div className="auth-screen"><div className="auth-card">
    <Brand /><p className="eyebrow">YOUR CAREER, IN FOCUS</p>
    <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
    <p className="subheading">{mode === 'login' ? 'Sign in to manage your job search.' : 'Organize every opportunity in one place.'}</p>
    <form className="auth-form" onSubmit={submit}>
      {mode === 'register' && <label>Full name<input required minLength="2" maxLength="80" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>}
      <label>Email address<input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
      <label>Password<div className="password-control"><input type={showPassword ? 'text' : 'password'} required minLength="8" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(v => !v)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
      {mode === 'login' && <button type="button" className="forgot-link" onClick={() => navigate('/forgot-password')}>Forgot password?</button>}
      {error && <p className="form-error">{error}</p>}
      <button className="primary-button auth-submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
    </form>
    <p className="auth-switch">{mode === 'login' ? 'New to HireTrack?' : 'Already have an account?'} <button onClick={() => navigate(mode === 'login' ? '/register' : '/login')}>{mode === 'login' ? 'Create account' : 'Sign in'}</button></p>
    <p className="auth-footnote">Your applications are private to your account.</p>
  </div></div>;
}

function Brand() {
  return <div className="brand auth-brand"><div className="brand-icon"><BriefcaseBusiness size={21} /></div><span>hiretrack</span></div>;
}

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/applications', label: 'Applications', icon: BriefcaseBusiness },
  { to: '/interviews', label: 'Interviews', icon: CalendarDays },
  { to: '/insights', label: 'Insights', icon: ChartNoAxesCombined }
];

function AppLayout() {
  const { user, logout } = useAuth();
  const [apiStatus, setApiStatus] = useState('Checking API');
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const pageTitle = NAV.find(item => location.pathname.startsWith(item.to))?.label ||
    (location.pathname === '/profile' ? 'Profile' : 'Settings');
  useEffect(() => {
    api.get('/api/health').then(r => setApiStatus(r.data.success ? 'API connected' : 'API unavailable')).catch(() => setApiStatus('API offline'));
  }, []);
  const initials = (user?.name || 'U').slice(0, 1).toUpperCase();
  return <div className="app-shell">
    {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <Brand /><div className="workspace-label">WORKSPACE</div>
      <nav>{NAV.map(item => {
        const Icon = item.icon;
        return <NavLink key={item.to} to={item.to} end onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Icon size={18} /> {item.label}
        </NavLink>;
      })}</nav>
      <div className="workspace-label secondary-nav-label">ACCOUNT</div>
      <nav>
        <NavLink to="/profile" onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><UserRound size={18} /> Profile</NavLink>
        <NavLink to="/settings" onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><Settings size={18} /> Settings</NavLink>
      </nav>
      <div className="sidebar-bottom"><div className="profile">
        <div className="avatar">{user?.profilePhotoUrl ? <img src={user.profilePhotoUrl} alt="Profile" /> : initials}</div><div className="profile-copy"><strong>{user?.name || 'Your workspace'}</strong><small>{user?.email || 'Personal account'}</small></div>
        <button className="logout-button" title="Sign out" onClick={logout}><LogOut size={17} /></button>
      </div></div>
    </aside>
    <main className="main"><header className="topbar">
      <div className="topbar-left"><button className="mobile-menu-button" onClick={() => setMobileOpen(v => !v)} aria-label="Toggle navigation"><Menu size={20} /></button><div className="breadcrumb">Workspace <span>/</span> {pageTitle}</div></div>
      <div className="top-actions"><span className={`api-pill ${apiStatus === 'API connected' ? 'online' : ''}`}><i /> {apiStatus}</span><div className="avatar">{initials}</div></div>
    </header><Outlet /></main>
  </div>;
}

function PageHeader({ eyebrow = 'YOUR CAREER, IN FOCUS', title, description, action }) {
  return <div className="welcome-row"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="subheading">{description}</p></div>{action}</div>;
}
function Notice({ message, onClose }) {
  return message ? <div className="notice-error">{message}<button onClick={onClose} aria-label="Dismiss"><X size={16} /></button></div> : null;
}
function Stat({ label, value, note }) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span></div><div className="stat-value">{value ?? 0}</div><p>{note}</p></div>;
}
function StatusBadge({ status }) {
  return <span className={`status status-${String(status || '').toLowerCase().replaceAll(' ', '-')}`}>{status}</span>;
}

function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  async function load() {
    setLoading(true); setError('');
    try { const { data } = await api.get('/api/dashboard/stats'); setStats(data.stats); }
    catch (err) { setError(errorMessage(err)); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  return <section className="content">
    <PageHeader title="Job search overview" description="A clear view of every opportunity you're pursuing."
      action={<button className="primary-button" onClick={() => navigate('/applications/new')}><Plus size={17} /> Add application</button>} />
    <Notice message={error} onClose={() => setError('')} />
    <div className="stats-grid">
      <Stat label="Total applications" value={loading ? '…' : stats?.total} note="Across your job search" />
      <Stat label="Interviews" value={loading ? '…' : stats?.totalInterviewEvents ?? stats?.interviews} note="Interview events tracked" />
      <Stat label="Offers received" value={loading ? '…' : stats?.offers} note="Offers tracked" />
      <Stat label="Awaiting response" value={loading ? '…' : stats?.awaiting} note="Applied or under review" />
    </div>
    <section className="panel"><div className="panel-heading"><div><h2>Upcoming interviews</h2><p>Your next scheduled conversations.</p></div><button className="text-button" onClick={() => navigate('/interviews')}>View all</button></div>
      {stats?.upcomingInterviews?.length ? <div className="simple-list">{stats.upcomingInterviews.map(item => <div className="simple-list-row" key={item._id}><div><strong>{item.application?.company}</strong><small>{item.application?.role} · {item.round}</small></div><span>{dateTimeLabel(item.scheduledAt)}</span></div>)}</div> : <div className="empty-state">{loading ? 'Loading…' : 'No upcoming interviews. Schedule one from the Interviews page.'}</div>}
    </section>
  </section>;
}

function ApplicationsPage({ createOnLoad = false }) {
  const [jobs, setJobs] = useState([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(createOnLoad);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState(emptyApplication());
  const navigate = useNavigate();
  const location = useLocation();
  const routeParams = useParams();

  useEffect(() => { load(); }, []);
  useEffect(() => {
    if (location.pathname.endsWith('/new')) { setEditing(null); setForm(emptyApplication()); setShowForm(true); }
  }, [location.pathname]);
  useEffect(() => {
    if (!location.pathname.endsWith('/edit') || !routeParams.id) return;
    api.get(`/api/applications/${routeParams.id}`).then(({ data }) => {
      const job = data.application;
      setEditing(job._id);
      setForm({
        ...emptyApplication(), ...job,
        appliedAt: job.appliedAt ? new Date(job.appliedAt).toISOString().slice(0, 10) : '',
        followUpDate: job.followUpDate ? new Date(job.followUpDate).toISOString().slice(0, 10) : ''
      });
      setShowForm(true);
    }).catch(err => setError(errorMessage(err)));
  }, [location.pathname, routeParams.id]);
  async function load() {
    setLoading(true); setError('');
    try { const { data } = await api.get('/api/applications'); setJobs(data.applications || []); }
    catch (err) { setError(errorMessage(err)); }
    finally { setLoading(false); }
  }
  const visible = useMemo(() => jobs.filter(job =>
    (filter === 'All' || job.status === filter) &&
    `${job.company} ${job.role} ${job.location || ''}`.toLowerCase().includes(query.toLowerCase())
  ), [jobs, filter, query]);

  function emptyApplication() {
    return { company: '', role: '', location: '', status: 'Applied', appliedAt: new Date().toISOString().slice(0, 10), followUpDate: '', jobUrl: '', jobDescription: '', notes: '', salaryRange: '', employmentType: '', recruiterName: '', recruiterEmail: '' };
  }
  function edit(job) {
    setEditing(job._id);
    setForm({
      ...emptyApplication(), ...job,
      appliedAt: job.appliedAt ? new Date(job.appliedAt).toISOString().slice(0, 10) : '',
      followUpDate: job.followUpDate ? new Date(job.followUpDate).toISOString().slice(0, 10) : ''
    });
    setShowForm(true);
  }
  async function save(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const payload = { ...form, appliedAt: form.appliedAt || new Date().toISOString(), followUpDate: form.followUpDate || null };
      if (editing) await api.put(`/api/applications/${editing}`, payload);
      else await api.post('/api/applications', payload);
      setShowForm(false); setEditing(null); navigate('/applications', { replace: true }); await load();
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  async function remove(id) {
    if (!window.confirm('Delete this application? This cannot be undone.')) return;
    try { await api.delete(`/api/applications/${id}`); await load(); }
    catch (err) { setError(errorMessage(err)); }
  }

  return <section className="content">
    <PageHeader title="Applications" description="Manage every job opportunity from one place."
      action={<button className="primary-button" onClick={() => { setEditing(null); setForm(emptyApplication()); setShowForm(true); }}><Plus size={17} /> Add application</button>} />
    <Notice message={error} onClose={() => setError('')} />
    <section className="panel"><div className="panel-heading"><div><h2>All applications</h2><p>Search, filter, inspect and update your records.</p></div><span className="record-count">{visible.length} records</span></div>
      <div className="toolbar"><div className="search-box"><Search size={17} /><input placeholder="Search company or role…" value={query} onChange={e => setQuery(e.target.value)} /></div>
        <select value={filter} onChange={e => setFilter(e.target.value)} aria-label="Filter by status"><option>All</option>{STATUSES.map(s => <option key={s}>{s}</option>)}</select>
        <button className="icon-button" title="Refresh applications" onClick={load}><RefreshCw size={17} /></button>
      </div>
      <div className="table-wrap"><table><thead><tr><th>COMPANY & ROLE</th><th>LOCATION</th><th>STATUS</th><th>APPLIED</th><th>ACTIONS</th></tr></thead><tbody>
        {loading ? <tr><td colSpan="5" className="empty-state">Loading applications…</td></tr> : visible.map(job => <tr key={job._id}>
          <td><button className="table-link" onClick={() => navigate(`/applications/${job._id}`)}><strong>{job.company}</strong><small>{job.role}</small></button></td>
          <td className="muted-cell">{job.location || '—'}</td><td><StatusBadge status={job.status} /></td><td className="muted-cell">{dateLabel(job.appliedAt)}</td>
          <td><div className="row-actions"><button title="Edit" onClick={() => edit(job)}><Pencil size={15} /></button><button title="Delete" onClick={() => remove(job._id)}><Trash2 size={15} /></button></div></td>
        </tr>)}
        {!loading && visible.length === 0 && <tr><td colSpan="5" className="empty-state">{jobs.length ? 'No applications match your filters.' : 'No applications yet. Add your first opportunity.'}</td></tr>}
      </tbody></table></div>
    </section>
    {showForm && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setShowForm(false)}><form className="modal application-modal" onSubmit={save}>
      <div className="modal-heading"><div><h2>{editing ? 'Edit application' : 'New application'}</h2><p>Save accurate details about this opportunity.</p></div><button type="button" className="close-button" onClick={() => setShowForm(false)}><X size={19} /></button></div>
      <div className="form-grid">
        <label>Company name *<input required maxLength="120" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} /></label>
        <label>Job title *<input required maxLength="120" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} /></label>
        <label>Location<input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} /></label>
        <label>Status<select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select></label>
        <label>Applied date<input type="date" value={form.appliedAt} onChange={e => setForm({ ...form, appliedAt: e.target.value })} /></label>
        <label>Follow-up date<input type="date" value={form.followUpDate || ''} onChange={e => setForm({ ...form, followUpDate: e.target.value })} /></label>
        <label>Salary range<input value={form.salaryRange || ''} onChange={e => setForm({ ...form, salaryRange: e.target.value })} /></label>
        <label>Employment type<input value={form.employmentType || ''} onChange={e => setForm({ ...form, employmentType: e.target.value })} /></label>
        <label>Recruiter name<input value={form.recruiterName || ''} onChange={e => setForm({ ...form, recruiterName: e.target.value })} /></label>
        <label>Recruiter email<input type="email" value={form.recruiterEmail || ''} onChange={e => setForm({ ...form, recruiterEmail: e.target.value })} /></label>
        <label className="full-field">Job URL<input type="url" value={form.jobUrl || ''} onChange={e => setForm({ ...form, jobUrl: e.target.value })} /></label>
        <label className="full-field">Job description<textarea rows="2" value={form.jobDescription || ''} onChange={e => setForm({ ...form, jobDescription: e.target.value })} /></label>
        <label className="full-field">Notes<textarea rows="3" value={form.notes || ''} onChange={e => setForm({ ...form, notes: e.target.value })} /></label>
      </div>
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Create application'}</button></div>
    </form></div>}
  </section>;
}

function ApplicationDetailsPage() {
  const { id } = useParams();
  const [application, setApplication] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  useEffect(() => { api.get(`/api/applications/${id}`).then(r => setApplication(r.data.application)).catch(e => setError(errorMessage(e))); }, [id]);
  return <section className="content"><PageHeader title={application?.company || 'Application details'} description={application?.role || 'Review this opportunity.'} action={<div className="detail-actions"><button className="secondary-button" onClick={() => navigate('/applications')}>Back to applications</button>{application && <button className="primary-button" onClick={() => navigate(`/applications/${application._id}/edit`)}><Pencil size={15} /> Edit</button>}</div>} />
    <Notice message={error} onClose={() => setError('')} />
    {application && <section className="panel detail-panel"><Detail label="Status"><StatusBadge status={application.status} /></Detail><Detail label="Location">{application.location || '—'}</Detail><Detail label="Applied date">{dateLabel(application.appliedAt)}</Detail><Detail label="Follow-up date">{dateLabel(application.followUpDate)}</Detail><Detail label="Salary">{application.salaryRange || '—'}</Detail><Detail label="Employment type">{application.employmentType || '—'}</Detail><Detail label="Recruiter">{application.recruiterName || '—'} {application.recruiterEmail}</Detail><Detail label="Job URL">{application.jobUrl ? <a href={application.jobUrl} target="_blank" rel="noreferrer">Open job posting <ExternalLink size={13} /></a> : '—'}</Detail><Detail label="Notes">{application.notes || '—'}</Detail><Detail label="Job description">{application.jobDescription || '—'}</Detail></section>}
  </section>;
}
function Detail({ label, children }) { return <div className="detail-row"><strong>{label}</strong><div>{children}</div></div>; }

function InterviewsPage() {
  const [items, setItems] = useState([]);
  const [applications, setApplications] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('All');
  const [form, setForm] = useState(emptyInterview());
  async function load() {
    try {
      const [interviewRes, applicationRes] = await Promise.all([api.get('/api/interviews'), api.get('/api/applications')]);
      setItems(interviewRes.data.interviews || []); setApplications(applicationRes.data.applications || []);
    } catch (err) { setError(errorMessage(err)); }
  }
  useEffect(() => { load(); }, []);
  function emptyInterview() { return { applicationId: '', round: 'First round', type: 'Technical', scheduledAt: '', interviewerName: '', meetingLink: '', status: 'Scheduled', notes: '', feedback: '' }; }
  function edit(item) {
    setEditing(item._id);
    setForm({ ...item, applicationId: item.application?.id || '', scheduledAt: item.scheduledAt ? new Date(item.scheduledAt).toISOString().slice(0, 16) : '' });
    setShowForm(true);
  }
  async function save(e) {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const { applicationId, ...rest } = form;
      if (editing) await api.put(`/api/interviews/${editing}`, { ...rest, scheduledAt: new Date(rest.scheduledAt).toISOString() });
      else await api.post('/api/interviews', { ...rest, applicationId, scheduledAt: new Date(rest.scheduledAt).toISOString() });
      setShowForm(false); setEditing(null); setForm(emptyInterview()); await load();
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  async function remove(id) {
    if (!window.confirm('Delete this interview?')) return;
    try { await api.delete(`/api/interviews/${id}`); await load(); }
    catch (err) { setError(errorMessage(err)); }
  }
  const visible = items.filter(item => filter === 'All' || item.status === filter);
  return <section className="content">
    <PageHeader title="Interviews" description="Schedule and manage every interview round."
      action={<button className="primary-button" onClick={() => { setEditing(null); setForm(emptyInterview()); setShowForm(true); }}><Plus size={17} /> Schedule interview</button>} />
    <Notice message={error} onClose={() => setError('')} />
    <section className="panel"><div className="panel-heading"><div><h2>Interview schedule</h2><p>All interview events linked to your applications.</p></div><span className="record-count">{visible.length} interviews</span></div>
      <div className="toolbar"><span className="muted-cell">Filter by status</span><select value={filter} onChange={e => setFilter(e.target.value)}><option>All</option>{INTERVIEW_STATUSES.map(s => <option key={s}>{s}</option>)}</select></div>
      <div className="table-wrap"><table><thead><tr><th>COMPANY / ROLE</th><th>ROUND</th><th>TYPE</th><th>DATE & TIME</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>
        {visible.map(item => <tr key={item._id}><td><strong>{item.application?.company}</strong><small className="table-subtext">{item.application?.role}</small></td><td>{item.round}</td><td>{item.type}</td><td>{dateTimeLabel(item.scheduledAt)}</td><td><StatusBadge status={item.status} /></td><td><div className="row-actions"><button onClick={() => edit(item)} title="Edit"><Pencil size={15} /></button><button onClick={() => remove(item._id)} title="Delete"><Trash2 size={15} /></button></div></td></tr>)}
        {visible.length === 0 && <tr><td colSpan="6" className="empty-state">No interviews found. Schedule an interview against an application.</td></tr>}
      </tbody></table></div>
    </section>
    {showForm && <div className="modal-backdrop"><form className="modal application-modal" onSubmit={save}><div className="modal-heading"><div><h2>{editing ? 'Edit interview' : 'Schedule interview'}</h2><p>Link this event to one of your applications.</p></div><button type="button" className="close-button" onClick={() => setShowForm(false)}><X size={19} /></button></div>
      <div className="form-grid">
        <label className="full-field">Application *<select required value={form.applicationId} disabled={Boolean(editing)} onChange={e => setForm({ ...form, applicationId: e.target.value })}><option value="">Select application</option>{applications.map(a => <option key={a._id} value={a._id}>{a.company} — {a.role}</option>)}</select></label>
        <label>Round<input required value={form.round} onChange={e => setForm({ ...form, round: e.target.value })} /></label>
        <label>Type<select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>{TYPES.map(t => <option key={t}>{t}</option>)}</select></label>
        <label>Date & time<input required type="datetime-local" value={form.scheduledAt} onChange={e => setForm({ ...form, scheduledAt: e.target.value })} /></label>
        <label>Status<select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>{INTERVIEW_STATUSES.map(s => <option key={s}>{s}</option>)}</select></label>
        <label>Interviewer<input value={form.interviewerName} onChange={e => setForm({ ...form, interviewerName: e.target.value })} /></label>
        <label>Meeting link<input type="url" value={form.meetingLink} onChange={e => setForm({ ...form, meetingLink: e.target.value })} /></label>
        <label className="full-field">Notes<textarea rows="2" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} /></label>
        <label className="full-field">Feedback<textarea rows="2" value={form.feedback} onChange={e => setForm({ ...form, feedback: e.target.value })} /></label>
      </div>
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Cancel</button><button className="primary-button" disabled={busy || (!editing && !applications.length)}>{busy ? 'Saving…' : 'Save interview'}</button></div>
    </form></div>}
  </section>;
}
function emptyInterview() { return { applicationId: '', round: 'First round', type: 'Technical', scheduledAt: '', interviewerName: '', meetingLink: '', status: 'Scheduled', notes: '', feedback: '' }; }

function InsightsPage() {
  const [insights, setInsights] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/api/insights/overview').then(r => setInsights(r.data.insights)).catch(e => setError(errorMessage(e))); }, []);
  const statuses = insights?.byStatus || {};
  const max = Math.max(1, ...Object.values(statuses));
  return <section className="content"><PageHeader title="Insights" description="Understand your application pipeline using your actual records." />
    <Notice message={error} onClose={() => setError('')} />
    <div className="stats-grid"><Stat label="Total applications" value={insights?.totalApplications ?? '—'} note="All tracked opportunities" /><Stat label="Interview conversion" value={`${insights?.conversionRates?.interview ?? 0}%`} note="Applications reaching interview or offer" /><Stat label="Offer conversion" value={`${insights?.conversionRates?.offer ?? 0}%`} note="Offers divided by applications" /><Stat label="Rejection rate" value={`${insights?.conversionRates?.rejection ?? 0}%`} note="Rejected divided by applications" /></div>
    <div className="insights-grid">
      <section className="panel insight-panel"><div className="panel-heading"><div><h2>Applications by status</h2><p>Distribution of your application pipeline.</p></div></div><div className="bar-list">{STATUSES.map(status => <div className="bar-row" key={status}><div><span>{status}</span><strong>{statuses[status] || 0}</strong></div><div className="bar-track"><i style={{ width: `${((statuses[status] || 0) / max) * 100}%` }} /></div></div>)}</div></section>
      <section className="panel insight-panel"><div className="panel-heading"><div><h2>Top companies</h2><p>Companies with the most applications.</p></div></div><div className="simple-list">{(insights?.topCompanies || []).map(row => <div className="simple-list-row" key={row.company}><strong>{row.company}</strong><span>{row.count} applications</span></div>)}{!insights?.topCompanies?.length && <div className="empty-state">No company data yet.</div>}</div></section>
    </div>
    <section className="panel insight-panel"><div className="panel-heading"><div><h2>Monthly application activity</h2><p>Application submissions grouped by month.</p></div></div><div className="monthly-bars">{(insights?.monthlyApplications || []).map(row => <div className="month-bar" key={`${row.year}-${row.month}`}><div style={{ height: `${Math.max(6, row.count * 18)}px` }} /><span>{new Date(row.year, row.month - 1).toLocaleDateString(undefined, { month: 'short', year: '2-digit' })}</span><strong>{row.count}</strong></div>)}{!insights?.monthlyApplications?.length && <div className="empty-state">No monthly activity to display.</div>}</div></section>
  </section>;
}

function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '' });
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [showPasswords, setShowPasswords] = useState({ current: false, next: false });
  async function saveProfile(e) {
    e.preventDefault(); setBusy(true); setMessage(''); setError('');
    try { await api.put('/api/users/me', form); await refreshUser(); setMessage('Profile updated.'); }
    catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  }
  async function savePassword(e) {
    e.preventDefault(); setBusy(true); setMessage(''); setError('');
    try { await api.patch('/api/users/change-password', password); setPassword({ currentPassword: '', newPassword: '' }); setMessage('Password changed successfully.'); }
    catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  }
  async function uploadPhoto(e) {
    const file = e.target.files?.[0]; if (!file) return;
    setPhotoBusy(true); setError(''); setMessage('');
    try { const body = new FormData(); body.append('photo', file); await api.post('/api/users/me/photo', body); await refreshUser(); setMessage('Profile photo updated.'); }
    catch (err) { setError(errorMessage(err)); } finally { setPhotoBusy(false); e.target.value = ''; }
  }
  async function removePhoto() {
    setPhotoBusy(true); setError('');
    try { await api.delete('/api/users/me/photo'); await refreshUser(); setMessage('Profile photo removed.'); }
    catch (err) { setError(errorMessage(err)); } finally { setPhotoBusy(false); }
  }
  return <section className="content"><PageHeader title="Profile" description="Manage your personal account information." /><Notice message={error} onClose={() => setError('')} />{message && <p className="success-notice">{message}</p>}
    <section className="panel settings-panel photo-panel"><h2>Profile photo</h2><div className="photo-row"><div className="large-avatar">{user?.profilePhotoUrl ? <img src={user.profilePhotoUrl} alt="Your profile" /> : (user?.name || 'U').slice(0,1).toUpperCase()}</div><div><p className="subheading">JPEG, PNG or WebP. Maximum 5 MB.</p><label className="primary-button photo-upload"><Camera size={16}/> {photoBusy ? 'Uploading…' : 'Upload photo'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadPhoto} disabled={photoBusy} /></label>{user?.profilePhotoUrl && <button className="text-button" type="button" onClick={removePhoto} disabled={photoBusy}>Remove photo</button>}</div></div></section>
    <div className="settings-grid"><form className="panel settings-panel" onSubmit={saveProfile}><h2>Personal information</h2><label>Full name<input required minLength="2" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label><label>Email address<input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label><button className="primary-button" disabled={busy}>Save profile</button></form>
      <form className="panel settings-panel" onSubmit={savePassword}><h2>Change password</h2><label>Current password<div className="password-control"><input required type={showPasswords.current ? 'text' : 'password'} value={password.currentPassword} onChange={e => setPassword({ ...password, currentPassword: e.target.value })} /><button type="button" onClick={() => setShowPasswords(v => ({...v,current:!v.current}))} aria-label="Toggle current password visibility">{showPasswords.current ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label><label>New password<div className="password-control"><input required minLength="8" type={showPasswords.next ? 'text' : 'password'} value={password.newPassword} onChange={e => setPassword({ ...password, newPassword: e.target.value })} /><button type="button" onClick={() => setShowPasswords(v => ({...v,next:!v.next}))} aria-label="Toggle new password visibility">{showPasswords.next ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label><button className="primary-button" disabled={busy}>Update password</button></form></div>
  </section>;
}

function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      if (step === 'email') {
        const { data } = await api.post('/api/auth/forgot-password', { email });
        setMessage(data.message); setStep('otp');
      } else if (step === 'otp') {
        const { data } = await api.post('/api/auth/verify-reset-otp', { email, otp });
        setResetToken(data.resetToken); setStep('password'); setMessage(data.message);
      } else {
        if (password !== confirm) throw new Error('Passwords do not match.');
        const { data } = await api.post('/api/auth/reset-password', { email, resetToken, newPassword: password });
        setMessage(data.message); setStep('done');
      }
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  async function resend() {
    setError(''); setMessage('');
    try { const {data}=await api.post('/api/auth/forgot-password',{email}); setMessage(data.message); }
    catch(err){setError(errorMessage(err));}
  }
  return <div className="auth-screen"><div className="auth-card"><Brand/><p className="eyebrow">ACCOUNT RECOVERY</p><h1>{step === 'email' ? 'Forgot password?' : step === 'otp' ? 'Verify your email' : step === 'password' ? 'Choose a new password' : 'Password updated'}</h1><p className="subheading">{step === 'email' ? 'We will email a one-time verification code.' : step === 'otp' ? 'Enter the code sent to your registered email address.' : step === 'password' ? 'Use a strong password you have not used before.' : 'You can now sign in using your new password.'}</p>
    {message && <p className="success-notice">{message}</p>}{error && <p className="form-error">{error}</p>}
    {step !== 'done' && <form className="auth-form" onSubmit={submit}>
      {step === 'email' && <label>Email address<input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>}
      {step === 'otp' && <><label>Verification code<input required inputMode="numeric" maxLength="8" value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g,''))} /></label><button className="forgot-link" type="button" onClick={resend}>Resend code (60-second cooldown)</button></>}
      {step === 'password' && <><label>New password<div className="password-control"><input type={showPassword?'text':'password'} minLength="8" required value={password} onChange={e=>setPassword(e.target.value)}/><button type="button" onClick={()=>setShowPassword(v=>!v)} aria-label="Toggle password visibility">{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></div></label><label>Confirm new password<input type={showPassword?'text':'password'} required value={confirm} onChange={e=>setConfirm(e.target.value)}/></label></>}
      <button className="primary-button auth-submit" disabled={busy}>{busy?'Please wait…':step==='email'?'Send OTP':step==='otp'?'Verify OTP':'Reset password'}</button>
    </form>}
    <p className="auth-switch"><button onClick={()=>navigate('/login')}>Back to sign in</button></p>
  </div></div>;
}

function SettingsPage() {
  const { logout } = useAuth();
  return <section className="content"><PageHeader title="Settings" description="Manage your HireTrack session and account preferences." />
    <section className="panel settings-panel"><h2>Account session</h2><p className="subheading">Signing out removes the saved session token from this browser.</p><button className="secondary-button" onClick={logout}><LogOut size={16} /> Sign out</button></section>
    <section className="panel settings-panel settings-warning"><h2>Account deletion</h2><p className="subheading">Account deletion is not available in this version. This avoids exposing a destructive operation without a complete data-retention workflow.</p></section>
  </section>;
}

export default App;
