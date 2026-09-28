import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Avatar from '../components/Avatar';
import SkillTag from '../components/SkillTag';
import { discoverMentors } from '../api/discovery';
import { getMySessions } from '../api/sessions';
import { getMySkills } from '../api/skills';
import { useAuth } from '../context/useAuth';

function sessionPerson(session, userId) {
  return session.mentor_id === userId ? session.learner_username : session.mentor_username;
}

function getFullName(userObj) {
  if (!userObj) return '';
  const first = userObj.first_name || '';
  const last = userObj.last_name || '';
  const combined = `${first} ${last}`.trim();
  return combined || userObj.username || 'Peer';
}

export default function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [mentors, setMentors] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [skillList, sessionList, mentorList] = await Promise.all([
          getMySkills(),
          getMySessions(),
          discoverMentors(),
        ]);
        if (cancelled) return;
        setSkills(skillList);
        setSessions(sessionList);
        setMentors(mentorList.slice(0, 4));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const upcoming = sessions.find((session) => session.status === 'UPCOMING');
  const completed = sessions.filter((session) => session.status === 'COMPLETED').length;
  const upcomingCount = sessions.filter((session) => session.status === 'UPCOMING').length;

  function submitSearch(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('skill', query.trim());
    navigate(`/discover${params.toString() ? `?${params}` : ''}`);
  }

  return (
    <div className="page-wrap home-page">
      <section className="home-welcome">
        <div>
          <div className="eyebrow">CampusConnect · Peer Learning Network</div>
          <h1>Welcome back{user?.first_name ? `, ${user.first_name}` : ''}.</h1>
          <p>Find peer mentors, track your study sessions, and share your technical skills.</p>
        </div>
        <Link className="button outline" to="/profile">
          Edit Profile
        </Link>
      </section>

      <form className="directory-search" onSubmit={submitSearch}>
        <label htmlFor="home-search">What would you like to learn today?</label>
        <div className="search-input-wrap">
          <span className="search-icon-symbol">🔍</span>
          <input
            id="home-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search skills, topics, or coursework (e.g. React, Python, DSA, Figma)..."
          />
          <button className="button primary" type="submit">
            Search Peers ↗
          </button>
        </div>
      </form>

      <section className="summary-grid" aria-label="Your activity summary">
        <Link className="summary-tile" to="/profile">
          <div className="summary-icon">🎯</div>
          <span>Skills Listed</span>
          <strong>{skills.length}</strong>
          <small>Teach or learn on campus</small>
        </Link>
        <Link className="summary-tile" to="/sessions">
          <div className="summary-icon">📅</div>
          <span>Upcoming Sessions</span>
          <strong>{upcomingCount}</strong>
          <small>Confirmed peer calendar</small>
        </Link>
        <Link className="summary-tile accent" to="/sessions">
          <div className="summary-icon">✨</div>
          <span>Completed Sessions</span>
          <strong>{completed}</strong>
          <small>Tracked learning milestones</small>
        </Link>
      </section>

      <div className="home-grid">
        <section className="page-card home-next">
          <div className="section-head">
            <h2>Next Scheduled Session</h2>
            <Link to="/sessions">All Sessions →</Link>
          </div>
          {upcoming ? (
            <div className="next-session-copy">
              <div className="next-session-title">
                <strong>{upcoming.skill_name}</strong>
                <span className="next-session-partner">with {sessionPerson(upcoming, user?.id)}</span>
              </div>
              <p>
                📅 {upcoming.scheduled_date} at {upcoming.scheduled_time.slice(0, 5)} ·{' '}
                📍 {upcoming.location_or_link || 'Location / link to be shared in messages.'}
              </p>
              <div className="next-session-actions">
                <Link className="button primary sm" to="/sessions">
                  View Session Details ↗
                </Link>
                <Link className="button outline sm" to="/messages">
                  Message Peer
                </Link>
              </div>
            </div>
          ) : (
            <div className="empty-state">
              <p>No upcoming sessions.</p>
              <small>Browse the directory to find a mentor and schedule your next session.</small>
            </div>
          )}
        </section>

        <section className="page-card home-actions">
          <div className="section-head">
            <h2>Quick Actions</h2>
          </div>
          <div className="home-actions-list">
            <Link to="/discover" className="quick-action-link">
              <span>🔎 Browse peer directory</span>
              <em>→</em>
            </Link>
            <Link to="/requests" className="quick-action-link">
              <span>📬 Review pending requests</span>
              <em>→</em>
            </Link>
            <Link to="/messages" className="quick-action-link">
              <span>💬 Direct messages</span>
              <em>→</em>
            </Link>
            <Link to="/profile" className="quick-action-link">
              <span>⚡ Manage my skills</span>
              <em>→</em>
            </Link>
          </div>
        </section>
      </div>

      <section className="page-card home-peers">
        <div className="section-head">
          <h2>Peers Ready to Mentor</h2>
          <Link to="/discover">Explore Full Directory →</Link>
        </div>
        {loading ? (
          <div className="empty-state">Loading mentors...</div>
        ) : mentors.length === 0 ? (
          <div className="empty-state">No peers are currently sharing a skill. Be the first!</div>
        ) : (
          <div className="peer-preview-grid">
            {mentors.map((mentor) => {
              const fullName = getFullName(mentor);
              const teaches = mentor.skills.filter((skill) => skill.type === 'CAN_TEACH');
              return (
                <Link key={mentor.id} className="peer-preview" to={`/profile/${mentor.id}`}>
                  <Avatar name={fullName} src={mentor.avatar} size="md" showOnline={true} />
                  <div className="peer-preview-info">
                    <strong>{fullName}</strong>
                    <small>
                      {mentor.department || 'Department not set'}
                      {mentor.academic_year ? ` · Year ${mentor.academic_year}` : ''}
                    </small>
                    <div className="skill-row">
                      {teaches.slice(0, 3).map((skill) => (
                        <SkillTag key={skill.id} name={skill.skill_name} type={skill.type} />
                      ))}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
