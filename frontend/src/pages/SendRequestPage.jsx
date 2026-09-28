import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Avatar from '../components/Avatar';
import Button from '../components/Button';
import SkillTag from '../components/SkillTag';
import { getPublicProfile } from '../api/profile';
import { sendRequest } from '../api/requests';

const durations = [30, 60, 90, 120];

function getFullName(userObj) {
  if (!userObj) return '';
  const first = userObj.first_name || '';
  const last = userObj.last_name || '';
  const combined = `${first} ${last}`.trim();
  return combined || userObj.username || 'Peer';
}

export default function SendRequestPage() {
  const { mentorId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [mentor, setMentor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [skill, setSkill] = useState('');
  const [duration, setDuration] = useState(60);
  const [message, setMessage] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getPublicProfile(mentorId);
        if (cancelled) return;
        setMentor(data);
        const firstTeach = data.skills.find((s) => s.type === 'CAN_TEACH');
        const requestedSkill = searchParams.get('skill');
        const matchingSkill = data.skills.find((s) => s.type === 'CAN_TEACH' && s.skill_name === requestedSkill);
        if (matchingSkill || firstTeach) setSkill((matchingSkill || firstTeach).skill_name);
      } catch (err) {
        if (!cancelled) setLoadError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [mentorId, searchParams]);

  if (loading) return <div className="page-wrap"><div className="empty-state">Loading...</div></div>;
  if (loadError) return <div className="page-wrap"><div className="empty-state">{loadError}</div></div>;
  if (!mentor) return <div className="page-wrap"><div className="empty-state">Profile not found.</div></div>;

  const teachSkills = mentor.skills.filter((s) => s.type === 'CAN_TEACH');
  const fullName = getFullName(mentor);
  const displayName = mentor.first_name || mentor.username;

  if (sent) {
    return (
      <div className="page-wrap">
        <div className="success-state">
          <div className="success-mark">✓</div>
          <h1>Request sent.</h1>
          <p>{fullName} will review your request and let you know when the connection is confirmed.</p>
          <Button variant="primary" onClick={() => navigate('/requests?tab=sent')}>View sent request</Button>
        </div>
      </div>
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');
    setSubmitting(true);
    try {
      await sendRequest({
        mentor: mentor.id,
        skill,
        message,
        preferred_duration_minutes: duration,
        preferred_date: date,
        preferred_location: location,
      });
      setSent(true);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-wrap">
      <Link className="back-link" to={`/profile/${mentor.id}`}>← Back to {displayName}'s profile</Link>
      <div className="form-layout">
        <form className="page-card form-card" onSubmit={handleSubmit}>
          <div className="eyebrow">Start a new connection</div>
          <h2>Learn with {displayName}</h2>
          <p>Share a little context so they can understand what would make the session useful for you.</p>

          <div className="field">
            <label htmlFor="skill">I want to learn</label>
            <select id="skill" value={skill} onChange={(event) => setSkill(event.target.value)}>
              {teachSkills.map((item) => <option key={item.id} value={item.skill_name}>{item.skill_name}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Session length</label>
            <div className="duration-grid">
              {durations.map((item) => (
                <button type="button" key={item} className={`duration-button ${duration === item ? 'active' : ''}`} onClick={() => setDuration(item)}>
                  {item} min
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <label htmlFor="message">What would you like help with?</label>
            <textarea
              id="message"
              required
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="I would love to understand..."
            />
          </div>
          <div className="field">
            <label htmlFor="date">Preferred date</label>
            <input
              id="date"
              type="date"
              required
              value={date}
              onChange={(event) => setDate(event.target.value)}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
          <div className="field">
            <label htmlFor="location">Preferred location or online option <span className="optional-label">Optional</span></label>
            <input id="location" value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Library, Google Meet, or discuss in messages" />
          </div>
          {submitError && <p className="form-error">{submitError}</p>}
          <div className="form-actions">
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Sending...' : 'Send request ↗'}
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
          </div>
        </form>
        <aside className="page-card mentor-summary">
          <div className="summary-title">You are connecting with</div>
          <Avatar name={fullName} src={mentor.avatar} size="lg" showOnline={true} />
          <div className="summary-name">{fullName}</div>
          <div className="summary-meta">
            {mentor.department || 'No department set'}
            {mentor.academic_year ? ` · Year ${mentor.academic_year}` : ''}
          </div>
          <p className="summary-bio">{mentor.bio}</p>
          <div className="skill-row">
            {teachSkills.map((item) => <SkillTag key={item.id} name={item.skill_name} type={item.type} />)}
          </div>
          <p className="muted-copy">Your location preference is only a suggestion. The mentor confirms the final place or meeting link when accepting.</p>
        </aside>
      </div>
    </div>
  );
}
