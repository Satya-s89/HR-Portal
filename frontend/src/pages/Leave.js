import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import { formStyles as fs, tableStyles as ts } from '../components/styles';

const empty = { type: 'Annual', startDate: '', endDate: '', reason: '' };
const statusColors = { Pending: ['#fef9c3','#ca8a04'], Approved: ['#dcfce7','#16a34a'], Rejected: ['#fee2e2','#dc2626'] };
const typeColors = { Annual: '#6366f1', Sick: '#ef4444', Unpaid: '#64748b', Maternity: '#ec4899', Paternity: '#3b82f6' };
const cols = '1.8fr 1fr 1fr 1fr 2fr 1fr 1fr';

export default function Leave() {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);
  const canReview = user?.role === 'Admin' || user?.role === 'Manager';

  useEffect(() => { api.get('/leave').then(r => setLeaves(r.data)); }, []);

  const handleSubmit = async e => {
    e.preventDefault();
    const res = await api.post('/leave', form);
    setLeaves([res.data, ...leaves]);
    setModal(false); setForm(empty);
  };

  const updateStatus = async (id, status) => {
    const res = await api.put(`/leave/${id}/status`, { status });
    setLeaves(leaves.map(l => l._id === id ? res.data : l));
  };

  const days = (a, b) => Math.max(1, Math.round((new Date(b) - new Date(a)) / 86400000) + 1);

  return (
    <div>
      <PageHeader title="Leave Requests" subtitle="Manage time-off requests" onAdd={() => setModal(true)} addLabel="+ Request Leave" />

      <div style={ts.wrap}>
        <div style={{ ...ts.thead, gridTemplateColumns: cols }}>
          <span>Employee</span><span>Type</span><span>From</span><span>To</span><span>Reason</span><span>Status</span>{canReview && <span>Actions</span>}
        </div>
        {leaves.length === 0 && <div style={ts.empty}>No leave requests found.</div>}
        {leaves.map(l => (
          <div key={l._id} style={{ ...ts.row, gridTemplateColumns: cols }}>
            <span style={ts.empCell}>
              <div style={ts.avatar}>{l.employee?.name?.[0]?.toUpperCase() || '?'}</div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{l.employee?.name || 'Me'}</div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>{days(l.startDate, l.endDate)} day{days(l.startDate, l.endDate) !== 1 ? 's' : ''}</div>
              </div>
            </span>
            <span><span style={{ fontSize: 12, fontWeight: 600, color: typeColors[l.type] || '#64748b' }}>{l.type}</span></span>
            <span style={{ fontSize: 13, color: '#374151' }}>{new Date(l.startDate).toLocaleDateString()}</span>
            <span style={{ fontSize: 13, color: '#374151' }}>{new Date(l.endDate).toLocaleDateString()}</span>
            <span style={{ fontSize: 13, color: '#64748b' }}>{l.reason || <span style={{ color: '#cbd5e1' }}>—</span>}</span>
            <span><span style={{ ...ts.badge, background: statusColors[l.status]?.[0], color: statusColors[l.status]?.[1] }}>{l.status}</span></span>
            {canReview && (
              <span style={{ display: 'flex', gap: 6 }}>
                {l.status === 'Pending' && <>
                  <button style={s.approveBtn} onClick={() => updateStatus(l._id, 'Approved')} title="Approve">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </button>
                  <button style={s.rejectBtn} onClick={() => updateStatus(l._id, 'Rejected')} title="Reject">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/><line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>
                  </button>
                </>}
              </span>
            )}
          </div>
        ))}
      </div>

      {modal && (
        <Modal title="Request Leave" onClose={() => setModal(false)} width={440}>
          <form onSubmit={handleSubmit}>
            <div style={fs.field}>
              <label style={fs.label}>Leave Type</label>
              <select style={fs.input} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                {['Annual', 'Sick', 'Unpaid', 'Maternity', 'Paternity'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div style={fs.row2}>
              <div style={fs.field}><label style={fs.label}>Start Date</label><input style={fs.input} type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} required /></div>
              <div style={fs.field}><label style={fs.label}>End Date</label><input style={fs.input} type="date" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} required /></div>
            </div>
            <div style={fs.field}>
              <label style={fs.label}>Reason (optional)</label>
              <textarea style={{ ...fs.input, height: 90, resize: 'vertical' }} placeholder="Briefly describe your reason..." value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} />
            </div>
            <button style={fs.submitBtn} type="submit">Submit Request</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

const s = {
  approveBtn: { width: 30, height: 30, background: '#dcfce7', color: '#16a34a', border: 'none', borderRadius: 7, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  rejectBtn: { width: 30, height: 30, background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: 7, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
};
