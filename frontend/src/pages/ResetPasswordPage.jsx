import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Button from '../components/Button';
import { confirmPasswordReset } from '../api/auth';

export default function ResetPasswordPage() {
  const { uid, token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  async function submit(event) {
    event.preventDefault(); setError('');
    if (password !== confirmation) { setError('The new passwords do not match.'); return; }
    setSubmitting(true);
    try { await confirmPasswordReset({ uid, token, new_password: password }); navigate('/login', { state: { passwordReset: true } }); } catch (err) { setError(err.message); } finally { setSubmitting(false); }
  }
  return <div className="page-wrap"><div className="auth-wrap"><div className="page-card form-card"><div className="eyebrow">Password recovery</div><h2>Choose a new password</h2><p>Use at least eight characters and keep it private.</p><form onSubmit={submit}><div className="field"><label htmlFor="new-password">New password</label><input id="new-password" type="password" minLength="8" value={password} onChange={(event) => setPassword(event.target.value)} required autoComplete="new-password" /></div><div className="field"><label htmlFor="confirm-password">Confirm new password</label><input id="confirm-password" type="password" minLength="8" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required autoComplete="new-password" /></div>{error && <p className="form-error">{error}</p>}<div className="form-actions"><Button type="submit" variant="primary" disabled={submitting}>{submitting ? 'Resetting...' : 'Reset password'}</Button></div></form><p className="auth-switch"><Link to="/login">Back to log in</Link></p></div></div></div>;
}
