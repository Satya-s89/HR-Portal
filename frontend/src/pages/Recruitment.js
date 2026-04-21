import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import { formStyles as fs } from '../components/styles';
import { useToast } from '../context/ToastContext';
import { BriefcaseIcon, PencilSquareIcon, TrashIcon, ChevronDownIcon } from '@heroicons/react/24/outline';

const emptyJob = { title: '', department: '', description: '', requirements: '', type: 'Full-time', status: 'Open' };
const statusColors = { Open: ['#f3f4f6','#111827'], Closed: ['#fdeaea','#E05252'], 'On Hold': ['#fef9c3','#ca8a04'] };
const appColors = { Applied: ['#F5F6FA','#6b7280'], Shortlisted: ['#dbeafe','#000000'], Interviewed: ['#fef9c3','#ca8a04'], Hired: ['#f3f4f6','#111827'], Rejected: ['#fdeaea','#E05252'] };
const typeColors = { 'Full-time': '#111827', 'Part-time': '#374151', Contract: '#F5A623', Internship: '#000000' };

export default function Recruitment() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(emptyJob);
  const [editing, setEditing] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const toast = useToast();
  const canManage = user?.role === 'Admin' || user?.role === 'Manager';

  useEffect(() => { api.get('/recruitment').then(r => setJobs(r.data)); }, []);

  const openAdd = () => { setForm(emptyJob); setEditing(null); setModal(true); };
  const openEdit = job => { setForm(job); setEditing(job._id); setModal(true); };

  const handleSubmit = async e => {
    e.preventDefault();
    if (editing) {
      const res = await api.put(`/recruitment/${editing}`, form);
      setJobs(jobs.map(j => j._id === editing ? res.data : j));
      toast('Job posting updated');
    } else {
      const res = await api.post('/recruitment', form);
      setJobs([res.data, ...jobs]);
      toast('Job posted successfully');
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
    toast('Job posting deleted', 'info');
  };

  return (
    <div>
      <PageHeader title="Recruitment" subtitle={`${jobs.filter(j => j.status === 'Open').length} open positions`} onAdd={openAdd} canAdd={canManage} addLabel="Post Job" />
      <div style={s.list}>
        {jobs.length === 0 && <div style={s.empty}>No job postings found.</div>}
        {jobs.map(job => (
          <div key={job._id} style={s.card}>
            <div style={s.cardHeader}>
              <div style={s.cardLeft}>
                <div style={s.jobIcon}><BriefcaseIcon style={{ width: 18, height: 18 }} /></div>
                <div>
                  <div style={s.jobTitle}>{job.title}</div>
                  <div style={s.jobMeta}>
                    {job.department && <span>{job.department}</span>}
                    <span style={{ ...s.typeDot, color: typeColors[job.type] || '#6b7280' }}>● {job.type}</span>
                    <span style={s.appCount}>{job.applicants?.length || 0} applicants</span>
                  </div>
                </div>
              </div>
              <div style={s.cardRight}>
                <span style={{ ...s.badge, background: statusColors[job.status]?.[0], color: statusColors[job.status]?.[1] }}>{job.status}</span>
                {canManage && <>
                  <button style={s.editBtn} onClick={() => openEdit(job)}><PencilSquareIcon style={{ width: 13, height: 13 }} /> Edit</button>
                  {user?.role === 'Admin' && <button style={s.delBtn} onClick={() => deleteJob(job._id)}><TrashIcon style={{ width: 14, height: 14 }} /></button>}
                </>}
                <button style={s.toggleBtn} onClick={() => setExpanded(expanded === job._id ? null : job._id)}>
                  <ChevronDownIcon style={{ width: 16, height: 16, transform: expanded === job._id ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                </button>
              </div>
            </div>
            {expanded === job._id && (
              <div style={s.details}>
                {job.description && <p style={s.desc}>{job.description}</p>}
                {job.requirements && <div style={s.reqBox}><strong>Requirements:</strong> {job.requirements}</div>}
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
              <div style={fs.field}><label style={fs.label}>Type</label>
                <select style={fs.input} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                  {['Full-time','Part-time','Contract','Internship'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div style={fs.field}><label style={fs.label}>Description</label><textarea style={{ ...fs.input, height: 80, resize: 'vertical' }} placeholder="Job description..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
            <div style={fs.field}><label style={fs.label}>Requirements</label><textarea style={{ ...fs.input, height: 80, resize: 'vertical' }} placeholder="Required skills..." value={form.requirements} onChange={e => setForm({ ...form, requirements: e.target.value })} /></div>
            <div style={fs.field}><label style={fs.label}>Status</label>
              <select style={fs.input} value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                {['Open','Closed','On Hold'].map(st => <option key={st}>{st}</option>)}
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
  card: { background: '#fff', borderRadius: 14, border: '1px solid #eaecf0', overflow: 'hidden', boxShadow: '0 2px 8px rgba(124,92,191,0.07)' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 24px' },
  cardLeft: { display: 'flex', alignItems: 'center', gap: 14 },
  jobIcon: { width: 42, height: 42, borderRadius: 11, background: '#f3f4f6', color: '#111827', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  jobTitle: { fontSize: 15, fontWeight: 700, color: '#1a1d2e', marginBottom: 4, fontFamily: 'Inter, sans-serif' },
  jobMeta: { display: 'flex', alignItems: 'center', gap: 12, fontSize: 12, color: '#6b7280' },
  typeDot: { fontWeight: 600 },
  appCount: { background: '#f3f4f6', padding: '2px 8px', borderRadius: 20, fontWeight: 600, color: '#111827' },
  cardRight: { display: 'flex', alignItems: 'center', gap: 8 },
  badge: { padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, display: 'inline-block' },
  editBtn: { padding: '6px 12px', background: '#F5F6FA', border: '1.5px solid #eaecf0', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 600, color: '#6b7280', display: 'flex', alignItems: 'center', gap: 4 },
  delBtn: { width: 32, height: 32, background: '#fdeaea', border: 'none', borderRadius: 8, cursor: 'pointer', color: '#E05252', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  toggleBtn: { width: 32, height: 32, background: '#F5F6FA', border: '1.5px solid #eaecf0', borderRadius: 8, cursor: 'pointer', color: '#111827', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  details: { padding: '0 24px 20px', borderTop: '1px solid #f3f4f6' },
  desc: { fontSize: 14, color: '#6b7280', margin: '16px 0', lineHeight: 1.6 },
  reqBox: { fontSize: 13, color: '#6b7280', background: '#F5F6FA', padding: '12px 16px', borderRadius: 10, marginBottom: 16, lineHeight: 1.6 },
  appTitle: { fontSize: 11, fontWeight: 700, color: '#9ca3af', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 12 },
  noApps: { fontSize: 13, color: '#9ca3af', padding: '12px 0' },
  appRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #F5F6FA' },
  appLeft: { display: 'flex', alignItems: 'center', gap: 10 },
  appAvatar: { width: 34, height: 34, borderRadius: 9, background: 'linear-gradient(135deg, #111827, #374151)', color: '#fff', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  appName: { fontSize: 13, fontWeight: 600, color: '#1a1d2e' },
  appEmail: { fontSize: 11, color: '#9ca3af' },
  appRight: { display: 'flex', alignItems: 'center', gap: 8 },
  select: { padding: '5px 10px', border: '1.5px solid #eaecf0', borderRadius: 7, fontSize: 12, fontFamily: 'Inter, sans-serif', color: '#6b7280' },
  empty: { background: '#fff', borderRadius: 14, padding: '48px 24px', textAlign: 'center', color: '#9ca3af', fontSize: 14, border: '1px solid #eaecf0' },
};

