import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { EnvelopeIcon, LockClosedIcon, UsersIcon } from '@heroicons/react/24/outline';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async e => {
    e.preventDefault(); setError(''); setLoading(true);
    try { await login(form.email, form.password); navigate('/'); }
    catch { setError('Invalid email or password.'); }
    finally { setLoading(false); }
  };

  return (
    <div style={s.page}>
      {/* Left */}
      <div style={s.left}>
        <div style={s.leftInner}>
          <div style={s.brand}>
            <div style={s.brandIcon}><UsersIcon style={{ width: 22, height: 22, color: '#fff' }} /></div>
            <span style={s.brandName}>HRPortal</span>
          </div>
          <h1 style={s.hero}>Manage your<br />team smarter.</h1>
          <p style={s.heroSub}>A modern HR platform for leave, payroll, attendance, and performance — all in one place.</p>
          <div style={s.featureList}>
            {['Employee Directory & Profiles','Leave & Attendance Tracking','Payroll Management','Performance Reviews'].map(f => (
              <div key={f} style={s.featureItem}>
                <div style={s.featureCheck}>✓</div>
                <span>{f}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={s.blob1} /><div style={s.blob2} />
      </div>

      {/* Right */}
      <div style={s.right}>
        <div style={s.form} className="scale-in">
          <h2 style={s.formTitle}>Welcome back</h2>
          <p style={s.formSub}>Sign in to your account</p>

          {error && <div style={s.error}>{error}</div>}

          <form onSubmit={handleSubmit}>
            <div style={s.field}>
              <label style={s.label}>Email</label>
              <div style={s.inputWrap}>
                <EnvelopeIcon style={s.inputIcon} />
                <input style={s.input} type="email" placeholder="admin@hrportal.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
              </div>
            </div>
            <div style={s.field}>
              <label style={s.label}>Password</label>
              <div style={s.inputWrap}>
                <LockClosedIcon style={s.inputIcon} />
                <input style={s.input} type="password" placeholder="••••••••" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
              </div>
            </div>
            <button style={{ ...s.btn, opacity: loading ? 0.75 : 1 }} type="submit" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In →'}
            </button>
          </form>

          <div style={s.hint}>admin@hrportal.com · admin123</div>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { display: 'flex', minHeight: '100vh', fontFamily: 'Inter, sans-serif' },
  left: { flex: 1, background: 'linear-gradient(145deg,#000000 0%,#111827 50%,#374151 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 60, position: 'relative', overflow: 'hidden' },
  leftInner: { position: 'relative', zIndex: 1, maxWidth: 420 },
  brand: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 52 },
  brandIcon: { width: 44, height: 44, borderRadius: 12, background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.3)' },
  brandName: { fontSize: 18, fontWeight: 800, color: '#fff' },
  hero: { fontSize: 48, fontWeight: 900, color: '#fff', lineHeight: 1.15, marginBottom: 18, letterSpacing: '-1px' },
  heroSub: { fontSize: 14, color: 'rgba(255,255,255,0.65)', lineHeight: 1.7, marginBottom: 36 },
  featureList: { display: 'flex', flexDirection: 'column', gap: 12 },
  featureItem: { display: 'flex', alignItems: 'center', gap: 12, color: 'rgba(255,255,255,0.85)', fontSize: 13 },
  featureCheck: { width: 22, height: 22, borderRadius: 6, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#fff', flexShrink: 0 },
  blob1: { position: 'absolute', width: 380, height: 380, borderRadius: '50%', background: 'radial-gradient(circle,rgba(255,255,255,0.12) 0%,transparent 70%)', top: -100, right: -80, pointerEvents: 'none' },
  blob2: { position: 'absolute', width: 260, height: 260, borderRadius: '50%', background: 'radial-gradient(circle,rgba(255,255,255,0.08) 0%,transparent 70%)', bottom: -60, left: -40, pointerEvents: 'none' },

  right: { width: 460, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40, background: '#F5F6FA' },
  form: { width: '100%', maxWidth: 380 },
  formTitle: { fontSize: 26, fontWeight: 800, color: '#1a1d2e', marginBottom: 6, letterSpacing: '-0.3px' },
  formSub: { fontSize: 13, color: '#9ca3af', marginBottom: 32 },
  error: { background: '#fff0f0', color: '#E05252', border: '1px solid #fecaca', borderRadius: 10, padding: '11px 14px', fontSize: 13, marginBottom: 20 },
  field: { marginBottom: 18 },
  label: { display: 'block', fontSize: 11, fontWeight: 700, color: '#6b7280', marginBottom: 7, letterSpacing: '0.4px', textTransform: 'uppercase' },
  inputWrap: { position: 'relative' },
  inputIcon: { position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#9ca3af', pointerEvents: 'none' },
  input: { width: '100%', padding: '12px 14px 12px 40px', border: '1.5px solid #eaecf0', borderRadius: 10, fontSize: 13.5, color: '#1a1d2e', background: '#fff', boxSizing: 'border-box' },
  btn: { width: '100%', padding: '13px', background: '#111827', color: '#fff', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: 'pointer', marginTop: 8, boxShadow: '0 4px 16px rgba(0,0,0,0.2)', letterSpacing: '0.2px' },
  hint: { marginTop: 22, textAlign: 'center', fontSize: 11, color: '#9ca3af', background: '#fff', border: '1px solid #eaecf0', borderRadius: 8, padding: '8px 14px' },
};

