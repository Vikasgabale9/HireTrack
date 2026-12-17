import { useCallback, useEffect, useMemo, useState } from 'react';
import { BriefcaseBusiness, ChartNoAxesCombined, CirclePlus, Search, LogOut, LayoutDashboard, Pencil, Trash2, X, ExternalLink, CalendarDays, RefreshCw } from 'lucide-react';
import api, { errorMessage } from './api';

const STATUSES = ['Applied', 'Under Review', 'Interview', 'Offer', 'Rejected'];
const EMPTY_FORM = { company: '', role: '', location: '', status: 'Applied', appliedAt: new Date().toISOString().slice(0, 10), jobUrl: '', notes: '', followUpDate: '' };
const dateLabel = value => value ? new Date(value).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

function App() {
  const [token, setToken] = useState(() => localStorage.getItem('hiretrack_token'));
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('hiretrack_user') || 'null'); } catch { return null; } });
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState({ total: 0, interviews: 0, offers: 0, awaiting: 0 });
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [apiStatus, setApiStatus] = useState('Checking API');
  const [activeSection, setActiveSection] = useState('overview');

  function navigateTo(section) {
    setActiveSection(section);
    if (section === 'overview') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  useEffect(() => { api.get('/api/health').then(r => setApiStatus(r.data.success ? 'API connected' : 'API unavailable')).catch(() => setApiStatus('API offline')); }, []);
  const logout = useCallback(() => { localStorage.removeItem('hiretrack_token'); localStorage.removeItem('hiretrack_user'); setToken(null); setUser(null); setJobs([]); setStats({ total: 0, interviews: 0, offers: 0, awaiting: 0 }); }, []);
  useEffect(() => { const handler = () => logout(); window.addEventListener('hiretrack:unauthorized', handler); return () => window.removeEventListener('hiretrack:unauthorized', handler); }, [logout]);

  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true); setMessage('');
    try {
      const [appRes, statsRes] = await Promise.all([api.get('/api/applications'), api.get('/api/dashboard/stats')]);
      setJobs(appRes.data.applications); setStats(statsRes.data.stats);
    } catch (error) { setMessage(errorMessage(error)); }
    finally { setLoading(false); }
  }, [token]);
  useEffect(() => { loadData(); }, [loadData]);

  async function submitAuth(e) {
    e.preventDefault(); setBusy(true); setMessage('');
    try {
      const endpoint = authMode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const { data } = await api.post(endpoint, authForm);
      localStorage.setItem('hiretrack_token', data.token); localStorage.setItem('hiretrack_user', JSON.stringify(data.user));
      setToken(data.token); setUser(data.user); setAuthForm({ name: '', email: '', password: '' });
    } catch (error) { setMessage(errorMessage(error)); }
    finally { setBusy(false); }
  }

  const visibleJobs = useMemo(() => jobs.filter(job => (filter === 'All' || job.status === filter) && `${job.company} ${job.role} ${job.location}`.toLowerCase().includes(query.toLowerCase())), [jobs, filter, query]);
  function openCreate() { setEditing(null); setForm(EMPTY_FORM); setShowForm(true); }
  function openEdit(job) { setEditing(job._id); setForm({ company: job.company, role: job.role, location: job.location || '', status: job.status, appliedAt: job.appliedAt ? new Date(job.appliedAt).toISOString().slice(0, 10) : '', jobUrl: job.jobUrl || '', notes: job.notes || '', followUpDate: job.followUpDate ? new Date(job.followUpDate).toISOString().slice(0, 10) : '' }); setShowForm(true); }
  async function saveApplication(e) {
    e.preventDefault(); setBusy(true); setMessage('');
    const payload = { ...form, appliedAt: form.appliedAt || new Date().toISOString(), followUpDate: form.followUpDate || null };
    try {
      if (editing) await api.put(`/api/applications/${editing}`, payload); else await api.post('/api/applications', payload);
      setShowForm(false); setEditing(null); setForm(EMPTY_FORM); await loadData();
    } catch (error) { setMessage(errorMessage(error)); }
    finally { setBusy(false); }
  }
  async function deleteApplication(id) {
    if (!window.confirm('Delete this application? This cannot be undone.')) return;
    try { await api.delete(`/api/applications/${id}`); await loadData(); } catch (error) { setMessage(errorMessage(error)); }
  }

  if (!token) return <div className="auth-screen"><div className="auth-card"><div className="brand auth-brand"><div className="brand-icon"><BriefcaseBusiness size={21} /></div><span>hiretrack</span></div><p className="eyebrow">YOUR CAREER, IN FOCUS</p><h1>{authMode === 'login' ? 'Welcome back' : 'Create your account'}</h1><p className="subheading">{authMode === 'login' ? 'Sign in to manage your job search.' : 'Start organizing every opportunity in one place.'}</p><form onSubmit={submitAuth} className="auth-form">{authMode === 'register' && <label>Full name<input required minLength="2" maxLength="80" value={authForm.name} onChange={e => setAuthForm({ ...authForm, name: e.target.value })} placeholder="Your name" /></label>}<label>Email address<input type="email" required value={authForm.email} onChange={e => setAuthForm({ ...authForm, email: e.target.value })} placeholder="you@example.com" /></label><label>Password<input type="password" required minLength="8" value={authForm.password} onChange={e => setAuthForm({ ...authForm, password: e.target.value })} placeholder="At least 8 characters" /></label>{message && <p className="form-error">{message}</p>}<button className="primary-button auth-submit" disabled={busy}>{busy ? 'Please wait…' : authMode === 'login' ? 'Sign in' : 'Create account'}</button></form><p className="auth-switch">{authMode === 'login' ? 'New to HireTrack?' : 'Already have an account?'} <button onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setMessage(''); }}>{authMode === 'login' ? 'Create account' : 'Sign in'}</button></p><p className="auth-footnote">Your applications are private to your account.</p></div></div>;

  return <div className="app-shell">
    <aside className="sidebar"><div className="brand"><div className="brand-icon"><BriefcaseBusiness size={21} /></div><span>hiretrack</span></div><div className="workspace-label">WORKSPACE</div><nav><button type="button" className={`nav-item ${activeSection === 'overview' ? 'active' : ''}`} onClick={() => navigateTo('overview')}><LayoutDashboard size={18} /> Overview</button><button type="button" className={`nav-item ${activeSection === 'applications' ? 'active' : ''}`} onClick={() => navigateTo('applications')}><BriefcaseBusiness size={18} /> Applications</button><button type="button" className={`nav-item ${activeSection === 'insights' ? 'active' : ''}`} onClick={() => navigateTo('insights')}><ChartNoAxesCombined size={18} /> Insights</button></nav><div className="sidebar-bottom"><div className="profile"><div className="avatar">{(user?.name || 'U').slice(0, 1).toUpperCase()}</div><div className="profile-copy"><strong>{user?.name || 'Your workspace'}</strong><small>{user?.email || 'Personal account'}</small></div><button className="logout-button" title="Sign out" onClick={logout}><LogOut size={17} /></button></div></div></aside>
    <main className="main" id="overview"><header className="topbar"><div className="breadcrumb">Workspace <span>/</span> Overview</div><div className="top-actions"><span className={`api-pill ${apiStatus === 'API connected' ? 'online' : ''}`}><i /> {apiStatus}</span><button className="icon-button" title="Refresh data" onClick={loadData}><RefreshCw size={17} /></button><div className="avatar">{(user?.name || 'U').slice(0, 1).toUpperCase()}</div></div></header>
      <section className="content"><div className="welcome-row"><div><p className="eyebrow">YOUR CAREER, IN FOCUS</p><h1>Job search overview</h1><p className="subheading">A clear view of every opportunity you're pursuing.</p></div><button className="primary-button" onClick={openCreate}><CirclePlus size={17} /> Add application</button></div>
        {message && <div className="notice-error">{message}<button onClick={() => setMessage('')} aria-label="Dismiss"><X size={16} /></button></div>}
        <div className="stats-grid" id="insights"><Stat label="Total applications" value={stats.total} note="Across your job search" icon={<BriefcaseBusiness size={19} />} /><Stat label="Interviews" value={stats.interviews} note="Conversations in progress" icon={<ChartNoAxesCombined size={19} />} /><Stat label="Offers received" value={stats.offers} note="Offers tracked" icon={<ExternalLink size={19} />} /><Stat label="Awaiting response" value={stats.awaiting} note="Applied or under review" icon={<Search size={19} />} /></div>
        <section className="panel" id="applications"><div className="panel-heading"><div><h2>Applications</h2><p>Track, update and manage your opportunities.</p></div><span className="record-count">{visibleJobs.length} records</span></div><div className="toolbar"><div className="search-box"><Search size={17} /><input placeholder="Search company or role…" value={query} onChange={e => setQuery(e.target.value)} /></div><select value={filter} onChange={e => setFilter(e.target.value)} aria-label="Filter by status"><option>All</option>{STATUSES.map(s => <option key={s}>{s}</option>)}</select></div>
          <div className="table-wrap"><table><thead><tr><th>COMPANY & ROLE</th><th>LOCATION</th><th>STATUS</th><th>APPLIED</th><th>ACTIONS</th></tr></thead><tbody>{loading ? <tr><td colSpan="5" className="empty-state">Loading your applications…</td></tr> : visibleJobs.map(job => <tr key={job._id}><td><div className="company-cell"><div className="company-mark blue">{job.company?.[0]?.toUpperCase()}</div><div><strong>{job.company}</strong><small>{job.role}</small></div></div></td><td className="muted-cell">{job.location || '—'}</td><td><span className={`status status-${job.status.toLowerCase().replace(' ', '-')}`}>{job.status}</span></td><td className="muted-cell">{dateLabel(job.appliedAt)}</td><td><div className="row-actions"><button title="Edit application" onClick={() => openEdit(job)}><Pencil size={15} /></button><button title="Delete application" onClick={() => deleteApplication(job._id)}><Trash2 size={15} /></button></div></td></tr>)}{!loading && visibleJobs.length === 0 && <tr><td colSpan="5" className="empty-state">{jobs.length ? 'No applications match these filters.' : 'No applications yet. Add your first opportunity.'}</td></tr>}</tbody></table></div>
        </section><p className="demo-notice">Live account data · Changes are saved to MongoDB Atlas.</p>
      </section>
    </main>
    {showForm && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setShowForm(false)}><form className="modal application-modal" onSubmit={saveApplication}><div className="modal-heading"><div><h2>{editing ? 'Edit application' : 'New application'}</h2><p>Keep the details of this opportunity up to date.</p></div><button type="button" className="close-button" onClick={() => setShowForm(false)}><X size={19} /></button></div><div className="form-grid"><label>Company name *<input required maxLength="120" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} placeholder="e.g. Acme Technologies" /></label><label>Job title *<input required maxLength="120" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} placeholder="e.g. Java Developer" /></label><label>Location<input maxLength="120" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="e.g. Hyderabad / Remote" /></label><label>Status<select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select></label><label>Applied date<input type="date" value={form.appliedAt} onChange={e => setForm({ ...form, appliedAt: e.target.value })} /></label><label>Follow-up date<input type="date" value={form.followUpDate} onChange={e => setForm({ ...form, followUpDate: e.target.value })} /></label><label className="full-field">Job posting URL<input type="url" maxLength="500" value={form.jobUrl} onChange={e => setForm({ ...form, jobUrl: e.target.value })} placeholder="https://…" /></label><label className="full-field">Notes<textarea rows="3" maxLength="3000" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Recruiter details, interview notes, next steps…" /></label></div>{message && <p className="form-error">{message}</p>}<div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Save application'}</button></div></form></div>}
  </div>;
}
function Stat({ label, value, note, icon }) { return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className="stat-icon">{icon}</div></div><div className="stat-value">{value}</div><p>{note}</p></div>; }
export default App;
