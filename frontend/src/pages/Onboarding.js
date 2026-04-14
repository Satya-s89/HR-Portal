import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import { formStyles as fs } from '../components/styles';

const empty = { employee: '', type: 'Onboarding', notes: '', tasks: [{ title: '', dueDate: '' }] };

export default function Onboarding() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [expanded, setExpanded] = useState(null);
  const canManage = user?.role === 'Admin' || user?.role === 'Manager';

  useEffect(() => {
    api.get('/onboarding').then(r => setRecords(r.data));
    if (canManage) api.get('/employees').then(r => setEmployees(r.data));
  }, [canManage]);

  const handleSubmit = async e => {
    e.preventDefault();
    const res = await api.post('/onboarding', form);
    setRecords([res.data, ...records]);
    setModal(false); setForm(empty);
  };

  const toggleTask = async (recordId, taskId, completed) => {
    const res = await api.put(`/onboarding/${recordId}/task/${taskId}`, { completed });
    setRecords(records.map(r => r._id === recordId ? res.data : r));
  };

  const addTask = () => setForm({ ...form, tasks: [...form.tasks, { title: '', dueDate: '' }] });
  const updateTask = (i, field, val) => {
    const tasks = [...form.tasks];
    tasks[i][field] = val;
    setForm({ ...form, tasks });
  };

  return (
    <div>
      <PageHeader title="Onboarding / Offboarding" subtitle="Manage employee transitions" onAdd={() => setModal(true)} canAdd={canManage} addLabel="+ New Checklist" />

      <div style={s.list}>
        {records.length === 0 && <div style={s.empty}>No onboarding records found.</div>}
        {records.map(r => {
          const done = r.tasks?.filter(t => t.completed).length || 0;
          const total = r.tasks?.length || 0;
          const pct = total ? Math.round((done / total) * 100) : 0;
          const isOnboarding = r.type === 'Onboarding';
          return (
            <div key={r._id} style={s.card}>
              <div style={s.cardHeader} onClick={() => setExpanded(expanded === r._id ? null : r._id)}>
                <div style={s.cardLeft}>
                  <div style={{ ...s.typeIcon, background: isOnboarding ? '#ede9fe' : '#fce7f3', color: isOnboarding ? '#7c3aed' : '#be185d' }}>
                    {isOnboarding
                      ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><polyline points="10 17 15 12 10 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><line x1="15" y1="12" x2="3" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                      : <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><polyline points="16 17 21 12 16 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><line x1="21" y1="12" x2="9" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                    }
                  </div>
                  <div>
                    <div style={s.empName}>{r.employee?.name || '—'}</div>
                    <div style={s.typeName}>{r.type}</div>
                  </div>
                </div>
                <div style={s.cardRight}>
                  <div style={s.progressWrap}>
                    <div style={s.progressBar}>
                      <div style={{ ...s.progressFill, width: `${pct}%`, background: pct === 100 ? '#10b981' : '#6366f1' }} />
                    </div>
                    <span style={s.progressText}>{done}/{total}</span>
                  </div>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ transform: expanded === r._id ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', color: '#94a3b8' }}>
                    <polyline points="6 9 12 15 18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </div>

              {expanded === r._id && (
                <div style={s.taskList}>
                  {r.tasks?.map(t => (
                    <label key={t._id} style={s.task}>
                      <div style={{ ...s.checkbox, background: t.completed ? '#6366f1' : '#fff', borderColor: t.completed ? '#6366f1' : '#e2e8f0' }}>
                        {t.completed && <svg width="10" height="10" viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                      </div>
                      <input type="checkbox" checked={t.completed} onChange={e => toggleTask(r._id, t._id, e.target.checked)} style={{ display: 'none' }} />
                      <span style={{ ...s.taskTitle, textDecoration: t.completed ? 'line-through' : 'none', color: t.completed ? '#94a3b8' : '#374151' }}>{t.title}</span>
                      {t.dueDate && <span style={s.dueDate}>Due {new Date(t.dueDate).toLocaleDateString()}</span>}
                    </label>
                  ))}
                  {r.notes && <div style={s.notes}><strong>Notes:</strong> {r.notes}</div>}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {modal && (
        <Modal title="New Onboarding / Offboarding" onClose={() => setModal(false)}>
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
                <label style={fs.label}>Type</label>
                <select style={fs.input} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                  <option>Onboarding</option><option>Offboarding</option>
                </select>
              </div>
            </div>
            <div style={fs.field}>
              <label style={fs.label}>Notes</label>
              <textarea style={{ ...fs.input, height: 70, resize: 'vertical' }} placeholder="Additional notes..." value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
            </div>
            <div style={s.taskHeader}>
              <span style={fs.label}>Tasks</span>
              <button type="button" style={s.addTaskBtn} onClick={addTask}>+ Add Task</button>
            </div>
            {form.tasks.map((t, i) => (
              <div key={i} style={{ ...fs.row2, marginBottom: 8 }}>
                <input style={{ ...fs.input, marginBottom: 0 }} placeholder="Task title" value={t.title} onChange={e => updateTask(i, 'title', e.target.value)} required />
                <input style={{ ...fs.input, marginBottom: 0 }} type="date" value={t.dueDate} onChange={e => updateTask(i, 'dueDate', e.target.value)} />
              </div>
            ))}
            <button style={{ ...fs.submitBtn, marginTop: 16 }} type="submit">Create Checklist</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

const s = {
  list: { display: 'flex', flexDirection: 'column', gap: 12 },
  card: { background: '#fff', borderRadius: 14, border: '1px solid #f1f5f9', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 24px', cursor: 'pointer' },
  cardLeft: { display: 'flex', alignItems: 'center', gap: 14 },
  typeIcon: { width: 38, height: 38, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  empName: { fontSize: 15, fontWeight: 700, color: '#0f172a' },
  typeName: { fontSize: 12, color: '#64748b', marginTop: 2 },
  cardRight: { display: 'flex', alignItems: 'center', gap: 16 },
  progressWrap: { display: 'flex', alignItems: 'center', gap: 10 },
  progressBar: { width: 100, height: 6, background: '#f1f5f9', borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3, transition: 'width 0.3s ease' },
  progressText: { fontSize: 12, color: '#64748b', fontWeight: 600, whiteSpace: 'nowrap' },
  taskList: { padding: '0 24px 20px', borderTop: '1px solid #f8fafc' },
  task: { display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #f8fafc', cursor: 'pointer' },
  checkbox: { width: 20, height: 20, borderRadius: 5, border: '2px solid', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.15s' },
  taskTitle: { flex: 1, fontSize: 14, transition: 'all 0.15s' },
  dueDate: { fontSize: 11, color: '#94a3b8', whiteSpace: 'nowrap' },
  notes: { marginTop: 12, fontSize: 13, color: '#64748b', background: '#f8fafc', padding: '10px 14px', borderRadius: 8 },
  empty: { background: '#fff', borderRadius: 14, padding: '48px 24px', textAlign: 'center', color: '#94a3b8', fontSize: 14, border: '1px solid #f1f5f9' },
  taskHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  addTaskBtn: { padding: '5px 12px', background: '#f1f5f9', border: '1.5px solid #e2e8f0', borderRadius: 7, cursor: 'pointer', fontSize: 12, fontWeight: 600, color: '#374151' },
};
