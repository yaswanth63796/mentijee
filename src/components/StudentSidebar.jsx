import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap, LayoutDashboard, BookOpen, Trophy,
  BarChart2, Award, User, LogOut, X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const StudentSidebar = ({ activeItem = 'dashboard' }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [showProfileModal, setShowProfileModal] = useState(false);

  const studentName = user?.name || (user?.email ? user.email.split('@')[0] : 'Student');
  const studentInitial = studentName ? studentName.charAt(0).toUpperCase() : 'S';

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { key: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} />, path: '/dashboard' },
    { key: 'practice', label: 'Practice', icon: <BookOpen size={18} />, path: '/subjects' },
    { key: 'contests', label: 'Contests', icon: <Trophy size={18} />, path: '/contests' },
    { key: 'performance', label: 'Performance', icon: <BarChart2 size={18} />, path: '/performance' },
    { key: 'leaderboard', label: 'Leaderboard', icon: <Award size={18} />, path: '/contests' },
    { key: 'profile', label: 'Profile', icon: <User size={18} />, action: () => setShowProfileModal(true) },
  ];

  return (
    <>
      <aside className="mj-sidebar">
        <div>
          {/* Logo */}
          <div className="mj-sidebar-brand" onClick={() => navigate('/dashboard')} style={{ cursor: 'pointer' }}>
            <div style={{
              width: '38px',
              height: '38px',
              background: 'rgba(255,255,255,0.12)',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              border: '1px solid rgba(255,255,255,0.2)'
            }}>
              <GraduationCap size={22} />
            </div>
            <span className="mj-sidebar-brand-title">MentiJEE</span>
          </div>

          {/* Navigation Links */}
          <ul className="mj-sidebar-nav">
            {navItems.map((item) => {
              const isActive = activeItem.toLowerCase() === item.key.toLowerCase();
              return (
                <li key={item.key}>
                  <div
                    className={`mj-sidebar-item ${isActive ? 'active' : ''}`}
                    onClick={() => {
                      if (item.action) {
                        item.action();
                      } else if (item.path) {
                        navigate(item.path);
                      }
                    }}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Sidebar Footer with Student Avatar and Logout */}
        <div className="mj-sidebar-footer">
          <div
            onClick={() => setShowProfileModal(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.65rem 0.85rem',
              borderRadius: '10px',
              background: 'rgba(255, 255, 255, 0.06)',
              marginBottom: '0.75rem',
              cursor: 'pointer',
              transition: 'background 0.15s ease'
            }}
          >
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'var(--mj-royal)',
              color: '#ffffff',
              fontSize: '0.88rem',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {studentInitial}
            </div>
            <div style={{ overflow: 'hidden', lineHeight: 1.2 }}>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {studentName}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#93C5FD' }}>
                {user?.targetCategory || 'JEE Aspirant'}
              </div>
            </div>
          </div>

          <div
            className="mj-sidebar-item"
            onClick={handleLogout}
            style={{ color: '#F87171', padding: '0.65rem 0.85rem' }}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </div>
        </div>
      </aside>

      {/* Student Profile Dialog */}
      {showProfileModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(8, 36, 92, 0.45)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 999,
          padding: '1.5rem'
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '16px',
            padding: '2rem',
            maxWidth: '460px',
            width: '100%',
            boxShadow: '0 20px 45px rgba(8, 36, 92, 0.25)',
            border: '1px solid #E2E8F0',
            position: 'relative'
          }}>
            <button
              onClick={() => setShowProfileModal(false)}
              style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: '#64748B'
              }}
            >
              <X size={20} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{
                width: '56px', height: '56px', borderRadius: '50%',
                background: 'var(--mj-navy)', color: '#ffffff',
                fontSize: '1.4rem', fontWeight: 800,
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                {studentInitial}
              </div>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--mj-text-primary)', margin: 0 }}>
                  {studentName}
                </h3>
                <p style={{ fontSize: '0.88rem', color: '#64748B', margin: 0 }}>
                  {user?.email || 'student@mentijee.com'}
                </p>
              </div>
            </div>

            <div style={{
              background: 'var(--mj-bg)',
              borderRadius: '12px',
              padding: '1rem 1.25rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.65rem',
              fontSize: '0.9rem',
              marginBottom: '1.5rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Target Examination:</span>
                <strong style={{ color: '#10264F' }}>{user?.targetCategory || 'JEE 2026 (Class 12)'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Role:</span>
                <strong style={{ color: '#2563EB' }}>{user?.role || 'STUDENT'}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button
                className="mj-btn mj-btn-royal"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => { setShowProfileModal(false); navigate('/subjects'); }}
              >
                Go to Practice
              </button>
              <button
                className="mj-btn mj-btn-outline"
                style={{ justifyContent: 'center' }}
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default StudentSidebar;
