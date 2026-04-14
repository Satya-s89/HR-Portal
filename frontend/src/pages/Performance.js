import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import { formStyles as fs } from '../components/styles';

const empty = { employee: '', period: '', rating: 3, goals: '', achievements: '', feedback: '', status: 'Draft' };
const statusColors = { Draft: ['#f1f5f9','#64748b'], Submitted: ['#dbeafe','#1d4ed8'], Acknowledged: ['#dcfce7','#16a34a'] };
const avatarColors = ['#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981','#3b82f6'];
const getColor = name => avatarColors[(name?.charCodeAt(0) || 0) % avatarColors.length];

export default function Performance() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const canManage = user?.role === 'Admin' || user?.role === 'Manager';

  useEffect(() => {
    api.get('/performance').then(r => setRecords(r.data));
    if (canManage) api.get('/employees').then(r => setEmployees(r.data));
  }, [canManage]);

  const openAdd = () => { setForm(empty); setEditing(null); setModal(true); };
  const openEdit = r => { setForm({ ...r, employee: r.employee?._id }); setEditing(r._id); setModal(true); };

  const handleSubmit = async e => {
    e.preventDefault();
    if (editing) {
      const res = await api.put(`/performance/${editing}`, form);
      setRecords(records.map(r => r._id === editing ? res.data : r));
    } else {
      const res = await api.post('/performance', form);
      setRecords([res.data, ...records]);
    }
    setModal(false);
  };

  const StarRating = ({ rating, onChange }) => (
    <div style={{ display: 'flex', gap: 4 }}>
      {[1,2,3,4,5].map(n => (
        <button key={n} type="button" onClick={() => onChange && onChange(n)} style={{ background: 'none', border: 'none', cursor: onChange ? 'pointer' : 'default', padding: 2 }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill={n <= rating ? '#f59e0b' : 'none'}>
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      ))}
    </div>
  );

  return (
    <div>
      <PageHeader title="Performance Reviews" subtitle="Track and manage employee performance" onAdd={openAdd} canAdd={canManage} addLabel="+ New Review" />

      <div style={s.grid}>
        {records.length === 0 && <div style={s.empty}>No performance reviews found.</div>}
        {records.map(r => (
          <div key={r._id} style={s.card}>
            <div style={s.cardTop}>
              <div style={s.empRow}>
                <div style={{ ...s.avatar, background: getColor(r.employee?.name) }}>{r.employee?.name?.[0]?.toUpperCase() || '?'}</div>
                <div>
                  <div style={s.empName}>{r.employee?.name || '—'}</div>
                  <div style={s.period}>{r.period}</div>
                </div>
              </div>
              <span style={{ ...s.badge, background: statusColors[r.status]?.[0], color: statusColors[r.status]?.[1] }}>{r.status}</span>
            </div>

            <StarRating rating={r.rating || 0} />

            {r.feedback && (
              <div style={s.feedback}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0, marginTop: 1 }}>
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke="#94a3b8" strokeWidth="2"/>
                </svg>
                <span>"{r.feedback}"</span>
              </div>
            )}

            <div style={s.cardFooter}>
              <div style={s.reviewer}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" stroke="#94a3b8" strokeWidth="2"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round"/></svg>
                {r.reviewer?.name || '—'}
              </div>
              {canManage && <button style={s.editBtn} onClick={() => openEdit(r)}>Edit</button>}
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <Modal title={editing ? 'Edit Review' : 'New Performance Review'} onClose={() => setModal(false)}>
          <form onSubmit={handleSubmit}>
            <div style={fs.row2}>
              <div style={fs.field}>
                <label style={fs.label}>Employee</label>
                <select style={fs.input} value={form.employee} onChange={e => setForm({ ...form, employee: e.target.value })} required>
                  <option value="">Select Employee</option>
                  {employees.map(e => <option key={e._id} value={e._id}>{e.name}</option>)}
                </select>
              </div>
              <div style={fs.field}>
                <label style={fs.label}>Period</label>
                <input style={fs.input} placeholder="e.g. Q1 2025" value={form.period} onChange={e => setForm({ ...form, period: e.target.value })} required />
              </div>
            </div>
            <div style={fs.field}>
              <label style={fs.label}>Rating</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {[1,2,3,4,5].map(n => (
                  <button key={n} type="button" onClick={() => setForm({ ...form, rating: n })} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}>
                    <svg width="28" height="28" viewBox="0 0 24 24" fill={n <= form.rating ? '#f59e0b' : 'none'}>
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                ))}
                <span style={{ fontSize: 13, color: '#64748b' }}>{form.rating}/5</span>
              </div>
            </div>
            <div style={fs.field}><label style={fs.label}>Goals</label><textarea style={{ ...fs.input, height: 70, resize: 'vertical' }} placeholder="Goals for this period..." value={form.goals} onChange={e => setForm({ ...form, goals: e.target.value })} /></div>
            <div style={fs.field}><label style={fs.label}>Achievements</label><textarea style={{ ...fs.input, height: 70, resize: 'vertical' }} placeholder="Key achievements..." value={form.achievements} onChange={e => setForm({ ...form, achievements: e.target.value })} /></div>
            <div style={fs.field}><label style={fs.label}>Feedback</label><textarea style={{ ...fs.input, height: 70, resize: 'vertical' }} placeholder="Manager feedback..." value={form.feedback} onChange={e => setForm({ ...form, feedback: e.target.value })} /></div>
            <div style={fs.field}>
              <label style={fs.label}>Status</label>
              <select style={fs.input} value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                {['Draft', 'Submitted', 'Acknowledged'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <button style={fs.submitBtn} type="submit">{editing ? 'Update Review' : 'Create Review'}</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

const s = {
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 },
  card: { background: '#fff', borderRadius: 14, padding: 22, border: '1px solid #f1f5f9', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  empRow: { display: 'flex', alignItems: 'center', gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 11, color: '#fff', fontSize: 17, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  empName: { fontSize: 15, fontWeight: 700, color: '#0f172a' },
  period: { fontSize: 12, color: '#64748b', marginTop: 2 },
  badge: { padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700 },
  feedback: { display: 'flex', gap: 8, marginTop: 14, fontSize: 13, color: '#64748b', fontStyle: 'italic', lineHeight: 1.5, background: '#f8fafc', padding: '10px 12px', borderRadius: 8 },
  cardFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, paddingTop: 14, borderTop: '1px solid #f8fafc' },
  reviewer: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#94a3b8' },
  editBtn: { padding: '6px 14px', background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 600, color: '#374151' },
  empty: { gridColumn: '1/-1', background: '#fff', borderRadius: 14, padding: '48px 24px', textAlign: 'center', color: '#94a3b8', fontSize: 14, border: '1px solid #f1f5f9' },
};
