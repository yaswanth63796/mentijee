import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  GraduationCap, Bell, Menu, X, LogOut, LayoutDashboard
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin, logout } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const studentName = user?.name || (user?.email ? user.email.split('@')[0] : 'Student');
  const studentInitial = studentName ? studentName.charAt(0).toUpperCase() : 'S';

  const handleLogout = async () => {
    setProfileDropdownOpen(false);
    await logout();
    navigate('/login');
  };

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Practice', path: '/subjects' },
    { label: 'Contests', path: '/contests' },
    { label: 'About', path: '/#about', isAnchor: true },
  ];

  // If logged in as student, add Dashboard link
  if (user && !isAdmin) {
    navLinks.splice(1, 0, { label: 'Dashboard', path: '/dashboard' });
  }

  const handleAnchorClick = (path) => {
    setMobileMenuOpen(false);
    if (path.startsWith('/#')) {
      const id = path.substring(2);
      if (location.pathname === '/') {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      } else {
        navigate('/');
        setTimeout(() => {
          const el = document.getElementById(id);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      }
    }
  };

  return (
    <header className="mj-navbar">
      <div className="mj-navbar-inner">
        {/* Brand Logo with Graduation Cap */}
        <div className="mj-brand" onClick={() => navigate('/')}>
          <div className="mj-brand-icon">
            <GraduationCap size={22} />
          </div>
          <span className="mj-brand-title">
            Menti<span>JEE</span>
          </span>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="mj-nav-menu">
          {navLinks.map((item) => {
            if (item.isAnchor) {
              return (
                <button
                  key={item.label}
                  onClick={() => handleAnchorClick(item.path)}
                  className="mj-nav-link"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', font: 'inherit' }}
                >
                  {item.label}
                </button>
              );
            }
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `mj-nav-link ${isActive ? 'active' : ''}`
                }
              >
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="mj-nav-actions">
          {user ? (
            <>
              {/* Notification Bell */}
              <button
                className="mj-icon-btn"
                title="Notifications"
                onClick={() => {}}
                aria-label="Notifications"
              >
                <Bell size={18} />
                <span className="mj-badge-dot"></span>
              </button>

              {/* Profile Avatar & Dropdown */}
              <div style={{ position: 'relative' }}>
                <div
                  className="mj-avatar"
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  title={studentName}
                >
                  {studentInitial}
                </div>

                {profileDropdownOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: '120%',
                      background: '#ffffff',
                      borderRadius: '12px',
                      padding: '0.85rem',
                      width: '240px',
                      boxShadow: '0 10px 30px rgba(8, 36, 92, 0.15)',
                      border: '1px solid #E2E8F0',
                      zIndex: 200,
                    }}
                  >
                    <div style={{ padding: '0.4rem 0.5rem 0.75rem', borderBottom: '1px solid #E2E8F0' }}>
                      <div style={{ fontWeight: 800, color: '#10264F', fontSize: '0.95rem' }}>
                        {studentName}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#64748B', wordBreak: 'break-all' }}>
                        {user.email}
                      </div>
                      <div style={{ marginTop: '0.35rem' }}>
                        <span style={{
                          display: 'inline-block',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          padding: '0.15rem 0.5rem',
                          borderRadius: '9999px',
                          background: isAdmin ? '#F5F3FF' : '#EFF6FF',
                          color: isAdmin ? '#7C3AED' : '#2563EB',
                        }}>
                          {user.role || 'STUDENT'}
                        </span>
                      </div>
                    </div>

                    <div style={{ padding: '0.5rem 0' }}>
                      {isAdmin ? (
                        <button
                          onClick={() => { setProfileDropdownOpen(false); navigate('/admin/contests'); }}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.6rem',
                            padding: '0.5rem 0.6rem',
                            background: 'transparent',
                            border: 'none',
                            fontSize: '0.88rem',
                            fontWeight: 600,
                            color: '#10264F',
                            borderRadius: '6px',
                            cursor: 'pointer',
                          }}
                        >
                          <LayoutDashboard size={16} /> Admin Portal
                        </button>
                      ) : (
                        <button
                          onClick={() => { setProfileDropdownOpen(false); navigate('/dashboard'); }}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.6rem',
                            padding: '0.5rem 0.6rem',
                            background: 'transparent',
                            border: 'none',
                            fontSize: '0.88rem',
                            fontWeight: 600,
                            color: '#10264F',
                            borderRadius: '6px',
                            cursor: 'pointer',
                          }}
                        >
                          <LayoutDashboard size={16} /> Student Dashboard
                        </button>
                      )}

                      <button
                        onClick={handleLogout}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.6rem',
                          padding: '0.5rem 0.6rem',
                          background: 'transparent',
                          border: 'none',
                          fontSize: '0.88rem',
                          fontWeight: 600,
                          color: '#DC2626',
                          borderRadius: '6px',
                          cursor: 'pointer',
                        }}
                      >
                        <LogOut size={16} /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="mj-btn mj-btn-link">
                Login
              </Link>
              <Link to="/register" className="mj-btn mj-btn-royal">
                Get Started
              </Link>
            </>
          )}

          {/* Mobile Menu Hamburger */}
          <button
            className="mj-icon-btn"
            style={{ display: 'none' }}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Navigation"
            id="mj-mobile-menu-toggle"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div style={{
          background: '#ffffff',
          borderTop: '1px solid #E2E8F0',
          padding: '1rem 1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.8rem',
        }}>
          {navLinks.map((item) => (
            <div key={item.label}>
              {item.isAnchor ? (
                <button
                  onClick={() => handleAnchorClick(item.path)}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: '0.5rem 0',
                    font: 'inherit',
                    fontWeight: 600,
                    color: '#10264F',
                    fontSize: '1rem',
                    cursor: 'pointer',
                    textAlign: 'left',
                    width: '100%',
                  }}
                >
                  {item.label}
                </button>
              ) : (
                <Link
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    textDecoration: 'none',
                    fontWeight: 600,
                    color: '#10264F',
                    fontSize: '1rem',
                    display: 'block',
                    padding: '0.5rem 0',
                  }}
                >
                  {item.label}
                </Link>
              )}
            </div>
          ))}

          {!user && (
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
              <Link
                to="/login"
                className="mj-btn mj-btn-outline"
                style={{ flex: 1 }}
                onClick={() => setMobileMenuOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="mj-btn mj-btn-royal"
                style={{ flex: 1 }}
                onClick={() => setMobileMenuOpen(false)}
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
