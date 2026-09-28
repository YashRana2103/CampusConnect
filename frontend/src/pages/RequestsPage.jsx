import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Avatar from '../components/Avatar';
import Button from '../components/Button';
import { acceptRequest, getReceivedRequests, getSentRequests, rejectRequest } from '../api/requests';
import { useAlerts } from '../context/useAlerts';

const modes = [
  ['IN_PERSON', 'In person'], ['GOOGLE_MEET', 'Google Meet'], ['DISCORD', 'Discord'], ['OTHER', 'Other'],
];

function statusLabel(status) {
  return { PENDING: 'Pending', ACCEPTED: 'Accepted', REJECTED: 'Declined' }[status] || status;
}

function RequestCard({ request, direction, onSchedule, onDecline, busy }) {
  const person = direction === 'received' ? request.learner_username : request.mentor_username;
  const profileId = direction === 'received' ? request.learner : request.mentor;
  const avatarUrl = direction === 'received' ? request.learner_avatar : request.mentor_avatar;
  return <article className="request-card">
    <Avatar name={person} src={avatarUrl} />
    <div className="list-copy">
      <Link to={`/profile/${profileId}`}><strong>{person} {direction === 'received' ? `wants to learn ${request.skill_name}` : `can help with ${request.skill_name}`}</strong></Link>
      <p>{request.message}</p>
      <small>Preferred: {request.preferred_date} · {request.preferred_duration_minutes} minutes{request.preferred_location ? ` · ${request.preferred_location}` : ''}</small>
      {direction === 'received' && request.status === 'PENDING' && <div className="row-actions"><Button variant="primary" onClick={() => onSchedule(request)}>Accept and schedule</Button><Button variant="outline" disabled={busy} onClick={() => onDecline(request.id)}>Decline</Button></div>}
      {direction === 'sent' && request.status === 'PENDING' && <p className="request-hint">Waiting for the mentor to reply.</p>}
    </div>
    <span className={`status-badge ${request.status.toLowerCase()}`}>{statusLabel(request.status)}</span>
  </article>;
}

function ScheduleForm({ request, onCancel, onConfirm, busy }) {
  const [scheduledDate, setScheduledDate] = useState(request.preferred_date || '');
  const [scheduledTime, setScheduledTime] = useState('');
  const [mode, setMode] = useState('IN_PERSON');
  const [location, setLocation] = useState(request.preferred_location || '');
  const [error, setError] = useState('');
  const now = new Date();
  const nextMinute = new Date(now.getTime() + 60000);
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const minimumTime = scheduledDate === today ? `${String(nextMinute.getHours()).padStart(2, '0')}:${String(nextMinute.getMinutes()).padStart(2, '0')}` : undefined;

  async function submit(event) {
    event.preventDefault(); setError('');
    try { await onConfirm(request.id, { scheduled_date: scheduledDate, scheduled_time: scheduledTime, mode, location_or_link: location }); } catch (err) { setError(err.message); }
  }

  return <form className="schedule-panel" onSubmit={submit}>
    <div><strong>Confirm {request.skill_name} with {request.learner_username}</strong><p>Set the final session details before accepting this request.</p></div>
    <div className="schedule-grid"><div className="field"><label htmlFor="scheduled-date">Date</label><input id="scheduled-date" type="date" min={today} value={scheduledDate} onChange={(event) => setScheduledDate(event.target.value)} required /></div><div className="field"><label htmlFor="scheduled-time">Time</label><input id="scheduled-time" type="time" min={minimumTime} value={scheduledTime} onChange={(event) => setScheduledTime(event.target.value)} required /></div><div className="field"><label htmlFor="session-mode">Format</label><select id="session-mode" value={mode} onChange={(event) => setMode(event.target.value)}>{modes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div><div className="field"><label htmlFor="session-location">Location or meeting link <span className="optional-label">Optional</span></label><input id="session-location" value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Library, room, or link" /></div></div>
    {error && <p className="form-error">{error}</p>}
    <div className="row-actions"><Button type="submit" variant="primary" disabled={busy}>{busy ? 'Scheduling...' : 'Confirm session'}</Button><Button type="button" variant="outline" disabled={busy} onClick={onCancel}>Cancel</Button></div>
  </form>;
}

export default function RequestsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState(searchParams.get('tab') === 'sent' ? 'sent' : 'received');
  const { showAlert } = useAlerts();
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [scheduling, setScheduling] = useState(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true); setError('');
    try { const [receivedItems, sentItems] = await Promise.all([getReceivedRequests(), getSentRequests()]); setReceived(receivedItems); setSent(sentItems); } catch (err) { setError(err.message); } finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  async function handleDecline(id) {
    setBusy(true); setError('');
    try { const updated = await rejectRequest(id); setReceived((items) => items.map((item) => item.id === id ? updated : item)); showAlert('Request declined.', 'info'); } catch (err) { setError(err.message); } finally { setBusy(false); }
  }

  async function handleAccept(id, details) {
    setBusy(true); setError('');
    try { await acceptRequest(id, details); setScheduling(null); await load(); showAlert('Session scheduled and learner notified.', 'success'); } finally { setBusy(false); }
  }

  const current = tab === 'received' ? received : sent;
  const pendingReceived = received.filter((item) => item.status === 'PENDING').length;
  return <div className="page-wrap"><div className="inner-header"><div><div className="eyebrow">Connection inbox</div><h1>Requests</h1><p>Review incoming help requests or track the ones you sent.</p></div><Link className="button primary" to="/discover">Discover peers</Link></div>
    <div className="tabs"><button className={`tab ${tab === 'received' ? 'active' : ''}`} onClick={() => { setTab('received'); setScheduling(null); setSearchParams({}); }}>Received {pendingReceived > 0 && <span className="rating-count">· {pendingReceived}</span>}</button><button className={`tab ${tab === 'sent' ? 'active' : ''}`} onClick={() => { setTab('sent'); setScheduling(null); setSearchParams({ tab: 'sent' }); }}>Sent</button></div>
    {error && <p className="form-error">{error}</p>}
    <section className="page-card">{loading ? <div className="empty-state">Loading requests...</div> : current.length === 0 ? <div className="empty-state">{tab === 'received' ? 'No requests have arrived yet.' : 'You have not sent any requests yet.'}</div> : current.map((request) => <div key={request.id}>{scheduling?.id === request.id ? <ScheduleForm request={request} onCancel={() => setScheduling(null)} onConfirm={handleAccept} busy={busy} /> : <RequestCard request={request} direction={tab} onSchedule={setScheduling} onDecline={handleDecline} busy={busy} />}</div>)}</section>
  </div>;
}
