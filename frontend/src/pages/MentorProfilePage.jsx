import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Avatar from '../components/Avatar';
import Button from '../components/Button';
import RatingStars from '../components/RatingStars';
import SkillTag from '../components/SkillTag';
import { getPublicProfile } from '../api/profile';

function getFullName(userObj) {
  if (!userObj) return '';
  const first = userObj.first_name || '';
  const last = userObj.last_name || '';
  const combined = `${first} ${last}`.trim();
  return combined || userObj.username || 'Peer';
}

export default function MentorProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [mentor, setMentor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getPublicProfile(id);
        if (!cancelled) setMentor(data);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="page-wrap">
        <div className="empty-state">Loading profile...</div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="page-wrap">
        <div className="empty-state">{error}</div>
      </div>
    );
  }
  if (!mentor) {
    return (
      <div className="page-wrap">
        <div className="empty-state">Profile not found.</div>
      </div>
    );
  }

  const teachSkills = mentor.skills.filter((skill) => skill.type === 'CAN_TEACH');
  const learnSkills = mentor.skills.filter((skill) => skill.type === 'WANT_TO_LEARN');
  const fullName = getFullName(mentor);
  const totalRated = mentor.ratings_by_skill?.reduce((total, item) => total + item.rating_count, 0) || 0;

  return (
    <div className="page-wrap">
      <Link className="back-link" to="/discover">
        ← Back to discover directory
      </Link>
      <div className="page-card">
        <div className="profile-hero">
          <Avatar name={fullName} size="xl" showOnline={true} />
          <div className="profile-hero-copy">
            <div className="eyebrow">Campus Mentor · Available for 1-on-1 Sessions</div>
            <h1>{fullName}</h1>
            <p className="profile-hero-meta">
              <strong>{mentor.department || 'General Studies'}</strong>
              {mentor.academic_year ? ` · Year ${mentor.academic_year}` : ''}
            </p>
            {mentor.bio && <p className="profile-hero-bio">{mentor.bio}</p>}
          </div>
          <div className="profile-actions">
            <Button variant="outline" onClick={() => navigate(`/messages/${mentor.id}`)}>
              Message Peer 💬
            </Button>
            {teachSkills.length > 0 ? (
              <Button variant="primary" onClick={() => navigate(`/request/${mentor.id}`)}>
                Request a Session ↗
              </Button>
            ) : (
              <p className="muted-copy">Hasn't listed anything to teach yet.</p>
            )}
          </div>
        </div>

        <div className="details-grid">
          <section className="profile-skill-section">
            <h2>Skills Offered (Can Teach)</h2>
            <div className="skill-row">
              {teachSkills.length === 0 && <p className="muted-copy">Nothing listed yet.</p>}
              {teachSkills.map((skill) => (
                <SkillTag
                  key={skill.id}
                  name={skill.skill_name}
                  type={skill.type}
                  level={skill.level}
                />
              ))}
            </div>
            <p className="muted-copy">
              Choose one of these topics when scheduling a session. Format and location can be agreed in messages.
            </p>
          </section>

          <section className="profile-skill-section">
            <h2>Interests (Wants to Learn)</h2>
            <div className="skill-row">
              {learnSkills.length === 0 && <p className="muted-copy">Nothing listed yet.</p>}
              {learnSkills.map((skill) => (
                <SkillTag key={skill.id} name={skill.skill_name} type={skill.type} />
              ))}
            </div>
          </section>
        </div>
      </div>

      <div className="page-card" style={{ marginTop: 20 }}>
        <div className="section-head">
          <h2>Peer Feedback & Ratings</h2>
          <span className="eyebrow">{totalRated} session{totalRated === 1 ? '' : 's'} rated</span>
        </div>
        {(!mentor.ratings_by_skill || mentor.ratings_by_skill.length === 0) && (
          <p className="muted-copy">No ratings received yet. Be the first to learn with this peer!</p>
        )}
        {mentor.ratings_by_skill?.map((rating) => (
          <div className="rating-row" key={rating.session__request__skill__name}>
            <span className="rating-skill-name">{rating.session__request__skill__name}</span>
            <RatingStars rating={rating.average_rating} count={rating.rating_count} />
          </div>
        ))}
      </div>
    </div>
  );
}
