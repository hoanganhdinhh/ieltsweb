import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './styles/UserNavbar.css';
import DefaultAvatar from '../assets/defaut_avt.png';
import DefaultAdminAvatar from '../assets/defaut_admin_avt.png';

import FloatingChat from '../components/FloatingChat';

const UserNavbar = () => {
  const { isAuthenticated, isAdmin, user, logout, subscriptionPlan } = useAuth();
  const canAccessGames = subscriptionPlan === 'premium';
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      setIsDropdownOpen(false);
      setIsMobileMenuOpen(false);
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };
  

  // Auto-close dropdown and mobile menu when a link is clicked
  const handleLinkClick = () => {
    setIsDropdownOpen(false);
    setIsMobileMenuOpen(false);
  };

  if (!isAuthenticated) return null;

  return (
    <nav className="user-navbar">
      <div className="user-nav-container">
        
        {/* LOGO & HAMBURGER BUTTON (MOBILE) */}
        <div className="nav-brand-wrapper">
          <NavLink to="/dashboard" className="user-nav-logo" onClick={handleLinkClick}>
            {/* <span className="logo-icon">📘</span> */}
            <span className="logo-text">IELTS <span className="text-highlight">Engine</span></span>
          </NavLink>
          
          <button 
            className={`mobile-menu-toggle ${isMobileMenuOpen ? 'is-active' : ''}`}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <span className="bar"></span>
            <span className="bar"></span>
            <span className="bar"></span>
          </button>
        </div>

        {/* NAVIGATION LINKS (DESKTOP & MOBILE) */}
        <div className={`nav-menu-wrapper ${isMobileMenuOpen ? 'mobile-active' : ''}`}>
          <ul className="user-nav-menu">
            <li>
              <NavLink 
                to="/writing" 
                className={({ isActive }) => isActive ? 'user-nav-link active' : 'user-nav-link'}
                onClick={handleLinkClick}
              >
                IELTS Writing
              </NavLink>
            </li>
            {/* <li>
              <NavLink 
                to="/writing-topics" 
                className={({ isActive }) => isActive ? 'user-nav-link active' : 'user-nav-link'}
                onClick={handleLinkClick}
              >
                Writing Topics
              </NavLink>
            </li> */}
            <li>
              <NavLink 
                to="/speaking" 
                className={({ isActive }) => isActive ? 'user-nav-link active' : 'user-nav-link'}
                onClick={handleLinkClick}
              >
                IELTS Speaking
              </NavLink>
            </li>
            <li>
              <NavLink 
                to="/reading" 
                className={({ isActive }) => isActive ? 'user-nav-link active' : 'user-nav-link'}
                onClick={handleLinkClick}
              >
                IELTS Reading
              </NavLink>
            </li>
            <li>
              <NavLink 
                to="/listening" 
                className={({ isActive }) => isActive ? 'user-nav-link active' : 'user-nav-link'}
                onClick={handleLinkClick}
              >
                IELTS Listening
              </NavLink>
            </li>
            {canAccessGames && <li>
              <NavLink 
                to="/games" 
                className={({ isActive }) => isActive ? 'user-nav-link active' : 'user-nav-link'}
                onClick={handleLinkClick}
                title="Premium games"
              >
                Games
              </NavLink>
            </li>}
          </ul>
        </div>

        {/* USER AVATAR & DROPDOWN */}
        <div className="nav-right">
          <div className="avatar-dropdown-container" ref={dropdownRef}>
            <button 
              className={`avatar-trigger ${isDropdownOpen ? 'active' : ''}`}
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <img 
                src={user?.avatarURL || (isAdmin ? DefaultAdminAvatar : DefaultAvatar)} 
                alt="Avatar" 
                className="nav-user-avatar" 
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = isAdmin ? DefaultAdminAvatar : DefaultAvatar;
                }}
              />
              <span className="nav-user-profile">
                <span className="nav-user-name-desktop">{user?.displayName || user?.email || 'Student'}</span>
                <span className={`nav-plan-badge ${subscriptionPlan === 'premium' ? 'nav-premium-badge' : 'nav-free-badge'}`}>
                  {subscriptionPlan === 'premium' ? 'PREMIUM' : 'FREE'}
                </span>
              </span>
              <span className={`chevron-icon ${isDropdownOpen ? 'rotate' : ''}`}>▾</span>
            </button>

            {isDropdownOpen && (
              <div className="user-dropdown-menu">
                <div className="dropdown-header">
                  <p className="user-header-name">
                    {user?.displayName || user?.email || 'Student'}
                    {subscriptionPlan === 'premium' && (
                      <span className="dropdown-premium-badge">Premium</span>
                    )}
                  </p>
                  <p className="user-header-email">{user?.email}</p>
                </div>
                
                <ul className="dropdown-links">
                  {isAdmin && <li>
                    <NavLink to="/admin" onClick={handleLinkClick} className="dropdown-item dropdown-admin-link">
                      Admin portal
                    </NavLink>
                  </li>}
                  <li>
                    <NavLink to="/subscriptions" onClick={handleLinkClick} className="dropdown-item">
                      Subscription
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/transactions" onClick={handleLinkClick} className="dropdown-item">
                      Transactions
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/settings" onClick={handleLinkClick} className="dropdown-item">
                      Settings
                    </NavLink>
                  </li>
                  <li className="dropdown-divider"></li>
                  <li>
                    <button className="dropdown-logout-btn" onClick={handleLogout}>
                      Sign Out
                    </button>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>

      </div>
      <FloatingChat
        userId={user.uid}
        userName={user.fullName || user.displayName || user.email || 'Student'}
        userEmail={user.email || ''}
      />
    </nav>

    
  );
};

export default UserNavbar;
