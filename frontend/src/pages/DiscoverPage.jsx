import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Avatar from '../components/Avatar';
import RatingStars from '../components/RatingStars';
import SkillTag from '../components/SkillTag';
import { discoverMentors } from '../api/discovery';

function getFullName(userObj) {
  if (!userObj) return '';
  const first = userObj.first_name || '';
  const last = userObj.last_name || '';
  const combined = `${first} ${last}`.trim();
  return combined || userObj.username || 'Peer';
}

export default function DiscoverPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('skill') || '');
  const [department, setDepartment] = useState(searchParams.get('department') || '');
  const [academicYear, setAcademicYear] = useState(searchParams.get('academic_year') || '');
  const [level, setLevel] = useState(searchParams.get('level') || '');
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const delay = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const data = await discoverMentors({ skill: query, department, academicYear, level });
        if (!cancelled) setMentors(data);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(delay);
    };
  }, [query, department, academicYear, level]);

  function applyFilters(event) {
    event.preventDefault();
    const next = {};
    if (query.trim()) next.skill = query.trim();
    if (department.trim()) next.department = department.trim();
    if (academicYear) next.academic_year = academicYear;
    if (level) next.level = level;
    setSearchParams(next);
  }

  function resetFilters() {
    setQuery('');
    setDepartment('');
    setAcademicYear('');
    setLevel('');
    setSearchParams({});
  }

  return (
    <div className="page-wrap">
      <div className="inner-header">
        <div>
          <div className="eyebrow">Peer Discovery</div>
          <h1>Discover Mentors & Skills</h1>
          <p>Connect with classmates offering 1-on-1 tutoring, code reviews, and study sessions.</p>
        </div>
      </div>

      <form className="discover-filters page-card" onSubmit={applyFilters}>
        <div className="field search-field">
          <label htmlFor="discover-search">Search by Skill or Topic</label>
          <input
            id="discover-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="e.g. React, Python, Data Structures, Calculus, UI/UX..."
          />
        </div>
        <div className="field">
          <label htmlFor="discover-department">Department / Major</label>
          <input
            id="discover-department"
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
            placeholder="e.g. CSE, IT, ME"
          />
        </div>
        <div className="field">
          <label htmlFor="discover-year">Academic Year</label>
          <select
            id="discover-year"
            value={academicYear}
            onChange={(event) => setAcademicYear(event.target.value)}
          >
            <option value="">Any Year</option>
            {[1, 2, 3, 4].map((year) => (
              <option key={year} value={year}>
                Year {year}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="discover-level">Teaching Level</label>
          <select
            id="discover-level"
            value={level}
            onChange={(event) => setLevel(event.target.value)}
          >
            <option value="">Any Level</option>
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
          </select>
        </div>
        <div className="discover-filter-actions">
          <button className="button primary" type="submit">
            Apply Filters
          </button>
          <button className="button outline" type="button" onClick={resetFilters}>
            Reset
          </button>
        </div>
      </form>

      {error && <p className="form-error">{error}</p>}

      <section className="discover-results">
        <div className="section-head">
          <h2>{loading ? 'Searching campus mentors...' : `${mentors.length} peer${mentors.length === 1 ? '' : 's'} available`}</h2>
        </div>

        {!loading && mentors.length === 0 && (
          <div className="page-card empty-state">
            <span className="empty-state-icon">🔍</span>
            <p>No mentors match those specific filters.</p>
            <small>Try clearing some filters or searching for another skill.</small>
          </div>
        )}

        <div className="directory-grid">
          {mentors.map((mentor) => {
            const fullName = getFullName(mentor);
            const teaches = mentor.skills.filter((skill) => skill.type === 'CAN_TEACH');
            const rating = mentor.ratings_by_skill?.[0];

            return (
              <Link className="directory-card" key={mentor.id} to={`/profile/${mentor.id}`}>
                <div className="directory-card-top">
                  <Avatar name={fullName} src={mentor.avatar} size="lg" showOnline={true} />
                  <div className="directory-card-head">
                    <strong className="directory-name">{fullName}</strong>
                    <small className="directory-meta">
                      {mentor.department || 'General'}
                      {mentor.academic_year ? ` · Year ${mentor.academic_year}` : ''}
                    </small>
                  </div>
                </div>

                {mentor.bio ? (
                  <p className="directory-bio">{mentor.bio}</p>
                ) : (
                  <p className="directory-bio muted-copy">Ready to collaborate and share knowledge.</p>
                )}

                <div className="directory-skills-container">
                  <span className="directory-skills-label">Offers tutoring in:</span>
                  <div className="skill-row">
                    {teaches.map((skill) => (
                      <SkillTag
                        key={skill.id}
                        name={skill.skill_name}
                        type={skill.type}
                        level={skill.level}
                      />
                    ))}
                  </div>
                </div>

                <div className="directory-card-footer">
                  {rating ? (
                    <RatingStars rating={rating.average_rating} count={rating.rating_count} />
                  ) : (
                    <span className="new-mentor-badge">✨ New Mentor</span>
                  )}
                  <span className="directory-link">View Profile ↗</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
