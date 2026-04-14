import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/PageHeader';
import { tableStyles as ts } from '../components/styles';

const statusColors = { Present: ['#dcfce7','#16a34a'], Absent: ['#fee2e2','#dc2626'], Late: ['#fef9c3','#ca8a04'], 'Half-day': ['#e0f2fe','#0284c7'] };
const cols = '2fr 1.5fr 1fr 1fr 1fr';

export default function Attendance() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [todayRecord, setTodayRecord] = useState(null);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    api.get('/attendance').then(r => {
      setRecords(r.data);
      const today = new Date().toDateString();
      const rec = r.data.find(a => a.employee?._id === user?.id && new Date(a.date).toDateString() === today);
      setTodayRecord(rec || null);
    });
  }, [user]);

  const checkIn = async () => {
    const res = await api.post('/attendance/checkin');
    setTodayRecord(res.data);
    setRecords([res.data, ...records]);
  };

  const checkOut = async () => {
    const res = await api.put('/attendance/checkout');
    setTodayRecord(res.data);
    setRecords(records.map(r => r._id === res.data._id ? res.data : r));
  };

  const fmt = dt => dt ? new Date(dt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—';
  const duration = (ci, co) => {
    if (!ci || !co) return '—';
    const diff = new Date(co) - new Date(ci);
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    return `${h}h ${m}m`;
  };

  return (
    <div>
      <PageHeader title="Attendance" subtitle="Track daily check-ins and check-outs" canAdd={false} />

      {/* Check-in card */}
      <div style={s.checkCard}>
        <div style={s.checkLeft}>
          <div style={s.clock}>{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</div>
          <div style={s.dateStr}>{time.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
          {todayRecord && (
            <div style={s.checkInfo}>
              <span style={s.checkInfoItem}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#10b981" strokeWidth="2"/><polyline points="12 6 12 12 16 14" stroke="#10b981" strokeWidth="2" strokeLinecap="round"/></svg>
                Checked in at {fmt(todayRecord.checkIn)}
              </span>
              {todayRecord.checkOut && (
                <span style={s.checkInfoItem}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#f59e0b" strokeWidth="2"/><polyline points="12 6 12 12 16 14" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round"/></svg>
                  Checked out at {fmt(todayRecord.checkOut)} · {duration(todayRecord.checkIn, todayRecord.checkOut)}
                </span>
              )}
            </div>
          )}
          {!todayRecord && <div style={s.notChecked}>You haven't checked in today.</div>}
        </div>
        <div style={s.checkRight}>
          {!todayRecord && (
            <button style={s.checkInBtn} onClick={checkIn}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><polyline points="10 17 15 12 10 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><line x1="15" y1="12" x2="3" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              Check In
            </button>
          )}
          {todayRecord && !todayRecord.checkOut && (
            <button style={s.checkOutBtn} onClick={checkOut}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><polyline points="16 17 21 12 16 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><line x1="21" y1="12" x2="9" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              Check Out
            </button>
          )}
          {todayRecord?.checkOut && (
            <div style={s.doneTag}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              Done for today
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div style={ts.wrap}>
        <div style={{ ...ts.thead, gridTemplateColumns: cols }}>
          <span>Employee</span><span>Date</span><span>Check In</span><span>Check Out</span><span>Status</span>
        </div>
        {records.length === 0 && <div style={ts.empty}>No attendance records found.</div>}
        {records.map(r => (
          <div key={r._id} style={{ ...ts.row, gridTemplateColumns: cols }}>
            <span style={ts.empCell}>
              <div style={ts.avatar}>{r.employee?.name?.[0]?.toUpperCase() || '?'}</div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{r.employee?.name || '—'}</div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>{r.employee?.department || ''}</div>
              </div>
            </span>
            <span style={{ fontSize: 13, color: '#374151' }}>{new Date(r.date).toLocaleDateString()}</span>
            <span style={{ fontSize: 13, fontWeight: 500 }}>{fmt(r.checkIn)}</span>
            <span style={{ fontSize: 13, fontWeight: 500 }}>{fmt(r.checkOut)}</span>
            <span><span style={{ ...ts.badge, background: statusColors[r.status]?.[0], color: statusColors[r.status]?.[1] }}>{r.status}</span></span>
          </div>
        ))}
      </div>
    </div>
  );
}

const s = {
  checkCard: {
    background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
    borderRadius: 16, padding: '28px 32px', marginBottom: 24,
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
  },
  checkLeft: {},
  clock: { fontSize: 44, fontWeight: 800, color: '#fff', letterSpacing: '-2px', lineHeight: 1, marginBottom: 6 },
  dateStr: { fontSize: 13, color: 'rgba(255,255,255,0.45)', marginBottom: 16 },
  checkInfo: { display: 'flex', flexDirection: 'column', gap: 6 },
  checkInfoItem: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'rgba(255,255,255,0.7)' },
  notChecked: { fontSize: 13, color: 'rgba(255,255,255,0.4)' },
  checkRight: {},
  checkInBtn: {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '14px 28px', background: '#10b981', color: '#fff',
    border: 'none', borderRadius: 12, fontSize: 15, fontWeight: 700, cursor: 'pointer',
    boxShadow: '0 4px 14px rgba(16,185,129,0.4)',
  },
  checkOutBtn: {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '14px 28px', background: '#f59e0b', color: '#fff',
    border: 'none', borderRadius: 12, fontSize: 15, fontWeight: 700, cursor: 'pointer',
    boxShadow: '0 4px 14px rgba(245,158,11,0.4)',
  },
  doneTag: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: '#86efac', fontWeight: 600 },
};
