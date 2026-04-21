import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../api/axios';
import { PencilSquareIcon, CheckIcon } from '@heroicons/react/24/outline';

export default function Profile() {
  const { user } = useAuth();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', department: user?.department || '', position: user?.position || '' });
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' });
  const [pwLoading, setPwLoading] = useState(false);

  const handleSave = async () => {
    try {
      await api.put(`/employees/${user.id}`, form);
      toast('Profile updated successfully');
      setEditing(false);
    } catch { toast('Failed to update profile', 'error'); }
  };

  const handlePwChange = async e => {
    e.preventDefault();
    if (pwForm.newPw !== pwForm.confirm) return toast('Passwords do not match', 'error');
    if (pwForm.newPw.length < 6) return toast('Password must be at least 6 characters', 'error');
    setPwLoading(true);
    try {
      await api.put(`/employees/${user.id}`, { password: pwForm.newPw });
      toast('Password changed successfully');
      setPwForm({ current: '', newPw: '', confirm: '' });
    } catch { toast('Failed to change password', 'error'); }
    finally { setPwLoading(false); }
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div style={s.wrap}>
      <div style={s.left}>
        {/* Avatar card */}
        <div style={s.avatarCard}>
          <div style={s.avatar}>{initials}</div>
          <div style={s.name}>{user?.name}</div>
          <div style={s.role}>{user?.role}</div>
          <div style={s.email}>{user?.email}</div>
          <div style={s.chips}>
            {user?.department && <span style={s.chip}>{user.department}</span>}
            {user?.position && <span style={s.chip}>{user.position}</span>}
          </div>
        </div>

        {/* Change password */}
        <div style={s.card}>
          <div style={s.cardTitle}>Change Password</div>
          <form onSubmit={handlePwChange}>
            <div style={s.field}>
              <label style={s.label}>New Password</label>
              <input style={s.input} type="password" placeholder="••••••••" value={pwForm.newPw} onChange={e => setPwForm({ ...pwForm, newPw: e.target.value })} required />
            </div>
            <div style={s.field}>
              <label style={s.label}>Confirm Password</label>
              <input style={s.input} type="password" placeholder="••••••••" value={pwForm.confirm} onChange={e => setPwForm({ ...pwForm, confirm: e.target.value })} required />
            </div>
            <button style={s.btn} type="submit" disabled={pwLoading}>{pwLoading ? 'Saving...' : 'Update Password'}</button>
          </form>
        </div>
      </div>

      <div style={s.right}>
        <div style={s.card}>
          <div style={s.cardHead}>
            <div style={s.cardTitle}>Personal Information</div>
            {!editing
              ? <button style={s.editBtn} onClick={() => setEditing(true)}><PencilSquareIcon style={{ width: 14, height: 14 }} /> Edit</button>
              : <button style={s.saveBtn} onClick={handleSave}><CheckIcon style={{ width: 14, height: 14 }} /> Save</button>
            }
          </div>
          <div style={s.grid2}>
            {[
              { label: 'Full Name', key: 'name' },
              { label: 'Phone', key: 'phone' },
              { label: 'Department', key: 'department' },
              { label: 'Position', key: 'position' },
            ].map(f => (
              <div key={f.key} style={s.field}>
                <label style={s.label}>{f.label}</label>
                {editing
                  ? <input style={s.input} value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} />
                  : <div style={s.value}>{form[f.key] || <span style={{ color: '#9ca3af' }}>Not set</span>}</div>
                }
              </div>
            ))}
            <div style={s.field}>
              <label style={s.label}>Email</label>
              <div style={s.value}>{user?.email}</div>
            </div>
            <div style={s.field}>
              <label style={s.label}>Role</label>
              <div style={s.value}>{user?.role}</div>
            </div>
          </div>
        </div>

        {/* Account info */}
        <div style={s.card}>
          <div style={s.cardTitle}>Account Details</div>
          <div style={s.infoRow}><span style={s.infoLabel}>User ID</span><span style={s.infoVal}>{user?.id}</span></div>
          <div style={s.infoRow}><span style={s.infoLabel}>Role</span><span style={{ ...s.chip, marginLeft: 0 }}>{user?.role}</span></div>
          <div style={s.infoRow}><span style={s.infoLabel}>Status</span><span style={{ ...s.chip, background: '#dcfce7', color: '#16a34a' }}>Active</span></div>
        </div>
      </div>
    </div>
  );
}

const s = {
  wrap: { display: 'grid', gridTemplateColumns: '280px 1fr', gap: 20, alignItems: 'start' },
  left: { display: 'flex', flexDirection: 'column', gap: 16 },
  right: { display: 'flex', flexDirection: 'column', gap: 16 },
  avatarCard: { background: '#fff', borderRadius: 16, padding: '28px 20px', border: '1px solid #eaecf0', textAlign: 'center' },
  avatar: { width: 72, height: 72, borderRadius: 18, background: '#111827', color: '#fff', fontSize: 26, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' },
  name: { fontSize: 17, fontWeight: 800, color: '#1a1d2e', marginBottom: 4 },
  role: { fontSize: 12, color: '#6b7280', marginBottom: 4 },
  email: { fontSize: 12, color: '#9ca3af', marginBottom: 14 },
  chips: { display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' },
  chip: { padding: '4px 10px', borderRadius: 20, background: '#f3f4f6', color: '#374151', fontSize: 11, fontWeight: 600 },
  card: { background: '#fff', borderRadius: 16, padding: '22px', border: '1px solid #eaecf0' },
  cardHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  cardTitle: { fontSize: 15, fontWeight: 700, color: '#1a1d2e', marginBottom: 16 },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px' },
  field: { marginBottom: 16 },
  label: { display: 'block', fontSize: 11, fontWeight: 700, color: '#6b7280', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.4px' },
  input: { width: '100%', padding: '10px 12px', border: '1.5px solid #eaecf0', borderRadius: 9, fontSize: 13.5, color: '#1a1d2e', background: '#fff', boxSizing: 'border-box' },
  value: { fontSize: 14, color: '#1a1d2e', fontWeight: 500, padding: '10px 0' },
  btn: { width: '100%', padding: '11px', background: '#111827', color: '#fff', border: 'none', borderRadius: 9, fontSize: 13, fontWeight: 700, cursor: 'pointer' },
  editBtn: { display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', background: '#f3f4f6', border: '1px solid #eaecf0', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', color: '#374151' },
  saveBtn: { display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', background: '#111827', border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', color: '#fff' },
  infoRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f9f9fb' },
  infoLabel: { fontSize: 13, color: '#6b7280' },
  infoVal: { fontSize: 12, color: '#9ca3af', fontFamily: 'monospace' },
};
