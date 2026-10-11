import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Sidebar.css';

function Sidebar({ user, onLogout }) {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <span className="logo-icon">📹</span>
          <span className="logo-text">CAMARD</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <Link 
          to="/" 
          className={`nav-link ${isActive('/') ? 'active' : ''}`}
        >
          <span className="nav-icon">📊</span>
          <span className="nav-text">Dashboard</span>
        </Link>
        
        <Link 
          to="/cameras" 
          className={`nav-link ${isActive('/cameras') ? 'active' : ''}`}
        >
          <span className="nav-icon">📹</span>
          <span className="nav-text">Cameras</span>
        </Link>
        
        <Link 
          to="/incidents" 
          className={`nav-link ${isActive('/incidents') ? 'active' : ''}`}
        >
          <span className="nav-icon">🚨</span>
          <span className="nav-text">Incidents</span>
        </Link>
        
        <Link 
          to="/notifications" 
          className={`nav-link ${isActive('/notifications') ? 'active' : ''}`}
        >
          <span className="nav-icon">🔔</span>
          <span className="nav-text">Notifications</span>
        </Link>
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="user-avatar-small">
            {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
          </div>
          <div className="user-details">
            <p>{user?.firstName}</p>
            <span>{user?.role}</span>
          </div>
        </div>
        <button className="sidebar-logout" onClick={onLogout}>
          ⊗
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
