import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import { useAuth } from '../context/useAuth';
import { useTheme } from '../context/useTheme';

export default function RegisterPage() {
  const { register, login } = useAuth();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [form, setForm] = useState({ username: '', email: '', password: '', first_name: '', last_name: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function update(field) {
    return (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setSubmitting(true);
    try {
      await register(form);
      await login({ username: form.username, password: form.password });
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
          <button className="auth-theme-toggle" type="button" onClick={toggleTheme} aria-label="Toggle dark mode">
            {theme === 'dark' ? '☀ Light mode' : '☾ Dark mode'}
          </button>
          <div className="eyebrow">Join CampusConnect</div>
          <h2>Create your account</h2>
          <p>Registration is restricted to your college email address.</p>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="username">Username</label>
              <input id="username" value={form.username} onChange={update('username')} required autoComplete="username" />
            </div>
            <div className="profile-form-grid">
              <div className="field">
                <label htmlFor="first_name">First name</label>
                <input id="first_name" value={form.first_name} onChange={update('first_name')} />
              </div>
              <div className="field">
                <label htmlFor="last_name">Last name</label>
                <input id="last_name" value={form.last_name} onChange={update('last_name')} />
              </div>
            </div>
            <div className="field">
              <label htmlFor="email">College email</label>
              <input id="email" type="email" value={form.email} onChange={update('email')} required autoComplete="email" placeholder="e.g. 21cs001@iite.indusuni.ac.in" />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" type="password" value={form.password} onChange={update('password')} required minLength={8} autoComplete="new-password" />
            </div>
            {error && <p className="form-error">{error}</p>}
            <div className="form-actions">
              <Button type="submit" variant="primary" disabled={submitting}>
                {submitting ? 'Creating account...' : 'Create account ↗'}
              </Button>
            </div>
          </form>
          <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
        </div>
      </div>
    </div>
  );
}
