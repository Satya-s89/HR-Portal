import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch {
      setError('Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      {/* Left panel */}
      <div style={s.left}>
        <div style={s.leftContent}>
          <div style={s.brand}>
            <div style={s.brandIcon}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="#fff" strokeWidth="2" strokeLinecap="round"/>
                <circle cx="9" cy="7" r="4" stroke="#fff" strokeWidth="2"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke="#fff" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <span style={s.brandName}>HR Portal</span>
          </div>
          <h1 style={s.heroTitle}>Manage your<br />workforce with<br /><span style={s.heroAccent}>confidence.</span></h1>
          <p style={s.heroSub}>All-in-one HR platform for employees, leave, payroll, and more.</p>
          <div style={s.features}>
            {['Employee Directory', 'Leave Management', 'Payroll & Attendance', 'Performance Reviews'].map(f => (
              <div key={f} style={s.feature}>
                <div style={s.featureDot} />
                <span>{f}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={s.orb1} /><div style={s.orb2} />
      </div>

      {/* Right panel */}
      <div style={s.right}>
        <div style={s.card} className="scale-in">
          <div style={s.cardHeader}>
            <h2 style={s.title}>Welcome back</h2>
            <p style={s.subtitle}>Sign in to your account to continue</p>
          </div>

          {error && (
            <div style={s.error}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{flexShrink:0}}>
                <circle cx="12" cy="12" r="10" stroke="#dc2626" strokeWidth="2"/>
                <line x1="12" y1="8" x2="12" y2="12" stroke="#dc2626" strokeWidth="2" strokeLinecap="round"/>
                <circle cx="12" cy="16" r="1" fill="#dc2626"/>
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={s.field}>
              <label style={s.label}>Email address</label>
              <div style={s.inputWrap}>
                <svg style={s.inputIcon} width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="#94a3b8" strokeWidth="2"/>
                  <polyline points="22,6 12,13 2,6" stroke="#94a3b8" strokeWidth="2"/>
                </svg>
                <input
                  style={s.input}
                  type="email"
                  placeholder="admin@hrportal.com"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div style={s.field}>
              <label style={s.label}>Password</label>
              <div style={s.inputWrap}>
                <svg style={s.inputIcon} width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke="#94a3b8" strokeWidth="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="#94a3b8" strokeWidth="2"/>
                </svg>
                <input
                  style={s.input}
                  type="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  required
                />
              </div>
            </div>

            <button style={{ ...s.btn, opacity: loading ? 0.7 : 1 }} type="submit" disabled={loading}>
              {loading ? (
                <span style={s.btnLoading}>
                  <span style={s.spinner} />
                  Signing in...
                </span>
              ) : 'Sign In'}
            </button>
          </form>

          <div style={s.hint}>
            <span style={s.hintText}>Default: admin@hrportal.com / admin123</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { display: 'flex', minHeight: '100vh', fontFamily: 'Inter, sans-serif' },
  left: {
    flex: 1, background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #312e81 100%)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 60, position: 'relative', overflow: 'hidden',
  },
  leftContent: { position: 'relative', zIndex: 1, maxWidth: 440 },
  brand: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 48 },
  brandIcon: {
    width: 48, height: 48, borderRadius: 12,
    background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '1px solid rgba(255,255,255,0.2)',
  },
  brandName: { fontSize: 20, fontWeight: 700, color: '#fff', letterSpacing: '-0.3px' },
  heroTitle: { fontSize: 48, fontWeight: 800, color: '#fff', lineHeight: 1.15, marginBottom: 20, letterSpacing: '-1px' },
  heroAccent: { background: 'linear-gradient(90deg, #818cf8, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' },
  heroSub: { fontSize: 16, color: 'rgba(255,255,255,0.6)', marginBottom: 36, lineHeight: 1.6 },
  features: { display: 'flex', flexDirection: 'column', gap: 12 },
  feature: { display: 'flex', alignItems: 'center', gap: 12, color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  featureDot: { width: 8, height: 8, borderRadius: '50%', background: 'linear-gradient(135deg, #818cf8, #c084fc)', flexShrink: 0 },
  orb1: {
    position: 'absolute', width: 400, height: 400, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(99,102,241,0.3) 0%, transparent 70%)',
    top: -100, right: -100, pointerEvents: 'none',
  },
  orb2: {
    position: 'absolute', width: 300, height: 300, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(192,132,252,0.2) 0%, transparent 70%)',
    bottom: -50, left: -50, pointerEvents: 'none',
  },
  right: {
    width: 480, display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 40, background: '#f8fafc',
  },
  card: { width: '100%', maxWidth: 400 },
  cardHeader: { marginBottom: 32 },
  title: { fontSize: 28, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.5px', marginBottom: 6 },
  subtitle: { fontSize: 14, color: '#64748b' },
  error: {
    display: 'flex', alignItems: 'center', gap: 10,
    background: '#fef2f2', color: '#dc2626', padding: '12px 16px',
    borderRadius: 10, marginBottom: 20, fontSize: 13,
    border: '1px solid #fecaca',
  },
  field: { marginBottom: 20 },
  label: { display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 8 },
  inputWrap: { position: 'relative' },
  inputIcon: { position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' },
  input: {
    width: '100%', padding: '12px 14px 12px 42px',
    border: '1.5px solid #e2e8f0', borderRadius: 10,
    fontSize: 14, color: '#0f172a', background: '#fff',
    boxSizing: 'border-box',
  },
  btn: {
    width: '100%', padding: '14px',
    background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
    color: '#fff', border: 'none', borderRadius: 10,
    fontSize: 15, fontWeight: 700, cursor: 'pointer',
    marginTop: 8, letterSpacing: '0.2px',
    boxShadow: '0 4px 14px rgba(99,102,241,0.4)',
  },
  btnLoading: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 },
  spinner: {
    width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: '#fff', borderRadius: '50%',
    animation: 'spin 0.7s linear infinite', display: 'inline-block',
  },
  hint: { marginTop: 24, textAlign: 'center' },
  hintText: {
    fontSize: 12, color: '#94a3b8',
    background: '#f1f5f9', padding: '8px 14px', borderRadius: 8,
    display: 'inline-block',
  },
};
