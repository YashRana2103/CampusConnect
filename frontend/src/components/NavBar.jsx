import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Avatar from './Avatar';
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

  function handleLogout() {
    logout();
    showAlert('You have been logged out.', 'info');
    navigate('/login');
  }

  const fullName = user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username : '';
  const firstName = user ? user.first_name || user.username : '';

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
              <span className="bell-icon" aria-hidden="true">🔔</span>
              {unread > 0 && <span className="notification-count">{unread > 9 ? '9+' : unread}</span>}
            </Link>
            <Link to="/profile" className="profile-trigger">
              <Avatar name={fullName} size="sm" />
              <span>{firstName}</span>
            </Link>
            <button className="icon-button logout-button" onClick={handleLogout} aria-label="Log out" title="Log out">
              ⏻
            </button>
          </div>
        </div>
      </header>
      <nav className="mobile-nav">{links()}</nav>
    </>
  );
}
