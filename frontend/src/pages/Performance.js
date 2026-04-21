import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import { formStyles as fs } from '../components/styles';
import { useToast } from '../context/ToastContext';
import { StarIcon, ChatBubbleLeftIcon, UserIcon, PencilSquareIcon } from '@heroicons/react/24/outline';
import { StarIcon as StarSolid } from '@heroicons/react/24/solid';

const empty = { employee: '', period: '', rating: 3, goals: '', achievements: '', feedback: '', status: 'Draft' };
const statusColors = { Draft: ['#F5F6FA','#6b7280'], Submitted: ['#dbeafe','#000000'], Acknowledged: ['#f3f4f6','#111827'] };
const avatarColors = ['#111827','#374151','#000000','#F5A623','#E05252','#000000'];
const getColor = name => avatarColors[(name?.charCodeAt(0) || 0) % avatarColors.length];

export default function Performance() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const toast = useToast();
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
      toast('Review updated');
    } else {
      const res = await api.post('/performance', form);
      setRecords([res.data, ...records]);
      toast('Review created');
    }
    setModal(false);
  };

  const Stars = ({ rating, onChange }) => (
    <div style={{ display: 'flex', gap: 3 }}>
      {[1,2,3,4,5].map(n => (
        <button key={n} type="button" onClick={() => onChange?.(n)} style={{ background: 'none', border: 'none', cursor: onChange ? 'pointer' : 'default', padding: 1 }}>
          {n <= rating
            ? <StarSolid style={{ width: 20, height: 20, color: '#F5A623' }} />
            : <StarIcon style={{ width: 20, height: 20, color: '#eaecf0' }} />}
        </button>
      ))}
    </div>
  );

  return (
    <div>
      <PageHeader title="Performance Reviews" subtitle="Track and manage employee performance" onAdd={openAdd} canAdd={canManage} addLabel="New Review" />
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
            <Stars rating={r.rating || 0} />
            {r.feedback && (
              <div style={s.feedback}>
                <ChatBubbleLeftIcon style={{ width: 14, height: 14, flexShrink: 0, marginTop: 1, color: '#9ca3af' }} />
                <span>"{r.feedback}"</span>
              </div>
            )}
            <div style={s.cardFooter}>
              <div style={s.reviewer}>
                <UserIcon style={{ width: 12, height: 12, color: '#9ca3af' }} />
                {r.reviewer?.name || '—'}
              </div>
              {canManage && (
                <button style={s.editBtn} onClick={() => openEdit(r)}>
                  <PencilSquareIcon style={{ width: 13, height: 13 }} /> Edit
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      {modal && (
        <Modal title={editing ? 'Edit Review' : 'New Performance Review'} onClose={() => setModal(false)}>
          <form onSubmit={handleSubmit}>
            <div style={fs.row2}>
              <div style={fs.field}><label style={fs.label}>Employee</label>
                <select style={fs.input} value={form.employee} onChange={e => setForm({ ...form, employee: e.target.value })} required>
                  <option value="">Select Employee</option>
                  {employees.map(e => <option key={e._id} value={e._id}>{e.name}</option>)}
                </select>
              </div>
              <div style={fs.field}><label style={fs.label}>Period</label>
                <input style={fs.input} placeholder="e.g. Q1 2025" value={form.period} onChange={e => setForm({ ...form, period: e.target.value })} required />
              </div>
            </div>
            <div style={fs.field}>
              <label style={fs.label}>Rating</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Stars rating={form.rating} onChange={n => setForm({ ...form, rating: n })} />
                <span style={{ fontSize: 13, color: '#6b7280' }}>{form.rating}/5</span>
              </div>
            </div>
            <div style={fs.field}><label style={fs.label}>Goals</label><textarea style={{ ...fs.input, height: 70, resize: 'vertical' }} placeholder="Goals for this period..." value={form.goals} onChange={e => setForm({ ...form, goals: e.target.value })} /></div>
            <div style={fs.field}><label style={fs.label}>Achievements</label><textarea style={{ ...fs.input, height: 70, resize: 'vertical' }} placeholder="Key achievements..." value={form.achievements} onChange={e => setForm({ ...form, achievements: e.target.value })} /></div>
            <div style={fs.field}><label style={fs.label}>Feedback</label><textarea style={{ ...fs.input, height: 70, resize: 'vertical' }} placeholder="Manager feedback..." value={form.feedback} onChange={e => setForm({ ...form, feedback: e.target.value })} /></div>
            <div style={fs.field}><label style={fs.label}>Status</label>
              <select style={fs.input} value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                {['Draft','Submitted','Acknowledged'].map(st => <option key={st}>{st}</option>)}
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
  card: { background: '#fff', borderRadius: 14, padding: 22, border: '1px solid #eaecf0', boxShadow: '0 2px 8px rgba(124,92,191,0.07)' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  empRow: { display: 'flex', alignItems: 'center', gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 11, color: '#fff', fontSize: 17, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  empName: { fontSize: 15, fontWeight: 700, color: '#1a1d2e', fontFamily: 'Inter, sans-serif' },
  period: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  badge: { padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700 },
  feedback: { display: 'flex', gap: 8, marginTop: 14, fontSize: 13, color: '#6b7280', fontStyle: 'italic', lineHeight: 1.5, background: '#F5F6FA', padding: '10px 12px', borderRadius: 8 },
  cardFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, paddingTop: 14, borderTop: '1px solid #f3f4f6' },
  reviewer: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#9ca3af' },
  editBtn: { padding: '6px 12px', background: '#F5F6FA', border: '1.5px solid #eaecf0', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 600, color: '#6b7280', display: 'flex', alignItems: 'center', gap: 4 },
  empty: { gridColumn: '1/-1', background: '#fff', borderRadius: 14, padding: '48px 24px', textAlign: 'center', color: '#9ca3af', fontSize: 14, border: '1px solid #eaecf0' },
};

