import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Avatar from '../components/Avatar';
import Button from '../components/Button';
import RatingStars from '../components/RatingStars';
import SkillTag from '../components/SkillTag';
import { getPublicProfile } from '../api/profile';
import { getMentorHighlights } from '../api/sessions';
import { getMediaUrl } from '../api/client';

function getFullName(userObj) {
  if (!userObj) return '';
  const first = userObj.first_name || '';
  const last = userObj.last_name || '';
  const combined = `${first} ${last}`.trim();
  return combined || userObj.username || 'Peer';
}

function formatDate(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function MentorProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [mentor, setMentor] = useState(null);
  const [highlights, setHighlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lightboxImage, setLightboxImage] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const [profileData, highlightsData] = await Promise.all([
          getPublicProfile(id),
          getMentorHighlights(id).catch(() => []),
        ]);
        if (!cancelled) {
          setMentor(profileData);
          setHighlights(highlightsData || []);
        }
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
          <Avatar name={fullName} src={mentor.avatar} size="xl" showOnline={true} />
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

      {/* Session Highlights & Proof of Work Gallery */}
      <section className="page-card session-highlights-section" style={{ marginTop: 20 }}>
        <div className="section-head">
          <div>
            <h2>📸 Session Highlights & Proof of Work</h2>
            <p className="highlights-subtitle">
              Authentic photos uploaded by {mentor.first_name || mentor.username} and learners from completed study sessions.
            </p>
          </div>
          <span className="eyebrow">{highlights.length} photo{highlights.length === 1 ? '' : 's'}</span>
        </div>

        {highlights.length === 0 ? (
          <div className="empty-state highlights-empty">
            <span className="empty-state-icon">📷</span>
            <p>No session photos shared yet.</p>
            <small>Once mentoring sessions are completed, photos and code walkthroughs shared by participants will be showcased here.</small>
          </div>
        ) : (
          <div className="highlights-gallery-grid">
            {highlights.map((item) => (
              <div
                key={item.id}
                className="highlight-card"
                onClick={() => setLightboxImage(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setLightboxImage(item)}
              >
                <div className="highlight-image-wrap">
                  <img
                    src={getMediaUrl(item.image)}
                    alt={item.caption || `${item.skill_name} session`}
                    className="highlight-img"
                    loading="lazy"
                  />
                  <span className="highlight-skill-badge">{item.skill_name}</span>
                </div>
                <div className="highlight-card-body">
                  <div className="highlight-meta-row">
                    <span className="highlight-partner">
                      with <strong>{item.learner_username}</strong>
                    </span>
                    <span className="highlight-date">{formatDate(item.created_at)}</span>
                  </div>
                  {item.caption ? (
                    <p className="highlight-caption">{item.caption}</p>
                  ) : (
                    <p className="highlight-caption muted-copy">Session walkthrough & peer learning</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Ratings and Feedback */}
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

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div className="lightbox-overlay" onClick={() => setLightboxImage(null)}>
          <div className="lightbox-dialog" onClick={(e) => e.stopPropagation()}>
            <button
              className="lightbox-close"
              onClick={() => setLightboxImage(null)}
              aria-label="Close photo preview"
            >
              ✕
            </button>
            <div className="lightbox-image-container">
              <img
                src={getMediaUrl(lightboxImage.image)}
                alt={lightboxImage.caption || 'Session Highlight'}
                className="lightbox-full-img"
              />
            </div>
            <div className="lightbox-footer">
              <div className="lightbox-info">
                <span className="lightbox-badge">{lightboxImage.skill_name}</span>
                <span className="lightbox-session-date">{formatDate(lightboxImage.created_at)}</span>
              </div>
              <p className="lightbox-caption">
                {lightboxImage.caption || 'Peer tutoring session'}
              </p>
              <div className="lightbox-author-meta">
                <span>Learner: <strong>{lightboxImage.learner_username}</strong></span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
