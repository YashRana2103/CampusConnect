import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Avatar from '../components/Avatar';
import Button from '../components/Button';
import { getConversation, getConversations, sendMessage } from '../api/messages';
import { getPublicProfile } from '../api/profile';
import { useAuth } from '../context/useAuth';

function getFullName(person) {
  if (!person) return '';
  const first = person.first_name || '';
  const last = person.last_name || '';
  const combined = `${first} ${last}`.trim();
  return combined || person.username || 'Peer';
}

function formatChatTime(value) {
  if (!value) return '';
  const d = new Date(value);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();

  if (isToday) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  return d.toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function MessagesPage() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const selectedId = userId ? Number(userId) : null;

  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [person, setPerson] = useState(null);
  const [body, setBody] = useState('');
  const [selectedSkill, setSelectedSkill] = useState('');
  const [loading, setLoading] = useState(true);
  const [conversationLoading, setConversationLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  async function loadConversations() {
    try {
      const data = await getConversations();
      setConversations(data);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    (async () => {
      setLoading(true);
      await loadConversations();
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setMessages([]);
      setPerson(null);
      return;
    }
    let cancelled = false;
    (async () => {
      setConversationLoading(true);
      setError('');
      try {
        const [profile, messageList] = await Promise.all([
          getPublicProfile(selectedId),
          getConversation(selectedId)
        ]);
        if (cancelled) return;
        setPerson(profile);
        setMessages(messageList);
        const firstSkill = profile.skills?.find((skill) => skill.type === 'CAN_TEACH');
        setSelectedSkill(firstSkill?.skill_name || '');
        await loadConversations();
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setConversationLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  async function submit(event) {
    event.preventDefault();
    if (!body.trim() || !selectedId) return;
    setSending(true);
    setError('');
    try {
      const message = await sendMessage(selectedId, body.trim());
      setMessages((items) => [...items, message]);
      setBody('');
      await loadConversations();
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  const teachSkills = person?.skills?.filter((skill) => skill.type === 'CAN_TEACH') || [];
  const activePersonName = getFullName(person);

  return (
    <div className="page-wrap">
      <div className="inner-header">
        <div>
          <div className="eyebrow">Real-Time Messaging</div>
          <h1>Conversations</h1>
          <p>Coordinate peer tutoring, clarify questions, and schedule learning sessions.</p>
        </div>
        <Link className="button outline" to="/discover">
          Find Mentors & Peers ↗
        </Link>
      </div>

      <div className="messages-layout page-card">
        {/* Left Sidebar: Conversations list */}
        <aside className="conversation-list">
          <div className="section-head">
            <div className="inbox-header-title">
              <h2>Direct Messages</h2>
              <span className="badge-count">{conversations.length}</span>
            </div>
            <button className="text-button refresh-btn" onClick={loadConversations} title="Refresh conversations">
              ↻ Refresh
            </button>
          </div>

          {loading ? (
            <div className="empty-state chat-empty-sidebar">
              <div className="loading-spinner-small" />
              <p>Loading inbox...</p>
            </div>
          ) : conversations.length === 0 ? (
            <div className="empty-state chat-empty-sidebar">
              <span className="empty-state-icon">💬</span>
              <p>No conversations yet.</p>
              <small>Browse the directory and click "Message" on any student profile.</small>
            </div>
          ) : (
            <div className="conversation-items">
              {conversations.map((conversation) => {
                const isSelected = conversation.user_id === selectedId;
                const convName = getFullName(conversation);
                return (
                  <button
                    key={conversation.user_id}
                    className={`conversation-row ${isSelected ? 'selected' : ''}`}
                    onClick={() => navigate(`/messages/${conversation.user_id}`)}
                  >
                    <Avatar name={convName} src={conversation.avatar} size="md" showOnline={true} />
                    <div className="conversation-content">
                      <div className="conversation-row-top">
                        <strong className="conversation-name">{convName}</strong>
                        {conversation.last_message_time && (
                          <span className="conversation-time">
                            {formatChatTime(conversation.last_message_time)}
                          </span>
                        )}
                      </div>
                      <p className="conversation-snippet">
                        {conversation.last_message || 'Start chatting...'}
                      </p>
                    </div>
                    {conversation.unread_count > 0 && (
                      <span className="unread-badge">{conversation.unread_count}</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Right Pane: Active Chat Conversation */}
        <section className="chat-panel">
          {!selectedId ? (
            <div className="chat-unselected-state">
              <div className="chat-unselected-illustration">
                <span className="chat-hero-icon">📬</span>
              </div>
              <h3>Select a Conversation</h3>
              <p>Choose an existing thread from your inbox or discover peers to start learning together.</p>
              <Link to="/discover" className="button primary" style={{ marginTop: '16px' }}>
                Explore Campus Directory
              </Link>
            </div>
          ) : conversationLoading ? (
            <div className="chat-unselected-state">
              <div className="loading-spinner" />
              <p>Loading messages...</p>
            </div>
          ) : person ? (
            <>
              {/* Header with Avatar and User Profile Details */}
              <header className="chat-header">
                <div className="chat-header-left">
                  <Avatar name={activePersonName} src={person.avatar} size="lg" showOnline={true} />
                  <div className="chat-header-info">
                    <div className="chat-header-name-row">
                      <strong className="chat-recipient-name">{activePersonName}</strong>
                      <span className="chat-status-pill">Active on Campus</span>
                    </div>
                    <small className="chat-recipient-meta">
                      {person.department || 'General Studies'}
                      {person.academic_year ? ` · Year ${person.academic_year}` : ''}
                      {person.bio ? ` — "${person.bio.slice(0, 55)}${person.bio.length > 55 ? '...' : ''}"` : ''}
                    </small>
                  </div>
                </div>
                <div className="chat-header-actions">
                  <Link className="button outline sm" to={`/profile/${person.id}`}>
                    View Profile
                  </Link>
                </div>
              </header>

              {/* Request learning session banner */}
              {teachSkills.length > 0 && (
                <div className="chat-request-bar">
                  <div className="chat-request-bar-text">
                    <span className="chat-request-icon">⚡</span>
                    <div>
                      <strong>Ready to schedule a peer session?</strong>
                      <p>Pick a topic {person.first_name || person.username} teaches:</p>
                    </div>
                  </div>
                  <div className="chat-request-bar-controls">
                    <select
                      className="chat-skill-select"
                      value={selectedSkill}
                      onChange={(e) => setSelectedSkill(e.target.value)}
                    >
                      {teachSkills.map((skill) => (
                        <option key={skill.id} value={skill.skill_name}>
                          {skill.skill_name} ({skill.proficiency_level || 'General'})
                        </option>
                      ))}
                    </select>
                    <Button
                      variant="primary"
                      className="chat-request-btn"
                      onClick={() => navigate(`/request/${person.id}?skill=${encodeURIComponent(selectedSkill)}`)}
                    >
                      Request Session ↗
                    </Button>
                  </div>
                </div>
              )}

              {/* Messages Thread */}
              <div className="chat-messages">
                {messages.length === 0 ? (
                  <div className="chat-thread-starter">
                    <Avatar name={activePersonName} src={person.avatar} size="xl" />
                    <h4>This is the start of your message history with {activePersonName}</h4>
                    <p>Ask about their skills, prepare for upcoming assignments, or arrange study hours.</p>
                  </div>
                ) : (
                  messages.map((message) => {
                    const isMine = message.sender_id === user?.id;
                    const senderName = isMine ? getFullName(user) : activePersonName;
                    const senderAvatar = isMine ? user?.avatar : person.avatar;
                    return (
                      <div
                        key={message.id}
                        className={`message-group ${isMine ? 'mine' : 'theirs'}`}
                      >
                        {!isMine && (
                          <Avatar name={senderName} src={senderAvatar} size="xs" className="message-avatar" />
                        )}
                        <div className="message-content-wrapper">
                          <div className={`message-bubble ${isMine ? 'mine' : ''}`}>
                            <p className="message-text">{message.body}</p>
                          </div>
                          <span className="message-timestamp">
                            {formatChatTime(message.created_at)}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Composer Bar */}
              <form className="chat-composer" onSubmit={submit}>
                <input
                  type="text"
                  className="chat-input"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  maxLength={2000}
                  placeholder={`Send a message to ${person.first_name || person.username}...`}
                  autoFocus
                />
                <Button
                  type="submit"
                  variant="primary"
                  className="chat-send-button"
                  disabled={sending || !body.trim()}
                >
                  {sending ? 'Sending...' : 'Send ↗'}
                </Button>
              </form>
            </>
          ) : null}
        </section>
      </div>

      {error && <p className="form-error">{error}</p>}
    </div>
  );
}
