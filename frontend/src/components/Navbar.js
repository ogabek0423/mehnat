import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';


export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/statistics', label: 'Statistika', icon: '📈' },

    ...(user?.is_admin
      ? [{ path: '/admin-panel', label: "Ma'lumotni yangilash", icon: '⚙️' }]
      : []),

    ...(user?.is_admin
      ? [{ path: 'http://localhost:8000/admin', label: 'Admin panel', icon: '🛠', external: true }]
      : []),
  ];
  return (
      <nav style={styles.nav}>
        <div style={styles.inner}>
          {/* Logo */}
          <Link to="/dashboard" style={styles.logo}>
            <div style={styles.logoIcon}>📉</div>
            <div>
              <div style={styles.logoTitle}>Mehnat Bozori</div>
              <div style={styles.logoSub}>Statistika tizimi</div>
            </div>
          </Link>

          {/* Desktop links */}
          <div style={styles.links}>
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              style={{
                ...styles.link,
                ...(isActive(link.path) ? styles.linkActive : {}),
              }}
            >
              <span>{link.icon}</span>
              <span>{link.label}</span>
            </Link>
          ))}
        </div>

        {/* User menu */}
        <div style={styles.userMenu}>
          <div style={styles.userInfo}>
            <div style={styles.avatar}>
              {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div style={styles.userDetails}>
              <Link to="/profile" style={{ ...styles.userDetails, textDecoration: 'none' }}>
                <div style={styles.userName}>{user?.full_name}</div>
                <div style={styles.userRole}>
                  {user?.is_admin ? '👑 Admin' : '👁 Kuzatuvchi'}
                </div>
              </Link>
            </div>

          </div>
          <button onClick={handleLogout} style={styles.logoutBtn}>
            Chiqish
          </button>
        </div>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    background: '#0d1b2a',
    borderBottom: '2px solid #c8401a',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
  },
  inner: {
    maxWidth: 1300,
    margin: '0 auto',
    padding: '0 24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 60,
    gap: 24,
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    textDecoration: 'none',
    flexShrink: 0,
  },
  logoIcon: {
    width: 36, height: 36,
    background: '#c8401a',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 18, borderRadius: 4,
  },
  logoTitle: {
    color: '#f5f0e8', fontWeight: 700, fontSize: 14,
    fontFamily: "'Georgia', serif",
  },
  logoSub: { color: '#888', fontSize: 10, letterSpacing: '0.1em' },
  links: { display: 'flex', gap: 4, flex: 1, justifyContent: 'center' },
  link: {
    display: 'flex', alignItems: 'center', gap: 6,
    padding: '6px 14px', borderRadius: 4,
    textDecoration: 'none', color: '#aaa',
    fontSize: 13, fontWeight: 500,
    transition: 'all 0.15s',
  },
  linkActive: { background: '#1a3c5e', color: '#f5f0e8' },
  userMenu: { display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 },
  userInfo: { display: 'flex', alignItems: 'center', gap: 8 },
  avatar: {
    width: 34, height: 34, borderRadius: '50%',
    background: '#1a6bc8', color: 'white',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 700, fontSize: 14,
  },
  userDetails: {},
  userName: { color: '#f5f0e8', fontSize: 12, fontWeight: 600 },
  userRole: { color: '#888', fontSize: 10 },
  logoutBtn: {
    background: 'transparent', border: '1px solid #444',
    color: '#aaa', padding: '5px 12px', borderRadius: 4,
    cursor: 'pointer', fontSize: 12,
    transition: 'all 0.15s',
  },
};
