import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Avatar from './Avatar';
import Button from './Button';
import { useAuth } from '../context/useAuth';
import { getNotifications } from '../api/notifications';
import { useAlerts } from '../context/useAlerts';
import { useTheme } from '../context/useTheme';

export default function NavBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { showAlert } = useAlerts();
  const { theme, toggleTheme } = useTheme();
  const [unread, setUnread] = useState(0);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const items = [
    { path: '/', label: 'Home', icon: '⌂' },
    { path: '/discover', label: 'Discover', icon: '⌕' },
    { path: '/messages', label: 'Messages', icon: '✉' },
    { path: '/requests', label: 'Requests', icon: '↗' },
    { path: '/sessions', label: 'Sessions', icon: '◷' },
  ];

  const isActive = (path) => (path === '/' ? location.pathname === '/' : location.pathname.startsWith(path));

  const links = (className = '') =>
    items.map((item) => (
      <Link key={item.path} to={item.path} className={`nav-link ${isActive(item.path) ? 'active' : ''} ${className}`}>
        <span className="nav-icon" aria-hidden="true">{item.icon}</span>
        <span>{item.label}</span>
      </Link>
    ));

  function confirmLogout() {
    setShowLogoutConfirm(false);
    logout();
    showAlert('You have been logged out.', 'info');
    navigate('/login');
  }

  const fullName = user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username : '';
  const firstName = user ? user.first_name || user.username : '';

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && showLogoutConfirm) {
        setShowLogoutConfirm(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showLogoutConfirm]);

  useEffect(() => {
    if (!user) {
      setUnread(0);
      return undefined;
    }
    let cancelled = false;
    getNotifications()
      .then((items) => {
        if (!cancelled) setUnread(items.filter((item) => !item.is_read).length);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [location.pathname, user]);

  return (
    <>
      <header className="site-nav">
        <div className="nav-shell">
          <Link to="/" className="brand">
            <span className="brand-mark">CC</span>
            <span className="brand-name">Campus<span>Connect</span></span>
          </Link>
          <nav className="desktop-links">{links()}</nav>
          <div className="nav-actions">
            <button
              className="icon-button theme-toggle"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              <span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
            </button>
            <Link
              className="icon-button notification-trigger"
              to="/notifications"
              aria-label="Notifications"
              title="Notifications"
            >
              <svg
                className="bell-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                width="18"
                height="18"
              >
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              {unread > 0 && <span className="notification-count">{unread > 9 ? '9+' : unread}</span>}
            </Link>
            <Link to="/profile" className="profile-trigger">
              <Avatar name={fullName} src={user?.avatar} size="sm" />
              <span>{firstName}</span>
            </Link>
            <button
              className="icon-button logout-button"
              onClick={() => setShowLogoutConfirm(true)}
              aria-label="Log out"
              title="Log out"
            >
              ⏻
            </button>
          </div>
        </div>
      </header>
      <nav className="mobile-nav">{links()}</nav>

      {/* Logout Confirmation Dialog */}
      {showLogoutConfirm && (
        <div className="modal-overlay" onClick={() => setShowLogoutConfirm(false)}>
          <div
            className="modal-card logout-modal-card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-dialog-title"
          >
            <div className="logout-modal-icon-wrap" aria-hidden="true">
              <span className="logout-modal-icon">⏻</span>
            </div>
            <h3 id="logout-dialog-title">Log out of CampusConnect?</h3>
            <p>
              Are you sure you want to log out{firstName ? `, ${firstName}` : ''}? You will need your Indus University credentials to log back in.
            </p>
            <div className="modal-actions">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowLogoutConfirm(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="danger"
                onClick={confirmLogout}
              >
                Yes, Log out
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
