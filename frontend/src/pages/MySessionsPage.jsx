import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import Avatar from '../components/Avatar';
import Button from '../components/Button';
import {
  cancelSession,
  completeSession,
  deleteSessionImage,
  getMySessions,
  rateSession,
  uploadSessionImage,
} from '../api/sessions';
import { getMediaUrl } from '../api/client';
import { useAuth } from '../context/useAuth';
import { useAlerts } from '../context/useAlerts';

function statusLabel(status) {
  return { UPCOMING: 'Confirmed', COMPLETED: 'Completed', CANCELLED: 'Cancelled' }[status] || status;
}

function dateParts(value) {
  const date = new Date(`${value}T12:00:00`);
  return {
    month: date.toLocaleDateString('en-US', { month: 'short' }),
    day: String(date.getDate()).padStart(2, '0'),
    weekday: date.toLocaleDateString('en-US', { weekday: 'short' }),
  };
}

function formatDate(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function RatingForm({ session, onRate, ratingBusy }) {
  const [stars, setStars] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      await onRate(session.id, { stars, comment });
    } catch (err) {
      setError(err.message);
    }
  }

  if (session.rating) {
    return (
      <div className="rating-summary">
        <div className="rating-stars-readonly" aria-label={`${session.rating.stars} out of 5 stars`}>
          {'★'.repeat(session.rating.stars)}
          {'☆'.repeat(5 - session.rating.stars)}
        </div>
        <strong>Your rating</strong>
        {session.rating.comment && <p>{session.rating.comment}</p>}
      </div>
    );
  }

  return (
    <form className="rating-form" onSubmit={submit}>
      <div className="rating-form-heading">
        <div>
          <span className="eyebrow">Completed session</span>
          <strong>Rate this session</strong>
        </div>
        <span className="rating-helper">Your feedback helps this peer build trust.</span>
      </div>
      <div className="star-picker" aria-label="Choose a rating">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            type="button"
            key={value}
            className={value <= stars ? 'selected' : ''}
            onClick={() => setStars(value)}
            aria-label={`${value} star${value === 1 ? '' : 's'}`}
          >
            ★
          </button>
        ))}
      </div>
      <input
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        placeholder="Optional feedback for this session"
        maxLength="1000"
      />
      {error && <p className="form-error">{error}</p>}
      <Button type="submit" variant="primary" disabled={ratingBusy}>
        {ratingBusy ? 'Submitting...' : 'Submit rating'}
      </Button>
    </form>
  );
}

function SessionPhotoUploader({ sessionId, onUploaded, onCancel }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  function handleFileChange(e) {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (!selected.type.startsWith('image/')) {
      setError('Please select an image file (PNG, JPG, GIF, WebP).');
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      setError('Image must be under 10MB.');
      return;
    }
    setError('');
    setFile(selected);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(selected);
  }

  async function handleUpload(e) {
    e.preventDefault();
    if (!file) {
      setError('Please select an image to upload.');
      return;
    }
    setUploading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('image', file);
      if (caption.trim()) {
        formData.append('caption', caption.trim());
      }
      const newImage = await uploadSessionImage(sessionId, formData);
      onUploaded(newImage);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <form className="session-upload-panel" onSubmit={handleUpload}>
      <div className="upload-panel-header">
        <strong>📸 Add Session Photo or Proof of Work</strong>
        <p>Upload a screenshot, whiteboard diagram, or code photo from this session for your shared history.</p>
      </div>

      <div className="upload-dropzone" onClick={() => fileInputRef.current?.click()}>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
        {preview ? (
          <div className="dropzone-preview-wrap">
            <img src={preview} alt="Upload preview" className="dropzone-preview-img" />
            <button
              type="button"
              className="dropzone-clear-btn"
              onClick={(e) => {
                e.stopPropagation();
                setFile(null);
                setPreview(null);
              }}
            >
              ✕ Change
            </button>
          </div>
        ) : (
          <div className="dropzone-prompt">
            <span className="dropzone-icon">🖼️</span>
            <strong>Click to browse photo</strong>
            <small>Supports PNG, JPG, GIF, WebP up to 10MB</small>
          </div>
        )}
      </div>

      <div className="field">
        <label htmlFor="photo-caption">Caption or Walkthrough Note (Optional)</label>
        <input
          id="photo-caption"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="e.g. Worked through Dijkstra's shortest path algorithm implementation"
          maxLength={255}
        />
      </div>

      {error && <p className="form-error">{error}</p>}

      <div className="upload-actions">
        <Button type="submit" variant="primary" disabled={uploading || !file}>
          {uploading ? 'Uploading Photo...' : 'Upload Photo ↗'}
        </Button>
        <Button type="button" variant="outline" disabled={uploading} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function SessionDetails({
  session,
  isLearner,
  onRate,
  ratingBusy,
  onImageAdded,
  onImageDeleted,
  onOpenLightbox,
}) {
  const [showUploader, setShowUploader] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const images = session.images || [];

  async function handleDeleteImage(imageId) {
    if (!window.confirm('Are you sure you want to delete this session photo?')) return;
    setDeletingId(imageId);
    try {
      await deleteSessionImage(imageId);
      onImageDeleted(session.id, imageId);
    } catch (err) {
      alert(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="session-details">
      <div className="session-details-grid">
        <div>
          <span>When</span>
          <strong>{session.scheduled_date} at {session.scheduled_time.slice(0, 5)}</strong>
        </div>
        <div>
          <span>Format</span>
          <strong>{session.mode.replace('_', ' ').toLowerCase()}</strong>
        </div>
        <div>
          <span>Location or link</span>
          <strong>{session.location_or_link || 'Not specified'}</strong>
        </div>
        <div>
          <span>Requested duration</span>
          <strong>{session.preferred_duration_minutes} minutes</strong>
        </div>
      </div>

      <div className="session-note">
        <span>Request note</span>
        <p>{session.request_message}</p>
        {session.preferred_location && (
          <small>Original location preference: {session.preferred_location}</small>
        )}
      </div>

      {/* Session Photos & Highlights Showcase */}
      <div className="session-photos-section">
        <div className="session-photos-header">
          <div>
            <strong>📸 Session Photos & Proof ({images.length})</strong>
            <p className="muted-copy">Photos and visual notes shared by mentor and learner for this session.</p>
          </div>
          {!showUploader && (
            <button
              className="button outline sm photo-upload-trigger-btn"
              onClick={() => setShowUploader(true)}
            >
              + Add Photo
            </button>
          )}
        </div>

        {showUploader && (
          <SessionPhotoUploader
            sessionId={session.id}
            onUploaded={(newImg) => {
              setShowUploader(false);
              onImageAdded(session.id, newImg);
            }}
            onCancel={() => setShowUploader(false)}
          />
        )}

        {images.length === 0 && !showUploader ? (
          <div className="session-photos-empty">
            <span>📷</span>
            <p>No photos uploaded for this session yet.</p>
            <button className="text-button" onClick={() => setShowUploader(true)}>
              Upload the first session photo or whiteboard proof
            </button>
          </div>
        ) : (
          <div className="session-photo-grid">
            {images.map((img) => (
              <div key={img.id} className="session-photo-card">
                <div
                  className="session-photo-thumb-wrap"
                  onClick={() => onOpenLightbox(img, session)}
                >
                  <img
                    src={getMediaUrl(img.image)}
                    alt={img.caption || 'Session photo'}
                    className="session-photo-thumb"
                    loading="lazy"
                  />
                  <div className="photo-hover-overlay">
                    <span>🔍 View</span>
                  </div>
                </div>
                <div className="session-photo-meta">
                  <div className="photo-author-row">
                    <Avatar
                      name={img.uploaded_by_username}
                      src={img.uploaded_by_avatar}
                      size="xs"
                    />
                    <span className="photo-author-name">{img.uploaded_by_username}</span>
                    <span className="photo-time">{formatDate(img.created_at)}</span>
                  </div>
                  {img.caption && <p className="photo-caption">{img.caption}</p>}
                  {img.can_delete && (
                    <button
                      className="photo-delete-btn"
                      disabled={deletingId === img.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteImage(img.id);
                      }}
                      title="Delete photo"
                    >
                      {deletingId === img.id ? 'Deleting...' : '🗑️ Delete'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {session.status === 'COMPLETED' && isLearner && (
        <RatingForm session={session} onRate={onRate} ratingBusy={ratingBusy} />
      )}
      {session.status === 'COMPLETED' && !isLearner && session.rating && (
        <div className="rating-summary">
          <div className="rating-stars-readonly">
            {'★'.repeat(session.rating.stars)}
            {'☆'.repeat(5 - session.rating.stars)}
          </div>
          <strong>Rating received</strong>
          {session.rating.comment && <p>{session.rating.comment}</p>}
        </div>
      )}
    </div>
  );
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
  const [lightboxData, setLightboxData] = useState(null);

  async function load() {
    setLoading(true);
    setError('');
    try {
      setSessions(await getMySessions());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const visible = sessions.filter((session) =>
    tab === 'UPCOMING' ? session.status === 'UPCOMING' : session.status !== 'UPCOMING'
  );

  async function update(id, action) {
    setBusyId(id);
    setError('');
    try {
      const updated = action === 'complete' ? await completeSession(id) : await cancelSession(id);
      setSessions((items) => items.map((item) => (item.id === id ? updated : item)));
      setOpenSession(id);
      showAlert(
        action === 'complete'
          ? 'Session marked complete. Both mentor and learner can now upload photos and rate.'
          : 'Session cancelled. Both people can still view the details.',
        action === 'complete' ? 'success' : 'warning'
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function submitRating(id, payload) {
    setBusyId(id);
    try {
      await rateSession(id, payload);
      await load();
      showAlert('Rating submitted. Thank you for the feedback.', 'success');
    } finally {
      setBusyId(null);
    }
  }

  function handleImageAdded(sessionId, newImage) {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        const existing = s.images || [];
        return { ...s, images: [newImage, ...existing] };
      })
    );
    showAlert('Session photo uploaded successfully!', 'success');
  }

  function handleImageDeleted(sessionId, imageId) {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        return { ...s, images: (s.images || []).filter((img) => img.id !== imageId) };
      })
    );
    showAlert('Photo removed.', 'info');
  }

  return (
    <div className="page-wrap">
      <div className="inner-header">
        <div>
          <div className="eyebrow">Your learning calendar</div>
          <h1>Sessions</h1>
          <p>Every confirmed, completed, and cancelled session is kept here with photos, details, and feedback.</p>
        </div>
        <Link className="button primary" to="/discover">
          Find a peer
        </Link>
      </div>

      <div className="tabs">
        <button
          className={`tab ${tab === 'UPCOMING' ? 'active' : ''}`}
          onClick={() => setTab('UPCOMING')}
        >
          Upcoming <span className="rating-count">· {sessions.filter((item) => item.status === 'UPCOMING').length}</span>
        </button>
        <button
          className={`tab ${tab === 'PAST' ? 'active' : ''}`}
          onClick={() => setTab('PAST')}
        >
          Completed and cancelled
        </button>
      </div>

      {error && <p className="form-error">{error}</p>}

      <section className="page-card session-list">
        {loading ? (
          <div className="empty-state">Loading sessions...</div>
        ) : visible.length === 0 ? (
          <div className="empty-state">Nothing here yet.</div>
        ) : (
          visible.map((session) => {
            const date = dateParts(session.scheduled_date);
            const isLearner = session.learner_id === user?.id;
            const person = isLearner ? session.mentor_username : session.learner_username;
            const personAvatar = isLearner ? session.mentor_avatar : session.learner_avatar;
            const isOpen = openSession === session.id;
            const photoCount = session.images?.length || 0;

            return (
              <article key={session.id} className={`session-entry ${session.status.toLowerCase()}`}>
                <div className="session-row">
                  <div className="session-date-block">
                    <span>{date.month}</span>
                    <strong>{date.day}</strong>
                    <small>{date.weekday}</small>
                  </div>
                  <Avatar name={person} src={personAvatar} size="md" />
                  <div className="list-copy">
                    <strong>{session.skill_name} with {person}</strong>
                    <p>
                      {session.scheduled_date} · {session.scheduled_time.slice(0, 5)} · {session.mode.replace('_', ' ').toLowerCase()}
                      <br />
                      {session.location_or_link || 'Location not specified'}
                      {photoCount > 0 && (
                        <span className="session-photo-badge" style={{ marginLeft: 8 }}>
                          📷 {photoCount} photo{photoCount === 1 ? '' : 's'}
                        </span>
                      )}
                    </p>
                    <div className="row-actions">
                      <Button
                        variant="outline"
                        onClick={() => setOpenSession(isOpen ? null : session.id)}
                      >
                        {isOpen ? 'Hide details' : 'View details & photos'}
                      </Button>
                      {session.status === 'COMPLETED' && isLearner && !session.rating && (
                        <Button variant="completion" onClick={() => setOpenSession(session.id)}>
                          Rate session
                        </Button>
                      )}
                      {session.status === 'UPCOMING' && (
                        <>
                          <Button
                            variant="completion"
                            disabled={busyId === session.id}
                            onClick={() => update(session.id, 'complete')}
                          >
                            Mark complete
                          </Button>
                          <Button
                            variant="outline"
                            disabled={busyId === session.id}
                            onClick={() => update(session.id, 'cancel')}
                          >
                            Cancel
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                  <span className={`status-badge ${session.status.toLowerCase()}`}>
                    {statusLabel(session.status)}
                  </span>
                </div>

                {isOpen && (
                  <SessionDetails
                    session={session}
                    isLearner={isLearner}
                    onRate={submitRating}
                    ratingBusy={busyId === session.id}
                    onImageAdded={handleImageAdded}
                    onImageDeleted={handleImageDeleted}
                    onOpenLightbox={(img, s) => setLightboxData({ img, session: s })}
                  />
                )}
              </article>
            );
          })
        )}
      </section>

      {/* Fullscreen Lightbox Modal */}
      {lightboxData && (
        <div className="lightbox-overlay" onClick={() => setLightboxData(null)}>
          <div className="lightbox-dialog" onClick={(e) => e.stopPropagation()}>
            <button
              className="lightbox-close"
              onClick={() => setLightboxData(null)}
              aria-label="Close photo preview"
            >
              ✕
            </button>
            <div className="lightbox-image-container">
              <img
                src={getMediaUrl(lightboxData.img.image)}
                alt={lightboxData.img.caption || 'Session photo'}
                className="lightbox-full-img"
              />
            </div>
            <div className="lightbox-footer">
              <div className="lightbox-info">
                <span className="lightbox-badge">{lightboxData.session.skill_name}</span>
                <span className="lightbox-session-date">{formatDate(lightboxData.img.created_at)}</span>
              </div>
              {lightboxData.img.caption && (
                <p className="lightbox-caption">{lightboxData.img.caption}</p>
              )}
              <div className="lightbox-author-meta">
                <Avatar
                  name={lightboxData.img.uploaded_by_username}
                  src={lightboxData.img.uploaded_by_avatar}
                  size="xs"
                />
                <span>Uploaded by <strong>{lightboxData.img.uploaded_by_username}</strong></span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
