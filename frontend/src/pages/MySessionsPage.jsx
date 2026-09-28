import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Avatar from '../components/Avatar';
import Button from '../components/Button';
import { cancelSession, completeSession, getMySessions, rateSession } from '../api/sessions';
import { useAuth } from '../context/useAuth';
import { useAlerts } from '../context/useAlerts';

function statusLabel(status) { return { UPCOMING: 'Confirmed', COMPLETED: 'Completed', CANCELLED: 'Cancelled' }[status] || status; }
function dateParts(value) { const date = new Date(`${value}T12:00:00`); return { month: date.toLocaleDateString('en-US', { month: 'short' }), day: String(date.getDate()).padStart(2, '0'), weekday: date.toLocaleDateString('en-US', { weekday: 'short' }) }; }

function RatingForm({ session, onRate, ratingBusy }) {
  const [stars, setStars] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  async function submit(event) { event.preventDefault(); setError(''); try { await onRate(session.id, { stars, comment }); } catch (err) { setError(err.message); } }
  if (session.rating) return <div className="rating-summary"><div className="rating-stars-readonly" aria-label={`${session.rating.stars} out of 5 stars`}>{'★'.repeat(session.rating.stars)}{'☆'.repeat(5 - session.rating.stars)}</div><strong>Your rating</strong>{session.rating.comment && <p>{session.rating.comment}</p>}</div>;
  return <form className="rating-form" onSubmit={submit}><div className="rating-form-heading"><div><span className="eyebrow">Completed session</span><strong>Rate this session</strong></div><span className="rating-helper">Your feedback helps this peer build trust.</span></div><div className="star-picker" aria-label="Choose a rating">{[1, 2, 3, 4, 5].map((value) => <button type="button" key={value} className={value <= stars ? 'selected' : ''} onClick={() => setStars(value)} aria-label={`${value} star${value === 1 ? '' : 's'}`}>★</button>)}</div><input value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Optional feedback for this session" maxLength="1000" />{error && <p className="form-error">{error}</p>}<Button type="submit" variant="primary" disabled={ratingBusy}>{ratingBusy ? 'Submitting...' : 'Submit rating'}</Button></form>;
}

function SessionDetails({ session, isLearner, onRate, ratingBusy }) {
  return <div className="session-details">
    <div className="session-details-grid"><div><span>When</span><strong>{session.scheduled_date} at {session.scheduled_time.slice(0, 5)}</strong></div><div><span>Format</span><strong>{session.mode.replace('_', ' ').toLowerCase()}</strong></div><div><span>Location or link</span><strong>{session.location_or_link || 'Not specified'}</strong></div><div><span>Requested duration</span><strong>{session.preferred_duration_minutes} minutes</strong></div></div>
    <div className="session-note"><span>Request note</span><p>{session.request_message}</p>{session.preferred_location && <small>Original location preference: {session.preferred_location}</small>}</div>
    {session.status === 'COMPLETED' && isLearner && <RatingForm session={session} onRate={onRate} ratingBusy={ratingBusy} />}
    {session.status === 'COMPLETED' && !isLearner && session.rating && <div className="rating-summary"><div className="rating-stars-readonly">{'★'.repeat(session.rating.stars)}{'☆'.repeat(5 - session.rating.stars)}</div><strong>Rating received</strong>{session.rating.comment && <p>{session.rating.comment}</p>}</div>}
  </div>;
}

export default function MySessionsPage() {
  const { user } = useAuth();
  const { showAlert } = useAlerts();
  const [tab, setTab] = useState('UPCOMING');
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openSession, setOpenSession] = useState(null);
  const [busyId, setBusyId] = useState(null);

  async function load() { setLoading(true); setError(''); try { setSessions(await getMySessions()); } catch (err) { setError(err.message); } finally { setLoading(false); } }
  useEffect(() => { load(); }, []);
  const visible = sessions.filter((session) => tab === 'UPCOMING' ? session.status === 'UPCOMING' : session.status !== 'UPCOMING');
  async function update(id, action) {
    setBusyId(id); setError('');
    try { const updated = action === 'complete' ? await completeSession(id) : await cancelSession(id); setSessions((items) => items.map((item) => item.id === id ? updated : item)); setOpenSession(id); showAlert(action === 'complete' ? 'Session marked complete. The learner can now rate it.' : 'Session cancelled. Both people can still view the details.', action === 'complete' ? 'success' : 'warning'); } catch (err) { setError(err.message); } finally { setBusyId(null); }
  }
  async function submitRating(id, payload) { setBusyId(id); try { await rateSession(id, payload); await load(); showAlert('Rating submitted. Thank you for the feedback.', 'success'); } finally { setBusyId(null); } }

  return <div className="page-wrap"><div className="inner-header"><div><div className="eyebrow">Your learning calendar</div><h1>Sessions</h1><p>Every confirmed, completed, and cancelled session is kept here with its details.</p></div><Link className="button primary" to="/discover">Find a peer</Link></div>
    <div className="tabs"><button className={`tab ${tab === 'UPCOMING' ? 'active' : ''}`} onClick={() => setTab('UPCOMING')}>Upcoming <span className="rating-count">· {sessions.filter((item) => item.status === 'UPCOMING').length}</span></button><button className={`tab ${tab === 'PAST' ? 'active' : ''}`} onClick={() => setTab('PAST')}>Completed and cancelled</button></div>
    {error && <p className="form-error">{error}</p>}
    <section className="page-card session-list">{loading ? <div className="empty-state">Loading sessions...</div> : visible.length === 0 ? <div className="empty-state">Nothing here yet.</div> : visible.map((session) => { const date = dateParts(session.scheduled_date); const person = session.learner_id === user?.id ? session.mentor_username : session.learner_username; const isLearner = session.learner_id === user?.id; const isOpen = openSession === session.id; return <article key={session.id} className={`session-entry ${session.status.toLowerCase()}`}><div className="session-row"><div className="session-date-block"><span>{date.month}</span><strong>{date.day}</strong><small>{date.weekday}</small></div><Avatar name={person} size="md" /><div className="list-copy"><strong>{session.skill_name} with {person}</strong><p>{session.scheduled_date} · {session.scheduled_time.slice(0, 5)} · {session.mode.replace('_', ' ').toLowerCase()}<br />{session.location_or_link || 'Location not specified'}</p><div className="row-actions"><Button variant="outline" onClick={() => setOpenSession(isOpen ? null : session.id)}>{isOpen ? 'Hide details' : 'View details'}</Button>{session.status === 'COMPLETED' && isLearner && !session.rating && <Button variant="completion" onClick={() => setOpenSession(session.id)}>Rate session</Button>}{session.status === 'UPCOMING' && <><Button variant="completion" disabled={busyId === session.id} onClick={() => update(session.id, 'complete')}>Mark complete</Button><Button variant="outline" disabled={busyId === session.id} onClick={() => update(session.id, 'cancel')}>Cancel</Button></>}</div></div><span className={`status-badge ${session.status.toLowerCase()}`}>{statusLabel(session.status)}</span></div>{isOpen && <SessionDetails session={session} isLearner={isLearner} onRate={submitRating} ratingBusy={busyId === session.id} />}</article>; })}</section>
  </div>;
}
