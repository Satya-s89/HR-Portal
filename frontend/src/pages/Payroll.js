import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import { formStyles as fs, tableStyles as ts } from '../components/styles';
import { useToast } from '../context/ToastContext';
import { CurrencyDollarIcon, CheckBadgeIcon } from '@heroicons/react/24/outline';

const empty = { employee: '', month: new Date().getMonth() + 1, year: new Date().getFullYear(), basicSalary: '', allowances: 0, deductions: 0 };
const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const colsAdmin = '2fr 1fr 1fr 1fr 1fr 1.2fr 1fr 1fr';
const colsEmployee = '2fr 1fr 1fr 1fr 1fr 1.2fr 1fr';

export default function Payroll() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);
  const toast = useToast();
  const isAdmin = user?.role === 'Admin';

  useEffect(() => {
    api.get('/payroll').then(r => setRecords(r.data));
    if (isAdmin) api.get('/employees').then(r => setEmployees(r.data));
  }, [isAdmin]);

  const handleSubmit = async e => {
    e.preventDefault();
    const res = await api.post('/payroll', form);
    setRecords([res.data, ...records]);
    setModal(false); setForm(empty);
    toast('Payroll record created');
  };

  const markPaid = async id => {
    const res = await api.put(`/payroll/${id}`, { status: 'Paid', paidAt: new Date() });
    setRecords(records.map(r => r._id === id ? res.data : r));
    toast('Marked as paid', 'success');
  };

  const totalNet = records.reduce((a, r) => a + (r.netSalary || 0), 0);
  const totalPending = records.filter(r => r.status === 'Pending').reduce((a, r) => a + (r.netSalary || 0), 0);

  return (
    <div>
      <PageHeader title="Payroll" subtitle="Manage employee compensation" onAdd={() => setModal(true)} canAdd={isAdmin} addLabel="Add Payroll" />

      <div style={s.summary}>
        {[
          { label: 'Total Payroll', value: `$${totalNet.toLocaleString()}`, color: '#111827' },
          { label: 'Pending Amount', value: `$${totalPending.toLocaleString()}`, color: '#F5A623' },
          { label: 'Paid Records', value: records.filter(r => r.status === 'Paid').length, color: '#374151' },
          { label: 'Pending Records', value: records.filter(r => r.status === 'Pending').length, color: '#E05252' },
        ].map(c => (
          <div key={c.label} style={{ ...s.summaryCard, borderLeft: `4px solid ${c.color}` }}>
            <div style={{ ...s.summaryValue, color: c.color }}>{c.value}</div>
            <div style={s.summaryLabel}>{c.label}</div>
          </div>
        ))}
      </div>

      <div style={ts.wrap}>
        <div style={{ ...ts.thead, gridTemplateColumns: isAdmin ? colsAdmin : colsEmployee }}>
          <span>Employee</span><span>Period</span><span>Basic</span><span>Allowances</span><span>Deductions</span><span>Net Salary</span><span>Status</span>{isAdmin && <span>Action</span>}
        </div>
        {records.length === 0 && <div style={ts.empty}>No payroll records found.</div>}
        {records.map(r => (
          <div key={r._id} style={{ ...ts.row, gridTemplateColumns: isAdmin ? colsAdmin : colsEmployee }}>
            <span style={ts.empCell}>
              <div style={ts.avatar}>{r.employee?.name?.[0]?.toUpperCase() || '?'}</div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{r.employee?.name || '—'}</div>
                <div style={{ fontSize: 11, color: '#9ca3af' }}>{r.employee?.department || ''}</div>
              </div>
            </span>
            <span style={{ fontSize: 13 }}>{months[r.month - 1]} {r.year}</span>
            <span style={{ fontSize: 13 }}>${r.basicSalary?.toLocaleString()}</span>
            <span style={{ fontSize: 13, color: '#111827' }}>+${r.allowances?.toLocaleString()}</span>
            <span style={{ fontSize: 13, color: '#E05252' }}>-${r.deductions?.toLocaleString()}</span>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#1a1d2e' }}>${r.netSalary?.toLocaleString()}</span>
            <span><span style={{ ...ts.badge, background: r.status === 'Paid' ? '#f3f4f6' : '#fef9c3', color: r.status === 'Paid' ? '#111827' : '#ca8a04' }}>{r.status}</span></span>
            {isAdmin && <span>{r.status === 'Pending' && (
              <button style={s.payBtn} onClick={() => markPaid(r._id)}>
                <CheckBadgeIcon style={{ width: 13, height: 13 }} /> Mark Paid
              </button>
            )}</span>}
          </div>
        ))}
      </div>

      {modal && (
        <Modal title="Add Payroll Record" onClose={() => setModal(false)} width={460}>
          <form onSubmit={handleSubmit}>
            <div style={fs.field}>
              <label style={fs.label}>Employee</label>
              <select style={fs.input} value={form.employee} onChange={e => setForm({ ...form, employee: e.target.value })} required>
                <option value="">Select Employee</option>
                {employees.map(e => <option key={e._id} value={e._id}>{e.name}</option>)}
              </select>
            </div>
            <div style={fs.row2}>
              <div style={fs.field}><label style={fs.label}>Month</label>
                <select style={fs.input} value={form.month} onChange={e => setForm({ ...form, month: +e.target.value })}>
                  {months.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                </select>
              </div>
              <div style={fs.field}><label style={fs.label}>Year</label>
                <input style={fs.input} type="number" placeholder="2025" value={form.year} onChange={e => setForm({ ...form, year: +e.target.value })} required />
              </div>
            </div>
            <div style={fs.field}><label style={fs.label}>Basic Salary ($)</label><input style={fs.input} type="number" placeholder="5000" value={form.basicSalary} onChange={e => setForm({ ...form, basicSalary: +e.target.value })} required /></div>
            <div style={fs.row2}>
              <div style={fs.field}><label style={fs.label}>Allowances ($)</label><input style={fs.input} type="number" placeholder="0" value={form.allowances} onChange={e => setForm({ ...form, allowances: +e.target.value })} /></div>
              <div style={fs.field}><label style={fs.label}>Deductions ($)</label><input style={fs.input} type="number" placeholder="0" value={form.deductions} onChange={e => setForm({ ...form, deductions: +e.target.value })} /></div>
            </div>
            <div style={s.netPreview}>
              <CurrencyDollarIcon style={{ width: 16, height: 16, color: '#111827' }} />
              Net Salary: <strong>${((+form.basicSalary || 0) + (+form.allowances || 0) - (+form.deductions || 0)).toLocaleString()}</strong>
            </div>
            <button style={fs.submitBtn} type="submit">Create Payroll Record</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

const s = {
  summary: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 14, marginBottom: 24 },
  summaryCard: { background: '#fff', borderRadius: 12, padding: '18px 20px', border: '1px solid #eaecf0', boxShadow: '0 2px 8px rgba(124,92,191,0.07)' },
  summaryValue: { fontSize: 26, fontWeight: 800, letterSpacing: '-0.5px', fontFamily: 'Inter, sans-serif' },
  summaryLabel: { fontSize: 12, color: '#6b7280', marginTop: 4, fontWeight: 500 },
  payBtn: { padding: '6px 12px', background: 'linear-gradient(135deg, #111827, #000000)', color: '#fff', border: 'none', borderRadius: 7, cursor: 'pointer', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 },
  netPreview: { background: '#F5F6FA', border: '1px solid #eaecf0', borderRadius: 10, padding: '12px 16px', fontSize: 14, color: '#1a1d2e', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 },
};

