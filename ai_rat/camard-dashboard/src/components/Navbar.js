import React from 'react';
import './Navbar.css';

function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar">
      <div className="navbar-left">
        <div className="navbar-logo">
          📹 CAMARD AI
        </div>
      </div>
      <div className="navbar-center">
        <h1 className="page-title">Dashboard</h1>
      </div>
      <div className="navbar-right">
        <div className="user-profile">
          <div className="user-avatar">
            {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
          </div>
          <div className="user-info">
            <p className="user-name">{user?.firstName} {user?.lastName}</p>
            <p className="user-role">{user?.role}</p>
          </div>
        </div>
        <button className="logout-btn" onClick={onLogout}>
          ← Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
