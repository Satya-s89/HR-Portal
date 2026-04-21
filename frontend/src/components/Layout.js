import { useState, useEffect, useRef, useCallback } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import {
  Squares2X2Icon, UsersIcon, ClipboardDocumentListIcon,
  CalendarDaysIcon, BanknotesIcon, ArrowRightOnRectangleIcon,
  StarIcon, MagnifyingGlassIcon, Bars3Icon, BellIcon,
  ChevronDownIcon, ArrowLeftOnRectangleIcon, UserCircleIcon,
} from '@heroicons/react/24/outline';

const navItems = [
  { to: '/', label: 'Dashboard', exact: true, icon: Squares2X2Icon },
  { to: '/employees', label: 'Employees', icon: UsersIcon },
  { to: '/leave', label: 'Leave', icon: ClipboardDocumentListIcon },
  { to: '/attendance', label: 'Attendance', icon: CalendarDaysIcon },
  { to: '/payroll', label: 'Payroll', icon: BanknotesIcon },
  { to: '/onboarding', label: 'Onboarding', icon: ArrowRightOnRectangleIcon },
  { to: '/performance', label: 'Performance', icon: StarIcon },
  { to: '/recruitment', label: 'Recruitment', icon: MagnifyingGlassIcon },
];

const pageTitles = {
  '/': 'Dashboard', '/employees': 'Employees', '/leave': 'Leave Requests',
  '/attendance': 'Attendance', '/payroll': 'Payroll', '/onboarding': 'Onboarding',
  '/performance': 'Performance', '/recruitment': 'Recruitment', '/profile': 'My Profile',
};

const typeColors = { leave: '#f59e0b', payroll: '#10b981', attendance: '#3b82f6', performance: '#8b5cf6', recruitment: '#ec4899', general: '#6b7280' };

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [search, setSearch] = useState('');
  const notifRef = useRef();
  const profileRef = useRef();
  const searchRef = useRef();

  const sidebarW = collapsed ? 72 : 240;
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const unread = notifications.filter(n => !n.read).length;

  const loadNotifications = useCallback(() => {
    api.get('/notifications').then(r => setNotifications(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
  }, [loadNotifications]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = e => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Keyboard shortcut: / to focus search
  useEffect(() => {
    const handler = e => {
      if (e.key === '/' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  const markRead = async id => {
    await api.put(`/notifications/${id}/read`);
    setNotifications(n => n.map(x => x._id === id ? { ...x, read: true } : x));
  };

  const markAllRead = async () => {
    await api.put('/notifications/read-all');
    loadNotifications();
  };

  const searchPages = navItems.filter(n => n.label.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={s.root}>
      {/* Sidebar */}
      <aside style={{ ...s.sidebar, width: sidebarW }}>
        <div style={{ ...s.logoRow, justifyContent: collapsed ? 'center' : 'space-between' }}>
          {!collapsed && (
            <div style={s.logoInner}>
              <div style={s.logoMark}><UsersIcon style={{ width: 18, height: 18, color: '#fff' }} /></div>
              <span style={s.logoText}>HRPortal</span>
            </div>
          )}
          <button onClick={() => setCollapsed(c => !c)} style={s.collapseBtn}>
            <Bars3Icon style={{ width: 18, height: 18, color: '#111827' }} />
          </button>
        </div>

        <nav style={s.nav}>
          {!collapsed && <p style={s.navLabel}>MAIN MENU</p>}
          {navItems.map(({ to, label, exact, icon: Icon }) => (
            <NavLink key={to} to={to} end={exact} title={collapsed ? label : undefined}
              style={({ isActive }) => ({
                ...s.navItem,
                ...(isActive ? s.navActive : {}),
                justifyContent: collapsed ? 'center' : 'flex-start',
                padding: collapsed ? '11px' : '11px 14px',
              })}>
              {({ isActive }) => (
                <>
                  <div style={{ ...s.navIconWrap, background: isActive ? '#111827' : 'transparent' }}>
                    <Icon style={{ width: 17, height: 17, color: isActive ? '#fff' : '#9ca3af' }} />
                  </div>
                  {!collapsed && <span style={{ ...s.navItemText, color: isActive ? '#111827' : '#6b7280', fontWeight: isActive ? 600 : 500 }}>{label}</span>}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {!collapsed && (
          <div style={s.userBox}>
            <div style={s.userAvatar}>{initials}</div>
            <div style={s.userInfo}>
              <div style={s.userName}>{user?.name}</div>
              <div style={s.userRole}>{user?.role}</div>
            </div>
            <button onClick={() => { logout(); navigate('/login'); }} style={s.logoutIcon} title="Sign Out">
              <ArrowLeftOnRectangleIcon style={{ width: 16, height: 16, color: '#E05252' }} />
            </button>
          </div>
        )}
        {collapsed && (
          <button onClick={() => { logout(); navigate('/login'); }} style={{ ...s.logoutIcon, margin: '12px auto', display: 'flex' }} title="Sign Out">
            <ArrowLeftOnRectangleIcon style={{ width: 18, height: 18, color: '#E05252' }} />
          </button>
        )}
      </aside>

      {/* Main */}
      <div style={{ ...s.main, marginLeft: sidebarW, transition: 'margin-left 0.25s ease' }}>
        {/* Topbar */}
        <header style={s.topbar}>
          <div>
            <h1 style={s.pageTitle}>{pageTitles[location.pathname] || 'HR Portal'}</h1>
            <p style={s.pageSub}>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
          </div>
          <div style={s.topRight}>
            {/* Search */}
            <div style={s.searchBox}>
              <MagnifyingGlassIcon style={{ width: 15, height: 15, color: '#9ca3af', flexShrink: 0 }} />
              <input
                ref={searchRef}
                style={s.searchInput}
                placeholder="Search... (/)"
                value={search}
                onChange={e => setSearch(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && searchPages.length > 0) {
                    navigate(searchPages[0].to);
                    setSearch('');
                  }
                  if (e.key === 'Escape') { setSearch(''); searchRef.current?.blur(); }
                }}
              />
              {search && (
                <div style={s.searchDropdown}>
                  {searchPages.length === 0 && <div style={s.searchEmpty}>No pages found</div>}
                  {searchPages.map(p => (
                    <div key={p.to} style={s.searchItem} onClick={() => { navigate(p.to); setSearch(''); }}>
                      <p.icon style={{ width: 15, height: 15, color: '#6b7280' }} />
                      {p.label}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Notifications */}
            <div ref={notifRef} style={{ position: 'relative' }}>
              <button style={s.iconBtn} onClick={() => { setShowNotif(v => !v); setShowProfile(false); }}>
                <BellIcon style={{ width: 18, height: 18, color: '#6b7280' }} />
                {unread > 0 && <span style={s.badge}>{unread}</span>}
              </button>
              {showNotif && (
                <div style={s.dropdown}>
                  <div style={s.dropHead}>
                    <span style={s.dropTitle}>Notifications</span>
                    {unread > 0 && <button style={s.markAllBtn} onClick={markAllRead}>Mark all read</button>}
                  </div>
                  <div style={s.notifList}>
                    {notifications.length === 0 && <div style={s.notifEmpty}>No notifications</div>}
                    {notifications.map(n => (
                      <div key={n._id} style={{ ...s.notifItem, background: n.read ? '#fff' : '#f9fafb' }} onClick={() => markRead(n._id)}>
                        <div style={{ ...s.notifDot, background: typeColors[n.type] || '#6b7280' }} />
                        <div style={{ flex: 1 }}>
                          <div style={s.notifTitle}>{n.title}</div>
                          <div style={s.notifMsg}>{n.message}</div>
                          <div style={s.notifTime}>{new Date(n.createdAt).toLocaleDateString()}</div>
                        </div>
                        {!n.read && <div style={s.unreadDot} />}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile */}
            <div ref={profileRef} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }} onClick={() => { setShowProfile(v => !v); setShowNotif(false); }}>
              <div style={s.topAvatar}>{initials}</div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#1a1d2e' }}>{user?.name?.split(' ')[0]}</span>
                <span style={{ fontSize: 10, color: '#9ca3af' }}>{user?.role}</span>
              </div>
              <ChevronDownIcon style={{ width: 14, height: 14, color: '#9ca3af' }} />
              {showProfile && (
                <div style={{ ...s.dropdown, right: 0, width: 200 }}>
                  <div style={s.profileInfo}>
                    <div style={{ ...s.topAvatar, width: 42, height: 42, fontSize: 16, margin: '0 auto 8px' }}>{initials}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#1a1d2e', textAlign: 'center' }}>{user?.name}</div>
                    <div style={{ fontSize: 11, color: '#9ca3af', textAlign: 'center' }}>{user?.email}</div>
                  </div>
                  <div style={s.profileDivider} />
                  <button style={s.profileItem} onClick={() => { navigate('/profile'); setShowProfile(false); }}>
                    <UserCircleIcon style={{ width: 15, height: 15 }} /> My Profile
                  </button>
                  <button style={{ ...s.profileItem, color: '#ef4444' }} onClick={() => { logout(); navigate('/login'); }}>
                    <ArrowLeftOnRectangleIcon style={{ width: 15, height: 15 }} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div style={s.content}>
          <div className="fade-in"><Outlet /></div>
        </div>
      </div>
    </div>
  );
}

const s = {
  root: { display: 'flex', minHeight: '100vh', background: '#F5F6FA' },
  sidebar: { background: '#fff', display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, height: '100vh', zIndex: 100, borderRight: '1px solid #f0f0f5', transition: 'width 0.25s ease', overflow: 'hidden' },
  logoRow: { display: 'flex', alignItems: 'center', padding: '20px 16px', minHeight: 68, gap: 10 },
  logoInner: { display: 'flex', alignItems: 'center', gap: 10, flex: 1 },
  logoMark: { width: 34, height: 34, borderRadius: 10, background: '#111827', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  logoText: { fontSize: 16, fontWeight: 800, color: '#1a1d2e', letterSpacing: '-0.3px' },
  collapseBtn: { width: 32, height: 32, borderRadius: 8, border: '1px solid #eaecf0', background: '#fafafa', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 },
  nav: { flex: 1, padding: '8px 12px', overflowY: 'auto' },
  navLabel: { fontSize: 10, fontWeight: 700, color: '#c4c9d4', letterSpacing: '1px', padding: '8px 6px 6px', textTransform: 'uppercase' },
  navItem: { display: 'flex', alignItems: 'center', gap: 10, borderRadius: 10, marginBottom: 2, textDecoration: 'none', transition: 'all 0.15s' },
  navActive: { background: '#f3f4f6' },
  navIconWrap: { width: 32, height: 32, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'background 0.15s' },
  navItemText: { fontSize: 13, transition: 'color 0.15s' },
  userBox: { display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px', borderTop: '1px solid #f0f0f5' },
  userAvatar: { width: 34, height: 34, borderRadius: 10, background: '#111827', color: '#fff', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  userInfo: { flex: 1, overflow: 'hidden' },
  userName: { fontSize: 12, fontWeight: 700, color: '#1a1d2e', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  userRole: { fontSize: 10, color: '#9ca3af', marginTop: 1 },
  logoutIcon: { width: 30, height: 30, borderRadius: 8, border: '1px solid #fee2e2', background: '#fff5f5', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 },
  main: { flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' },
  topbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 28px', height: 72, background: '#fff', borderBottom: '1px solid #f0f0f5', position: 'sticky', top: 0, zIndex: 50 },
  pageTitle: { fontSize: 20, fontWeight: 800, color: '#1a1d2e', letterSpacing: '-0.3px' },
  pageSub: { fontSize: 12, color: '#9ca3af', marginTop: 2 },
  topRight: { display: 'flex', alignItems: 'center', gap: 12 },
  searchBox: { position: 'relative', display: 'flex', alignItems: 'center', gap: 8, background: '#F5F6FA', border: '1px solid #eaecf0', borderRadius: 10, padding: '8px 14px', width: 220 },
  searchInput: { border: 'none', background: 'transparent', fontSize: 13, color: '#1a1d2e', width: '100%', outline: 'none', fontFamily: 'Inter, sans-serif' },
  searchDropdown: { position: 'absolute', top: '110%', left: 0, right: 0, background: '#fff', border: '1px solid #eaecf0', borderRadius: 10, boxShadow: '0 8px 24px rgba(0,0,0,0.1)', zIndex: 200, overflow: 'hidden' },
  searchItem: { display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', fontSize: 13, color: '#374151', cursor: 'pointer', transition: 'background 0.1s' },
  searchEmpty: { padding: '12px 14px', fontSize: 13, color: '#9ca3af' },
  iconBtn: { width: 38, height: 38, borderRadius: 10, border: '1px solid #eaecf0', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', position: 'relative' },
  badge: { position: 'absolute', top: -4, right: -4, width: 18, height: 18, borderRadius: '50%', background: '#ef4444', color: '#fff', fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #fff' },
  topAvatar: { width: 36, height: 36, borderRadius: 10, background: '#111827', color: '#fff', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  dropdown: { position: 'absolute', top: '110%', right: 0, background: '#fff', border: '1px solid #eaecf0', borderRadius: 14, boxShadow: '0 12px 40px rgba(0,0,0,0.12)', zIndex: 200, width: 320, overflow: 'hidden' },
  dropHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', borderBottom: '1px solid #f3f4f6' },
  dropTitle: { fontSize: 14, fontWeight: 700, color: '#1a1d2e' },
  markAllBtn: { fontSize: 12, color: '#111827', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, textDecoration: 'underline' },
  notifList: { maxHeight: 360, overflowY: 'auto' },
  notifEmpty: { padding: '24px', textAlign: 'center', color: '#9ca3af', fontSize: 13 },
  notifItem: { display: 'flex', alignItems: 'flex-start', gap: 10, padding: '12px 16px', borderBottom: '1px solid #f9f9fb', cursor: 'pointer', transition: 'background 0.1s' },
  notifDot: { width: 8, height: 8, borderRadius: '50%', marginTop: 5, flexShrink: 0 },
  notifTitle: { fontSize: 13, fontWeight: 600, color: '#1a1d2e', marginBottom: 2 },
  notifMsg: { fontSize: 12, color: '#6b7280', lineHeight: 1.4 },
  notifTime: { fontSize: 11, color: '#9ca3af', marginTop: 4 },
  unreadDot: { width: 8, height: 8, borderRadius: '50%', background: '#111827', flexShrink: 0, marginTop: 5 },
  profileInfo: { padding: '16px 16px 12px' },
  profileDivider: { height: 1, background: '#f3f4f6', margin: '0 0 4px' },
  profileItem: { display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '10px 16px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: '#374151', fontWeight: 500, textAlign: 'left' },
  content: { flex: 1, padding: '24px 28px' },
};
