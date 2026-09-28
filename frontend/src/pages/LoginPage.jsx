import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import { useAuth } from '../context/useAuth';
import { useTheme } from '../context/useTheme';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login({ username, password });
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-wrap auth-page-wrap">
      <div className="auth-wrap">
        <div className="page-card form-card">
          <button className="auth-theme-toggle" type="button" onClick={toggleTheme} aria-label="Toggle dark mode">{theme === 'dark' ? '☀ Light mode' : '☾ Dark mode'}</button>
          <div className="eyebrow">Welcome back</div>
          <h2>Log in to CampusConnect</h2>
          <p>Pick up right where you left off.</p>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="username">Username</label>
              <input id="username" value={username} onChange={(e) => setUsername(e.target.value)} required autoComplete="username" />
            </div>
            {location.state?.passwordReset && <p className="form-success">Password reset. You can now log in.</p>}
            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
            </div>
            {error && <p className="form-error">{error}</p>}
            <div className="form-actions">
              <Button type="submit" variant="primary" disabled={submitting}>
                {submitting ? 'Logging in...' : 'Log in ↗'}
              </Button>
            </div>
          </form>
          <p className="auth-switch">No account yet? <Link to="/register">Register</Link></p>
        </div>
      </div>
    </div>
  );
}
