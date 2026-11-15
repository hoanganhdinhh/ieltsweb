import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  IconBook,
  IconChartBar,
  IconChevronLeft,
  IconChevronRight,
  IconLogout,
  IconMenu2,
  IconSettings,
  IconCreditCard,
  IconReceipt,
  IconUsers,
  IconX,
  IconExternalLink,
  IconBubble,
  IconBrandAppleArcade,
  IconBallpen,
  IconBook2,
  IconBrandGooglePodcasts,
} from '@tabler/icons-react';
import { useAuth } from '../context/AuthContext';
import './styles/AdminLayout.css';

const navigationItems = [
  { to: '/admin', label: 'Dashboard', icon: IconChartBar, end: true },
  { to: '/admin/users', label: 'Users', icon: IconUsers },
  { to: '/admin/subscriptions', label: 'Subscriptions', icon: IconCreditCard },
  { to: '/admin/transactions', label: 'Transactions', icon: IconReceipt },
  { to: '/admin/content', label: 'Game Questions', icon: IconBrandAppleArcade },
  { to: '/admin/writing-topics', label: 'Writing Topics', icon: IconBallpen },
  { to: '/admin/reading', label: 'Reading', icon: IconBook2 },
  { to: '/admin/listening', label: 'Listening', icon: IconBrandGooglePodcasts },
  { to: '/admin/chat', label: 'Chat Support', icon: IconBubble },
  { to: '/admin/settings', label: 'Settings', icon: IconSettings },
];

export default function AdminLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('error currently xuat admin:', error);
    }
  };

  return (
    <div className={`admin-layout ${isCollapsed ? 'admin-layout--collapsed' : ''}`}>
      {isMobileOpen && (
        <button
          className="admin-sidebar-overlay"
          type="button"
          aria-label="Close admin menu"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside className={`admin-sidebar ${isMobileOpen ? 'admin-sidebar--open' : ''}`}>
        <div className="admin-brand">
          <span className="admin-brand__mark">I</span>
          <span className="admin-brand__name">IELTS Engine</span>
          <span className="admin-brand__badge">ADMIN</span>
          <button
            className="admin-mobile-close"
            type="button"
            aria-label="Close admin menu"
            onClick={() => setIsMobileOpen(false)}
          >
            <IconX size={20} />
          </button>
        </div>

        <nav className="admin-nav" aria-label="Admin navigation">
          {/* <p className="admin-nav__label">Management</p> */}
          {navigationItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `admin-nav__item ${isActive ? 'admin-nav__item--active' : ''}`
              }
              onClick={() => setIsMobileOpen(false)}
              title={isCollapsed ? label : undefined}
            >
              <Icon size={20} stroke={1.8} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <button className="admin-collapse" type="button" onClick={() => setIsCollapse(!isCollapsed)}>
          {isCollapsed ? <IconChevronRight size={18} /> : <IconChevronLeft size={18} />}
          <span>{isCollapsed ? 'Expand menu' : 'Collapse menu'}</span>
        </button>
      </aside>

      <div className="admin-content">
        <header className="admin-topbar">
          <button
            className="admin-mobile-menu"
            type="button"
            aria-label="Open admin menu"
            onClick={() => setIsMobileOpen(true)}
          >
            <IconMenu2 size={22} />
          </button>
          <div className="admin-topbar__heading">
            <span className="admin-topbar__eyebrow">Admin portal</span>
            <h1>Overview</h1>
          </div>
          <button type="button" className="admin-view-user" onClick={() => navigate('/dashboard')}>
            <IconExternalLink size={16} /> User view
          </button>
          <div className="admin-account">
            <div className="admin-account__avatar">{(user?.displayName || user?.email || 'A')[0].toUpperCase()}</div>
            <div className="admin-account__details">
              <strong>{user?.displayName || 'Administrator'}</strong>
              <span>{user?.email || 'Admin account'}</span>
            </div>
            <button type="button" className="admin-logout" onClick={handleLogout} title="Sign out">
              <IconLogout size={18} />
            </button>
          </div>
        </header>
        <main className="admin-page">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
