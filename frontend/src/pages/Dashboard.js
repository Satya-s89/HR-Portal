import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const StatCard = ({ label, value, color, bg, icon, trend }) => (
  <div style={{ ...s.card, background: bg }}>
    <div style={s.cardTop}>
      <div style={{ ...s.iconBox, background: color + '22', color }}>{icon}</div>
      {trend && <span style={{ ...s.trend, color: trend > 0 ? '#10b981' : '#ef4444' }}>
        {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
      </span>}
    </div>
    <div style={{ ...s.value, color }}>{value}</div>
    <div style={s.label}>{label}</div>
  </div>
);

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ employees: 0, leaveRequests: 0, openJobs: 0, payrollPending: 0 });
  const [recentLeave, setRecentLeave] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/employees'),
      api.get('/leave'),
      api.get('/recruitment'),
      api.get('/payroll'),
    ]).then(([emp, leave, rec, pay]) => {
      setStats({
        employees: emp.data.length,
        leaveRequests: leave.data.filter(l => l.status === 'Pending').length,
        openJobs: rec.data.filter(r => r.status === 'Open').length,
        payrollPending: pay.data.filter(p => p.status === 'Pending').length,
      });
      setRecentLeave(leave.data.slice(0, 5));
    }).catch(() => {});
  }, []);

  const cards = [
    { label: 'Total Employees', value: stats.employees, color: '#6366f1', bg: '#fff', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg> },
    { label: 'Pending Leave', value: stats.leaveRequests, color: '#f59e0b', bg: '#fff', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/><line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2"/></svg> },
    { label: 'Open Positions', value: stats.openJobs, color: '#10b981', bg: '#fff', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/><line x1="21" y1="21" x2="16.65" y2="16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg> },
    { label: 'Pending Payroll', value: stats.payrollPending, color: '#ef4444', bg: '#fff', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><line x1="12" y1="1" x2="12" y2="23" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg> },
  ];

  const statusColors = { Pending: ['#fef9c3','#ca8a04'], Approved: ['#dcfce7','#16a34a'], Rejected: ['#fee2e2','#dc2626'] };

  return (
    <div>
      {/* Welcome */}
      <div style={s.welcome}>
        <div style={s.welcomeLeft}>
          <div style={s.welcomeText}>Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]} 👋</div>
          <div style={s.welcomeSub}>Here's what's happening with your team today.</div>
        </div>
        <div style={s.welcomeDate}>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
      </div>

      {/* Stat cards */}
      <div style={s.grid}>
        {cards.map(c => <StatCard key={c.label} {...c} />)}
      </div>

      {/* Recent leave */}
      <div style={s.section}>
        <div style={s.sectionHeader}>
          <div style={s.sectionTitle}>Recent Leave Requests</div>
        </div>
        <div style={s.table}>
          <div style={s.thead}>
            <span>Employee</span><span>Type</span><span>Duration</span><span>Status</span>
          </div>
          {recentLeave.length === 0 && <div style={s.empty}>No leave requests yet.</div>}
          {recentLeave.map(l => (
            <div key={l._id} style={s.row}>
              <span style={s.empCell}>
                <div style={s.miniAvatar}>{l.employee?.name?.[0]?.toUpperCase() || '?'}</div>
                {l.employee?.name || 'Unknown'}
              </span>
              <span>{l.type}</span>
              <span style={{ color: '#64748b', fontSize: 13 }}>
                {new Date(l.startDate).toLocaleDateString()} – {new Date(l.endDate).toLocaleDateString()}
              </span>
              <span>
                <span style={{ ...s.badge, background: statusColors[l.status]?.[0], color: statusColors[l.status]?.[1] }}>{l.status}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const s = {
  welcome: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, background: 'linear-gradient(135deg, #0f172a, #1e1b4b)', borderRadius: 16, padding: '24px 28px' },
  welcomeLeft: {},
  welcomeText: { fontSize: 22, fontWeight: 700, color: '#fff', letterSpacing: '-0.3px' },
  welcomeSub: { fontSize: 13, color: 'rgba(255,255,255,0.5)', marginTop: 4 },
  welcomeDate: { fontSize: 13, color: 'rgba(255,255,255,0.4)', fontWeight: 500 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, marginBottom: 28 },
  card: { borderRadius: 14, padding: '22px 24px', boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)', border: '1px solid #f1f5f9' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  iconBox: { width: 44, height: 44, borderRadius: 11, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  trend: { fontSize: 12, fontWeight: 600 },
  value: { fontSize: 36, fontWeight: 800, letterSpacing: '-1px', lineHeight: 1 },
  label: { fontSize: 13, color: '#64748b', marginTop: 6, fontWeight: 500 },
  section: { background: '#fff', borderRadius: 14, border: '1px solid #f1f5f9', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' },
  sectionHeader: { padding: '18px 24px', borderBottom: '1px solid #f1f5f9' },
  sectionTitle: { fontSize: 15, fontWeight: 700, color: '#0f172a' },
  table: {},
  thead: { display: 'grid', gridTemplateColumns: '2fr 1fr 2fr 1fr', padding: '10px 24px', background: '#f8fafc', fontSize: 12, fontWeight: 600, color: '#94a3b8', letterSpacing: '0.5px', textTransform: 'uppercase' },
  row: { display: 'grid', gridTemplateColumns: '2fr 1fr 2fr 1fr', padding: '14px 24px', borderBottom: '1px solid #f8fafc', fontSize: 14, alignItems: 'center' },
  empCell: { display: 'flex', alignItems: 'center', gap: 10, fontWeight: 500 },
  miniAvatar: { width: 30, height: 30, borderRadius: 8, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  badge: { padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, letterSpacing: '0.3px' },
  empty: { padding: '32px 24px', textAlign: 'center', color: '#94a3b8', fontSize: 14 },
};
