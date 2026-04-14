import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import { formStyles as fs } from '../components/styles';

const emptyJob = { title: '', department: '', description: '', requirements: '', type: 'Full-time', status: 'Open' };
const statusColors = { Open: ['#dcfce7','#16a34a'], Closed: ['#fee2e2','#dc2626'], 'On Hold': ['#fef9c3','#ca8a04'] };
const appColors = { Applied: ['#f1f5f9','#64748b'], Shortlisted: ['#dbeafe','#1d4ed8'], Interviewed: ['#fef9c3','#ca8a04'], Hired: ['#dcfce7','#16a34a'], Rejected: ['#fee2e2','#dc2626'] };
const typeColors = { 'Full-time': '#6366f1', 'Part-time': '#8b5cf6', Contract: '#f59e0b', Internship: '#10b981' };

export default function Recruitment() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(emptyJob);
  const [editing, setEditing] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const canManage = user?.role === 'Admin' || user?.role === 'Manager';

  useEffect(() => { api.get('/recruitment').then(r => setJobs(r.data)); }, []);

  const openAdd = () => { setForm(emptyJob); setEditing(null); setModal(true); };
  const openEdit = job => { setForm(job); setEditing(job._id); setModal(true); };

  const handleSubmit = async e => {
    e.preventDefault();
    if (editing) {
      const res = await api.put(`/recruitment/${editing}`, form);
      setJobs(jobs.map(j => j._id === editing ? res.data : j));
    } else {
      const res = await api.post('/recruitment', form);
      setJobs([res.data, ...jobs]);
    }
    setModal(false);
  };

  const updateApplicant = async (jobId, appId, status) => {
    const res = await api.put(`/recruitment/${jobId}/applicant/${appId}`, { status });
    setJobs(jobs.map(j => j._id === jobId ? res.data : j));
  };

  const deleteJob = async id => {
    if (!window.confirm('Delete this job posting?')) return;
    await api.delete(`/recruitment/${id}`);
    setJobs(jobs.filter(j => j._id !== id));
  };

  return (
    <div>
      <PageHeader title="Recruitment" subtitle={`${jobs.filter(j => j.status === 'Open').length} open positions`} onAdd={openAdd} canAdd={canManage} addLabel="+ Post Job" />

      <div style={s.list}>
        {jobs.length === 0 && <div style={s.empty}>No job postings found.</div>}
        {jobs.map(job => (
          <div key={job._id} style={s.card}>
            <div style={s.cardHeader}>
              <div style={s.cardLeft}>
                <div style={s.jobIcon}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><rect x="2" y="7" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" stroke="currentColor" strokeWidth="2"/></svg>
                </div>
                <div>
                  <div style={s.jobTitle}>{job.title}</div>
                  <div style={s.jobMeta}>
                    {job.department && <span>{job.department}</span>}
                    <span style={{ ...s.typeDot, color: typeColors[job.type] || '#64748b' }}>● {job.type}</span>
                    <span style={s.appCount}>{job.applicants?.length || 0} applicants</span>
                  </div>
                </div>
              </div>
              <div style={s.cardRight}>
                <span style={{ ...s.badge, background: statusColors[job.status]?.[0], color: statusColors[job.status]?.[1] }}>{job.status}</span>
                {canManage && <>
                  <button style={s.editBtn} onClick={() => openEdit(job)}>Edit</button>
                  {user?.role === 'Admin' && <button style={s.delBtn} onClick={() => deleteJob(job._id)}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><polyline points="3 6 5 6 21 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M19 6l-1 14H6L5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                  </button>}
                </>}
                <button style={s.toggleBtn} onClick={() => setExpanded(expanded === job._id ? null : job._id)}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ transform: expanded === job._id ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
                    <polyline points="6 9 12 15 18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              </div>
            </div>

            {expanded === job._id && (
              <div style={s.details}>
                {job.description && <p style={s.desc}>{job.description}</p>}
                {job.requirements && <div style={s.reqBox}><strong>Requirements:</strong> {job.requirements}</div>}

                <div style={s.appSection}>
                  <div style={s.appTitle}>Applicants ({job.applicants?.length || 0})</div>
                  {(!job.applicants || job.applicants.length === 0) && <div style={s.noApps}>No applicants yet.</div>}
                  {job.applicants?.map(app => (
                    <div key={app._id} style={s.appRow}>
                      <div style={s.appLeft}>
                        <div style={s.appAvatar}>{app.name?.[0]?.toUpperCase() || '?'}</div>
                        <div>
                          <div style={s.appName}>{app.name}</div>
                          <div style={s.appEmail}>{app.email}</div>
                        </div>
                      </div>
                      <div style={s.appRight}>
                        <span style={{ ...s.badge, background: appColors[app.status]?.[0], color: appColors[app.status]?.[1] }}>{app.status}</span>
                        {canManage && (
                          <select style={s.select} value={app.status} onChange={e => updateApplicant(job._id, app._id, e.target.value)}>
                            {['Applied','Shortlisted','Interviewed','Hired','Rejected'].map(st => <option key={st}>{st}</option>)}
                          </select>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {modal && (
        <Modal title={editing ? 'Edit Job Posting' : 'Post New Job'} onClose={() => setModal(false)}>
          <form onSubmit={handleSubmit}>
            <div style={fs.field}><label style={fs.label}>Job Title</label><input style={fs.input} placeholder="e.g. Senior Frontend Engineer" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required /></div>
            <div style={fs.row2}>
              <div style={fs.field}><label style={fs.label}>Department</label><input style={fs.input} placeholder="Engineering" value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} /></div>
              <div style={fs.field}>
                <label style={fs.label}>Type</label>
                <select style={fs.input} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                  {['Full-time','Part-time','Contract','Internship'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div style={fs.field}><label style={fs.label}>Description</label><textarea style={{ ...fs.input, height: 80, resize: 'vertical' }} placeholder="Job description..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
            <div style={fs.field}><label style={fs.label}>Requirements</label><textarea style={{ ...fs.input, height: 80, resize: 'vertical' }} placeholder="Required skills and experience..." value={form.requirements} onChange={e => setForm({ ...form, requirements: e.target.value })} /></div>
            <div style={fs.field}>
              <label style={fs.label}>Status</label>
              <select style={fs.input} value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                {['Open','Closed','On Hold'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <button style={fs.submitBtn} type="submit">{editing ? 'Update Job' : 'Post Job'}</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

const s = {
  list: { display: 'flex', flexDirection: 'column', gap: 12 },
  card: { background: '#fff', borderRadius: 14, border: '1px solid #f1f5f9', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 24px' },
  cardLeft: { display: 'flex', alignItems: 'center', gap: 14 },
  jobIcon: { width: 42, height: 42, borderRadius: 11, background: '#ede9fe', color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  jobTitle: { fontSize: 15, fontWeight: 700, color: '#0f172a', marginBottom: 4 },
  jobMeta: { display: 'flex', alignItems: 'center', gap: 12, fontSize: 12, color: '#64748b' },
  typeDot: { fontWeight: 600 },
  appCount: { background: '#f1f5f9', padding: '2px 8px', borderRadius: 20, fontWeight: 600 },
  cardRight: { display: 'flex', alignItems: 'center', gap: 8 },
  badge: { padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, display: 'inline-block' },
  editBtn: { padding: '6px 14px', background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 600, color: '#374151' },
  delBtn: { width: 32, height: 32, background: '#fef2f2', border: 'none', borderRadius: 8, cursor: 'pointer', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  toggleBtn: { width: 32, height: 32, background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: 8, cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  details: { padding: '0 24px 20px', borderTop: '1px solid #f8fafc' },
  desc: { fontSize: 14, color: '#475569', margin: '16px 0', lineHeight: 1.6 },
  reqBox: { fontSize: 13, color: '#64748b', background: '#f8fafc', padding: '12px 16px', borderRadius: 10, marginBottom: 16, lineHeight: 1.6 },
  appSection: {},
  appTitle: { fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.5px' },
  noApps: { fontSize: 13, color: '#94a3b8', padding: '12px 0' },
  appRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f8fafc' },
  appLeft: { display: 'flex', alignItems: 'center', gap: 10 },
  appAvatar: { width: 34, height: 34, borderRadius: 9, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  appName: { fontSize: 13, fontWeight: 600, color: '#0f172a' },
  appEmail: { fontSize: 11, color: '#94a3b8' },
  appRight: { display: 'flex', alignItems: 'center', gap: 8 },
  select: { padding: '5px 10px', border: '1.5px solid #e2e8f0', borderRadius: 7, fontSize: 12, fontFamily: 'Inter, sans-serif', color: '#374151' },
  empty: { background: '#fff', borderRadius: 14, padding: '48px 24px', textAlign: 'center', color: '#94a3b8', fontSize: 14, border: '1px solid #f1f5f9' },
};
