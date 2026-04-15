import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getInitials } from './utils';

const navItems = [
  { label: 'Dashboard', icon: '⊞', path: '/dashboard', section: 'Main' },
  { label: 'Students', icon: '👥', path: '/students', section: 'Main' },
  { label: 'Courses', icon: '📚', path: '/courses', section: 'Main' },
  { label: 'Attendance', icon: '📅', path: '/attendance', section: 'Academic' },
  { label: 'Grades', icon: '🏆', path: '/grades', section: 'Academic' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => { logout(); navigate('/'); };

  const sections = [...new Set(navItems.map(n => n.section))];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">🎓</div>
        <div className="brand-title">Edu<span>Track</span></div>
      </div>
      <nav className="sidebar-nav">
        {sections.map(sec => (
          <React.Fragment key={sec}>
            <span className="nav-section-label">{sec}</span>
            {navItems.filter(n => n.section === sec).map(item => (
              <button
                key={item.path}
                className={`nav-item ${pathname === item.path ? 'active' : ''}`}
                onClick={() => navigate(item.path)}
              >
                <span className="nav-icon">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </React.Fragment>
        ))}
      </nav>
      <div className="sidebar-user">
        <div className="user-avatar">{getInitials(user?.fullName || 'Admin')}</div>
        <div className="user-info">
          <div className="user-name">{user?.fullName || 'Admin'}</div>
          <div className="user-role">{user?.role || 'Administrator'}</div>
        </div>
        <button className="btn-logout" onClick={handleLogout} title="Logout">⇥</button>
      </div>
    </aside>
  );
}
