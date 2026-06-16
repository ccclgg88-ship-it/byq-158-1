import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useToast } from './Toast.jsx';
import './Navbar.css';

const Navbar = ({ onLogout }) => {
  const navigate = useNavigate();
  const toast = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.success('已退出登录');
    onLogout && onLogout();
    navigate('/login');
  };

  const navItems = [
    { path: '/hall', label: '宠物大厅', icon: '🏠' },
    { path: '/my-pets', label: '我的宠物', icon: '🐾' },
    { path: '/interactions', label: '互动中心', icon: '💝' },
    { path: '/stats', label: '个人统计', icon: '📊' }
  ];

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <NavLink to="/" className="navbar-logo" onClick={() => setMobileMenuOpen(false)}>
          <span className="logo-icon">🐾</span>
          <span className="logo-text">电子宠物之家</span>
        </NavLink>

        <div className={`navbar-menu ${mobileMenuOpen ? 'open' : ''}`}>
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </NavLink>
          ))}

          <div className="nav-user">
            <span className="user-nickname">{user.nickname || '用户'}</span>
            <button className="logout-btn" onClick={handleLogout}>
              退出
            </button>
          </div>
        </div>

        <button
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? '✕' : '☰'}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
