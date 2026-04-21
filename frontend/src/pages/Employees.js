import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import { formStyles as fs } from '../components/styles';
import { useToast } from '../context/ToastContext';
import { MagnifyingGlassIcon, PencilSquareIcon, TrashIcon, UsersIcon } from '@heroicons/react/24/outline';

const empty = { name: '', email: '', password: '', role: 'Employee', department: '', position: '', phone: '', status: 'Active' };
const roleColors = { Admin: ['#f3f4f6','#111827'], Manager: ['#dbeafe','#000000'], Employee: ['#f0fdf4','#15803d'] };
const statusColors = { Active: ['#f3f4f6','#111827'], Inactive: ['#fdeaea','#E05252'], Onboarding: ['#fef9c3','#ca8a04'] };
const avatarColors = ['#111827','#374151','#000000','#F5A623','#E05252','#000000','#4CAF82','#000000'];
const getColor = name => avatarColors[(name?.charCodeAt(0) || 0) % avatarColors.length];

export default function Employees() {
  const { user } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');

  const toast = useToast();
  const canManage = user?.role === 'Admin' || user?.role === 'Manager';

  useEffect(() => { api.get('/employees').then(r => setEmployees(r.data)); }, []);

  const openAdd = () => { setForm(empty); setEditing(null); setModal(true); };
  const openEdit = emp => { setForm({ ...emp, password: '' }); setEditing(emp._id); setModal(true); };

  const handleSubmit = async e => {
    e.preventDefault();
    const payload = { ...form };
    if (editing && !payload.password) delete payload.password;
    if (editing) {
      const res = await api.put(`/employees/${editing}`, payload);
      setEmployees(employees.map(e => e._id === editing ? res.data : e));
      toast('Employee updated');
    } else {
      const res = await api.post('/employees', payload);
      setEmployees([...employees, res.data]);
      toast('Employee created');
    }
    setModal(false);
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this employee?')) return;
    await api.delete(`/employees/${id}`);
    setEmployees(employees.filter(e => e._id !== id));
    toast('Employee deleted', 'info');
  };

  const filtered = employees.filter(e =>
    e.name?.toLowerCase().includes(search.toLowerCase()) ||
    e.email?.toLowerCase().includes(search.toLowerCase()) ||
    e.department?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <PageHeader title="Employees" subtitle={`${employees.length} total members`} onAdd={openAdd} canAdd={user?.role === 'Admin'} addLabel="Add Employee" />

      <div style={s.searchBar}>
        <div style={s.searchWrap}>
          <MagnifyingGlassIcon style={s.searchIcon} />
          <input style={s.search} placeholder="Search by name, email, department..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div style={s.count}>{filtered.length} result{filtered.length !== 1 ? 's' : ''}</div>
      </div>

      <div style={s.grid}>
        {filtered.map(emp => (
          <div key={emp._id} style={s.card}>
            <div style={s.cardTop}>
              <div style={{ ...s.avatar, background: getColor(emp.name) }}>{emp.name?.[0]?.toUpperCase()}</div>
              <span style={{ ...s.roleBadge, background: roleColors[emp.role]?.[0], color: roleColors[emp.role]?.[1] }}>{emp.role}</span>
            </div>
            <div style={s.name}>{emp.name}</div>
            <div style={s.position}>{emp.position || 'No position'}</div>
            <div style={s.dept}>{emp.department || 'No department'}</div>
            <div style={s.divider} />
            <div style={s.email}>{emp.email}</div>
            {emp.phone && <div style={s.phone}>{emp.phone}</div>}
            <div style={s.cardBottom}>
              <span style={{ ...s.statusBadge, background: statusColors[emp.status]?.[0], color: statusColors[emp.status]?.[1] }}>{emp.status}</span>
              {canManage && (
                <div style={s.actions}>
                  <button style={s.editBtn} onClick={() => openEdit(emp)}>
                    <PencilSquareIcon style={{ width: 13, height: 13 }} /> Edit
                  </button>
                  {user?.role === 'Admin' && (
                    <button style={s.delBtn} onClick={() => handleDelete(emp._id)}>
                      <TrashIcon style={{ width: 14, height: 14 }} />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div style={s.empty}>
          <UsersIcon style={{ width: 48, height: 48, margin: '0 auto 12px', display: 'block', opacity: 0.25, color: '#111827' }} />
          No employees found.
        </div>
      )}

      {modal && (
        <Modal title={editing ? 'Edit Employee' : 'Add Employee'} onClose={() => setModal(false)}>
          <form onSubmit={handleSubmit}>
            <div style={fs.row2}>
              <div style={fs.field}><label style={fs.label}>Full Name</label><input style={fs.input} placeholder="John Doe" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
              <div style={fs.field}><label style={fs.label}>Email</label><input style={fs.input} type="email" placeholder="john@company.com" value={form.email || ''} onChange={e => setForm({ ...form, email: e.target.value })} required /></div>
            </div>
            <div style={fs.row2}>
              <div style={fs.field}><label style={fs.label}>Department</label><input style={fs.input} placeholder="Engineering" value={form.department || ''} onChange={e => setForm({ ...form, department: e.target.value })} /></div>
              <div style={fs.field}><label style={fs.label}>Position</label><input style={fs.input} placeholder="Software Engineer" value={form.position || ''} onChange={e => setForm({ ...form, position: e.target.value })} /></div>
            </div>
            <div style={fs.row2}>
              <div style={fs.field}><label style={fs.label}>Phone</label><input style={fs.input} placeholder="+1 234 567 8900" value={form.phone || ''} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
              {!editing && <div style={fs.field}><label style={fs.label}>Password</label><input style={fs.input} type="password" placeholder="••••••••" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required /></div>}
            </div>
            <div style={fs.row2}>
              <div style={fs.field}>
                <label style={fs.label}>Role</label>
                <select style={fs.input} value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                  {['Employee', 'Manager', 'Admin'].map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div style={fs.field}>
                <label style={fs.label}>Status</label>
                <select style={fs.input} value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                  {['Active', 'Inactive', 'Onboarding'].map(st => <option key={st}>{st}</option>)}
                </select>
              </div>
            </div>
            <button style={fs.submitBtn} type="submit">{editing ? 'Update Employee' : 'Create Employee'}</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

const s = {
  searchBar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, gap: 12 },
  searchWrap: { position: 'relative', flex: 1, maxWidth: 400 },
  searchIcon: { position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', width: 16, height: 16, color: '#9ca3af' },
  search: { width: '100%', padding: '11px 14px 11px 42px', border: '1.5px solid #eaecf0', borderRadius: 10, fontSize: 14, background: '#fff', boxSizing: 'border-box', fontFamily: 'Inter, sans-serif' },
  count: { fontSize: 13, color: '#9ca3af', fontWeight: 500, whiteSpace: 'nowrap' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 },
  card: { background: '#fff', borderRadius: 14, padding: 20, border: '1px solid #eaecf0', boxShadow: '0 2px 8px rgba(124,92,191,0.07)', transition: 'box-shadow 0.2s' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  avatar: { width: 52, height: 52, borderRadius: 13, color: '#fff', fontSize: 20, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  roleBadge: { padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700 },
  name: { fontSize: 15, fontWeight: 700, color: '#1a1d2e', marginBottom: 3, fontFamily: 'Inter, sans-serif' },
  position: { fontSize: 13, color: '#111827', fontWeight: 600, marginBottom: 2 },
  dept: { fontSize: 13, color: '#6b7280', marginBottom: 12 },
  divider: { height: 1, background: '#f3f4f6', marginBottom: 12 },
  email: { fontSize: 12, color: '#6b7280', marginBottom: 2 },
  phone: { fontSize: 12, color: '#9ca3af' },
  cardBottom: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 },
  statusBadge: { padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700 },
  actions: { display: 'flex', gap: 6 },
  editBtn: { padding: '6px 12px', background: '#F5F6FA', border: '1.5px solid #eaecf0', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 600, color: '#6b7280', display: 'flex', alignItems: 'center', gap: 4 },
  delBtn: { width: 32, height: 32, background: '#fdeaea', border: 'none', borderRadius: 8, cursor: 'pointer', color: '#E05252', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  empty: { textAlign: 'center', padding: '60px 24px', color: '#9ca3af', fontSize: 14 },
};

