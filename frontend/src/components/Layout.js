import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/', label: 'Dashboard', exact: true, icon: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
      <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
      <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
      <rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
    </svg>
  )},
  { to: '/employees', label: 'Employees', icon: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  )},
  { to: '/leave', label: 'Leave', icon: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  )},
  { to: '/attendance', label: 'Attendance', icon: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
      <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2"/>
    </svg>
  )},
  { to: '/payroll', label: 'Payroll', icon: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <line x1="12" y1="1" x2="12" y2="23" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  )},
  { to: '/onboarding', label: 'Onboarding', icon: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )},
  { to: '/performance', label: 'Performance', icon: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )},
  { to: '/recruitment', label: 'Recruitment', icon: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
      <line x1="21" y1="21" x2="16.65" y2="16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  )},
];

const pageTitles = {
  '/': 'Dashboard', '/employees': 'Employees', '/leave': 'Leave Requests',
  '/attendance': 'Attendance', '/payroll': 'Payroll', '/onboarding': 'Onboarding',
  '/performance': 'Performance', '/recruitment': 'Recruitment',
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const handleLogout = () => { logout(); navigate('/login'); };
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div style={s.container}>
      <aside style={s.sidebar}>
        {/* Logo */}
        <div style={s.logo}>
          <div style={s.logoIcon}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/>
              <circle cx="9" cy="7" r="4" stroke="#fff" strokeWidth="2.5"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <div style={s.logoText}>HR Portal</div>
            <div style={s.logoSub}>Workforce Management</div>
          </div>
        </div>

        {/* Nav */}
        <nav style={s.nav}>
          <div style={s.navSection}>MENU</div>
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              style={({ isActive }) => ({ ...s.navLink, ...(isActive ? s.activeLink : {}) })}
            >
              {({ isActive }) => (
                <>
                  {isActive && <div style={s.activeBar} />}
                  <span style={{ ...s.navIcon, color: isActive ? '#818cf8' : 'rgba(255,255,255,0.4)' }}>{item.icon}</span>
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div style={s.userSection}>
          <div style={s.userCard}>
            <div style={s.userAvatar}>{initials}</div>
            <div style={s.userInfo}>
              <div style={s.userName}>{user?.name}</div>
              <div style={s.userRole}>{user?.role}</div>
            </div>
          </div>
          <button onClick={handleLogout} style={s.logoutBtn}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              <polyline points="16 17 21 12 16 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <line x1="21" y1="12" x2="9" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            Sign Out
          </button>
        </div>
      </aside>

      <div style={s.mainWrap}>
        {/* Top bar */}
        <header style={s.topbar}>
          <div>
            <div style={s.pageTitle}>{pageTitles[location.pathname] || 'HR Portal'}</div>
            <div style={s.breadcrumb}>
              Home {location.pathname !== '/' && `/ ${pageTitles[location.pathname]}`}
            </div>
          </div>
          <div style={s.topbarRight}>
            <div style={s.topbarDate}>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</div>
            <div style={s.topbarAvatar}>{initials}</div>
          </div>
        </header>

        <main style={s.main}>
          <div className="fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

const s = {
  container: { display: 'flex', minHeight: '100vh', background: '#f8fafc' },
  sidebar: {
    width: 256, background: '#0f172a', display: 'flex', flexDirection: 'column',
    position: 'fixed', top: 0, left: 0, height: '100vh', zIndex: 100,
    borderRight: '1px solid rgba(255,255,255,0.05)',
  },
  logo: { display: 'flex', alignItems: 'center', gap: 12, padding: '24px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)' },
  logoIcon: {
    width: 40, height: 40, borderRadius: 10,
    background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  logoText: { fontSize: 15, fontWeight: 700, color: '#fff', letterSpacing: '-0.2px' },
  logoSub: { fontSize: 11, color: 'rgba(255,255,255,0.35)', marginTop: 1 },
  nav: { flex: 1, padding: '16px 12px', overflowY: 'auto' },
  navSection: { fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.25)', letterSpacing: '1.2px', padding: '0 8px', marginBottom: 8, marginTop: 4 },
  navLink: {
    display: 'flex', alignItems: 'center', gap: 12,
    padding: '10px 12px', borderRadius: 8, marginBottom: 2,
    color: 'rgba(255,255,255,0.55)', textDecoration: 'none',
    fontSize: 13.5, fontWeight: 500, position: 'relative',
    transition: 'all 0.15s ease',
  },
  activeLink: { background: 'rgba(99,102,241,0.15)', color: '#fff' },
  activeBar: {
    position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)',
    width: 3, height: 20, background: '#6366f1', borderRadius: '0 3px 3px 0',
  },
  navIcon: { display: 'flex', flexShrink: 0 },
  userSection: { padding: '16px 12px', borderTop: '1px solid rgba(255,255,255,0.06)' },
  userCard: { display: 'flex', alignItems: 'center', gap: 10, padding: '10px 8px', marginBottom: 8 },
  userAvatar: {
    width: 36, height: 36, borderRadius: 9, flexShrink: 0,
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 13, fontWeight: 700, color: '#fff',
  },
  userInfo: { overflow: 'hidden' },
  userName: { fontSize: 13, fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  userRole: { fontSize: 11, color: 'rgba(255,255,255,0.35)', marginTop: 1 },
  logoutBtn: {
    width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    padding: '9px 14px', background: 'rgba(239,68,68,0.1)', color: '#f87171',
    border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8,
    fontSize: 13, fontWeight: 500, cursor: 'pointer',
  },
  mainWrap: { flex: 1, marginLeft: 256, display: 'flex', flexDirection: 'column', minHeight: '100vh' },
  topbar: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '0 32px', height: 68, background: '#fff',
    borderBottom: '1px solid #e2e8f0', position: 'sticky', top: 0, zIndex: 50,
  },
  pageTitle: { fontSize: 18, fontWeight: 700, color: '#0f172a', letterSpacing: '-0.3px' },
  breadcrumb: { fontSize: 12, color: '#94a3b8', marginTop: 2 },
  topbarRight: { display: 'flex', alignItems: 'center', gap: 16 },
  topbarDate: { fontSize: 13, color: '#64748b', fontWeight: 500 },
  topbarAvatar: {
    width: 36, height: 36, borderRadius: 9,
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 13, fontWeight: 700, color: '#fff',
  },
  main: { flex: 1, padding: '28px 32px', overflowY: 'auto' },
};
