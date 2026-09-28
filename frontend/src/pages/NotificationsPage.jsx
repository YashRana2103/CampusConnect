import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import { getNotifications, markAllNotificationsRead, markNotificationRead } from '../api/notifications';

function readableDate(value) {
  return new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [marking, setMarking] = useState(false);

  async function load() { setLoading(true); setError(''); try { setNotifications(await getNotifications()); } catch (err) { setError(err.message); } finally { setLoading(false); } }
  useEffect(() => { load(); }, []);
  async function markOne(id) { try { const updated = await markNotificationRead(id); setNotifications((items) => items.map((item) => item.id === id ? updated : item)); } catch (err) { setError(err.message); } }
  async function markAll() { setMarking(true); try { await markAllNotificationsRead(); setNotifications((items) => items.map((item) => ({ ...item, is_read: true }))); } catch (err) { setError(err.message); } finally { setMarking(false); } }
  const unread = notifications.filter((item) => !item.is_read).length;

  return <div className="page-wrap"><div className="inner-header"><div><div className="eyebrow">Activity</div><h1>Notifications</h1><p>Requests, session updates, and messages are collected here.</p></div>{unread > 0 && <Button variant="outline" disabled={marking} onClick={markAll}>{marking ? 'Marking...' : 'Mark all read'}</Button>}</div>
    {error && <p className="form-error">{error}</p>}
    <section className="page-card notification-list">{loading ? <div className="empty-state">Loading notifications...</div> : notifications.length === 0 ? <div className="empty-state">You are all caught up.</div> : notifications.map((item) => <button key={item.id} className={`notification-item ${item.is_read ? '' : 'unread'}`} onClick={() => !item.is_read && markOne(item.id)}><span className="notification-indicator" /><span><strong>{item.message}</strong><small>{readableDate(item.created_at)}</small></span>{!item.is_read && <em>New</em>}</button>)}</section>
    <p className="notifications-footer">Need to act on something? <Link to="/requests">Open requests</Link> or <Link to="/messages">messages</Link>.</p>
  </div>;
}
