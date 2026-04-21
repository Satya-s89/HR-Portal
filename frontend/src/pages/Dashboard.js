import { useEffect, useState, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import {
  UsersIcon, CalendarDaysIcon, BriefcaseIcon, BanknotesIcon,
  ClockIcon, StarIcon, ArrowTrendingUpIcon, CheckCircleIcon,
} from '@heroicons/react/24/outline';

const statusStyle = {
  Pending: { bg: '#fef9c3', color: '#ca8a04' },
  Approved: { bg: '#dcfce7', color: '#16a34a' },
  Rejected: { bg: '#fee2e2', color: '#dc2626' },
};

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    api.get('/dashboard/stats').then(r => { setStats(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const greeting = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening';

  const cards = stats ? [
    { label: 'Total Employees', value: stats.totalEmployees ?? 0, icon: UsersIcon, color: '#111827', bg: '#f3f4f6' },
    { label: 'Pending Leave', value: stats.pendingLeaves ?? 0, icon: CalendarDaysIcon, color: '#f59e0b', bg: '#fef9c3' },
    { label: 'Present Today', value: stats.presentToday ?? 0, icon: CheckCircleIcon, color: '#10b981', bg: '#dcfce7' },
    { label: 'Open Positions', value: stats.openJobs ?? 0, icon: BriefcaseIcon, color: '#3b82f6', bg: '#dbeafe' },
    { label: 'Pending Payroll', value: stats.pendingPayroll ?? 0, icon: BanknotesIcon, color: '#ef4444', bg: '#fee2e2' },
    { label: 'Avg Rating', value: `${stats.avgRating ?? 0}/5`, icon: StarIcon, color: '#f59e0b', bg: '#fef9c3' },
  ] : [];

  const maxPresent = stats?.weekAttendance?.length ? Math.max(...stats.weekAttendance.map(d => d.present), 1) : 1;
  const maxLeave = stats?.leaveByType?.length ? Math.max(...stats.leaveByType.map(l => l.count), 1) : 1;

  if (loading) return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
      {[...Array(6)].map((_, i) => <div key={i} style={sk.card} />)}
    </div>
  );

  return (
    <div>
      {/* Banner */}
      <div style={s.banner}>
        <div style={s.bannerLeft}>
          <div style={s.bannerGreeting}>{greeting}, {user?.name?.split(' ')[0]}! 👋</div>
          <div style={s.bannerSub}>Here's your workforce overview for today.</div>
          <div style={s.bannerMeta}>
            <span style={s.metaChip}><ClockIcon style={{ width: 13, height: 13 }} />{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
            <span style={s.metaChip}><UsersIcon style={{ width: 13, height: 13 }} />{stats?.totalEmployees ?? 0} employees</span>
          </div>
        </div>
        <ArrowTrendingUpIcon style={{ width: 80, height: 80, color: 'rgba(255,255,255,0.15)' }} />
      </div>

      {/* Stat cards */}
      <div style={s.statsGrid}>
        {cards.map(c => {
          const Icon = c.icon;
          return (
            <div key={c.label} style={s.statCard}>
              <div style={{ ...s.statIcon, background: c.bg }}>
                <Icon style={{ width: 20, height: 20, color: c.color }} />
              </div>
              <div style={{ ...s.statVal, color: c.color }}>{c.value}</div>
              <div style={s.statLabel}>{c.label}</div>
            </div>
          );
        })}
      </div>

      <div style={s.row}>
        {/* Attendance chart */}
        <div style={s.card}>
          <div style={s.cardHead}><span style={s.cardTitle}>Weekly Attendance</span></div>
          <div style={s.chartWrap}>
            {stats?.weekAttendance.map((d, i) => (
              <div key={i} style={s.chartCol}>
                <div style={s.barGroup}>
                  <div title={`Present: ${d.present}`} style={{ ...s.bar, height: `${(d.present / maxPresent) * 100}%`, background: '#111827' }} />
                  <div title={`Absent: ${d.absent}`} style={{ ...s.bar, height: `${(d.absent / maxPresent) * 100}%`, background: '#fee2e2' }} />
                </div>
                <div style={s.chartLabel}>{d.day}</div>
              </div>
            ))}
          </div>
          <div style={s.legend}>
            <span style={s.legendItem}><span style={{ ...s.legendDot, background: '#111827' }} />Present</span>
            <span style={s.legendItem}><span style={{ ...s.legendDot, background: '#fca5a5' }} />Absent</span>
          </div>
        </div>

        {/* Leave breakdown */}
        <div style={s.card}>
          <div style={s.cardHead}><span style={s.cardTitle}>Leave by Type</span></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 8 }}>
            {stats?.leaveByType.map(l => (
              <div key={l.type}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5 }}>
                  <span style={{ fontWeight: 600, color: '#374151' }}>{l.type}</span>
                  <span style={{ color: '#9ca3af' }}>{l.count}</span>
                </div>
                <div style={{ height: 7, background: '#f3f4f6', borderRadius: 10, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${(l.count / maxLeave) * 100}%`, background: '#111827', borderRadius: 10, transition: 'width 0.6s ease' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Payroll summary */}
        <div style={s.card}>
          <div style={s.cardHead}><span style={s.cardTitle}>Payroll Summary</span></div>
          <div style={s.payrollStat}>
            <div style={s.payrollBig}>${stats?.totalPayrollPending?.toLocaleString()}</div>
            <div style={s.payrollSub}>Pending this month</div>
          </div>
          <div style={s.payrollRow}>
            <div style={s.payrollItem}>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#111827' }}>{stats?.pendingPayroll}</div>
              <div style={{ fontSize: 11, color: '#9ca3af' }}>Pending</div>
            </div>
            <div style={s.payrollDivider} />
            <div style={s.payrollItem}>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#10b981' }}>{(stats?.totalEmployees ?? 0) - (stats?.pendingPayroll ?? 0)}</div>
              <div style={{ fontSize: 11, color: '#9ca3af' }}>Paid</div>
            </div>
            <div style={s.payrollDivider} />
            <div style={s.payrollItem}>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#f59e0b' }}>{stats?.avgRating}</div>
              <div style={{ fontSize: 11, color: '#9ca3af' }}>Avg Rating</div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ ...s.row, gridTemplateColumns: '1fr 1fr' }}>
        <div style={{ ...s.card, flex: 1 }}>
          <div style={s.cardHead}><span style={s.cardTitle}>Recent Leave Requests</span></div>
          {stats?.recentLeaves?.length === 0 && <div style={s.empty}>No leave requests yet.</div>}
          {stats?.recentLeaves?.map(l => (
            <div key={l._id} style={s.listRow}>
              <div style={{ ...s.avatar, background: '#111827' }}>{l.employee?.name?.[0]?.toUpperCase() || '?'}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#1a1d2e' }}>{l.employee?.name}</div>
                <div style={{ fontSize: 11, color: '#9ca3af' }}>{l.type} · {new Date(l.startDate).toLocaleDateString()}</div>
              </div>
              <span style={{ ...s.badge, background: statusStyle[l.status]?.bg, color: statusStyle[l.status]?.color }}>{l.status}</span>
            </div>
          ))}
        </div>

        {/* Recent employees */}
        <div style={{ ...s.card, flex: 1 }}>
          <div style={s.cardHead}><span style={s.cardTitle}>Recent Team Members</span></div>
          {stats?.recentEmployees?.map(emp => (
            <div key={emp._id} style={s.listRow}>
              <div style={{ ...s.avatar, background: '#374151' }}>{emp.name?.[0]?.toUpperCase()}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#1a1d2e' }}>{emp.name}</div>
                <div style={{ fontSize: 11, color: '#9ca3af' }}>{emp.position || emp.department || emp.role}</div>
              </div>
              <span style={{ ...s.badge, background: emp.status === 'Active' ? '#dcfce7' : '#fee2e2', color: emp.status === 'Active' ? '#16a34a' : '#dc2626' }}>{emp.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const s = {
  banner: { background: 'linear-gradient(135deg,#111827 0%,#374151 100%)', borderRadius: 18, padding: '28px 32px', marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  bannerLeft: {},
  bannerGreeting: { fontSize: 22, fontWeight: 800, color: '#fff', marginBottom: 6 },
  bannerSub: { fontSize: 13, color: 'rgba(255,255,255,0.6)', marginBottom: 14 },
  bannerMeta: { display: 'flex', gap: 10 },
  metaChip: { display: 'flex', alignItems: 'center', gap: 5, background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.8)', padding: '5px 12px', borderRadius: 20, fontSize: 12, fontWeight: 500 },

  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 20 },
  statCard: { background: '#fff', borderRadius: 14, padding: '18px 16px', border: '1px solid #eaecf0', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' },
  statIcon: { width: 40, height: 40, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  statVal: { fontSize: 26, fontWeight: 800, letterSpacing: '-0.5px', lineHeight: 1, marginBottom: 4 },
  statLabel: { fontSize: 11, color: '#9ca3af', fontWeight: 500 },

  row: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 16 },
  card: { background: '#fff', borderRadius: 16, padding: '20px 22px', border: '1px solid #eaecf0', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' },
  cardHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  cardTitle: { fontSize: 14, fontWeight: 700, color: '#1a1d2e' },

  chartWrap: { display: 'flex', alignItems: 'flex-end', gap: 8, height: 100, padding: '0 4px' },
  chartCol: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%' },
  barGroup: { flex: 1, width: '100%', display: 'flex', gap: 3, alignItems: 'flex-end' },
  bar: { flex: 1, borderRadius: '4px 4px 0 0', minHeight: 4, transition: 'height 0.5s ease' },
  chartLabel: { fontSize: 10, color: '#9ca3af', fontWeight: 600 },
  legend: { display: 'flex', gap: 16, marginTop: 12 },
  legendItem: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#6b7280' },
  legendDot: { width: 10, height: 10, borderRadius: 3 },

  payrollStat: { textAlign: 'center', padding: '16px 0 12px' },
  payrollBig: { fontSize: 32, fontWeight: 800, color: '#111827', letterSpacing: '-1px' },
  payrollSub: { fontSize: 12, color: '#9ca3af', marginTop: 4 },
  payrollRow: { display: 'flex', alignItems: 'center', borderTop: '1px solid #f3f4f6', paddingTop: 14, marginTop: 4 },
  payrollItem: { flex: 1, textAlign: 'center' },
  payrollDivider: { width: 1, height: 32, background: '#f3f4f6' },

  listRow: { display: 'flex', alignItems: 'center', gap: 12, padding: '9px 0', borderBottom: '1px solid #f9f9fb' },
  avatar: { width: 34, height: 34, borderRadius: 9, color: '#fff', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  badge: { padding: '3px 9px', borderRadius: 20, fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap' },
  empty: { padding: '24px 0', textAlign: 'center', color: '#9ca3af', fontSize: 13 },
};

const sk = {
  card: { background: 'linear-gradient(90deg,#f3f4f6 25%,#e5e7eb 50%,#f3f4f6 75%)', backgroundSize: '200% 100%', borderRadius: 14, height: 100, animation: 'shimmer 1.5s infinite' },
};
