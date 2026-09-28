import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import { requestPasswordReset } from '../api/auth';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [developmentUrl, setDevelopmentUrl] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  async function submit(event) {
    event.preventDefault(); setError(''); setMessage(''); setDevelopmentUrl(''); setSubmitting(true);
    try { const response = await requestPasswordReset(email); setMessage(response.detail); setDevelopmentUrl(response.development_reset_url || ''); } catch (err) { setError(err.message); } finally { setSubmitting(false); }
  }
  return <div className="page-wrap"><div className="auth-wrap"><div className="page-card form-card"><div className="eyebrow">Password recovery</div><h2>Reset your password</h2><p>Enter the college email attached to your account and we will send a one-time reset link.</p><form onSubmit={submit}><div className="field"><label htmlFor="reset-email">College email</label><input id="reset-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" /></div>{error && <p className="form-error">{error}</p>}{message && <p className="form-success">{message}</p>}{developmentUrl && <div className="development-reset"><strong>Local development link</strong><p>Email delivery is not configured on this machine yet. Use this secure, one-time link to continue testing.</p><a className="button primary" href={developmentUrl}>Open reset link</a></div>}<div className="form-actions"><Button type="submit" variant="primary" disabled={submitting}>{submitting ? 'Sending...' : 'Send reset link'}</Button></div></form><p className="auth-switch"><Link to="/login">Back to log in</Link></p></div></div></div>;
}
