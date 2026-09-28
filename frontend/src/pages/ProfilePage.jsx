import { useEffect, useRef, useState } from 'react';
import Avatar from '../components/Avatar';
import Button from '../components/Button';
import SkillTag from '../components/SkillTag';
import { addSkill, deleteSkill, getMySkills } from '../api/skills';
import { getMyProfile, updateMyProfile } from '../api/profile';
import { getReceivedRequests } from '../api/requests';
import { useAuth } from '../context/useAuth';
import { changePassword } from '../api/auth';
import { useAlerts } from '../context/useAlerts';

function AddSkillControl({ type, onAdd }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [level, setLevel] = useState('BEGINNER');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      await onAdd({ skill: name.trim(), type, level: type === 'CAN_TEACH' ? level : '' });
      setName('');
      setOpen(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) {
    return (
      <Button type="button" variant="primary" className="skill-add-button" onClick={() => setOpen(true)}>
        Add a skill
      </Button>
    );
  }

  return (
    <form className="skill-add-panel" onSubmit={submit}>
      <input
        autoFocus
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Skill name"
        aria-label="Skill name"
      />
      {type === 'CAN_TEACH' && (
        <select
          value={level}
          onChange={(event) => setLevel(event.target.value)}
          aria-label="Teaching level"
        >
          <option value="BEGINNER">Beginner</option>
          <option value="INTERMEDIATE">Intermediate</option>
          <option value="ADVANCED">Advanced</option>
        </select>
      )}
      <Button type="submit" variant="primary" disabled={submitting}>
        {submitting ? 'Adding...' : 'Add'}
      </Button>
      <Button type="button" variant="outline" onClick={() => { setOpen(false); setError(''); }}>
        Cancel
      </Button>
      {error && <p className="form-error">{error}</p>}
    </form>
  );
}

function SkillManager({ title, caption, skills, type, lockedSkills, onAdd, onRemove }) {
  return (
    <section className="skill-manager">
      <div className="skill-manager-header">
        <div>
          <h3>{title}</h3>
          <p>{caption}</p>
        </div>
        <AddSkillControl type={type} onAdd={onAdd} />
      </div>
      <div className="skill-chip-list">
        {skills.length === 0 && <p className="muted-copy">Nothing listed yet.</p>}
        {skills.map((skill) => {
          const locked = type === 'CAN_TEACH' && lockedSkills.has(skill.skill_name.toLowerCase());
          return (
            <SkillTag
              key={skill.id}
              name={skill.skill_name}
              type={skill.type}
              level={skill.level}
              locked={locked}
              onRemove={() => onRemove(skill.id)}
            />
          );
        })}
      </div>
      {type === 'CAN_TEACH' && (
        <p className="skill-lock-note">
          A teaching skill stays locked while a learner has a pending request or an upcoming session for it.
        </p>
      )}
    </section>
  );
}

function PasswordPanel() {
  const { showAlert } = useAlerts();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (newPassword !== confirmation) {
      setError('The new passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await changePassword({ current_password: currentPassword, new_password: newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmation('');
      showAlert('Your password has been changed.', 'success');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="account-settings password-settings">
      <div>
        <h3>Change password</h3>
        <p>Confirm your current password before choosing a new one.</p>
      </div>
      <form onSubmit={submit}>
        <div className="password-grid">
          <div className="field">
            <label htmlFor="current-password">Current password</label>
            <input
              id="current-password"
              type="password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              required
              autoComplete="current-password"
            />
          </div>
          <div className="field">
            <label htmlFor="profile-new-password">New password</label>
            <input
              id="profile-new-password"
              type="password"
              minLength="8"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              required
              autoComplete="new-password"
            />
          </div>
          <div className="field">
            <label htmlFor="profile-confirm-password">Confirm new password</label>
            <input
              id="profile-confirm-password"
              type="password"
              minLength="8"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              required
              autoComplete="new-password"
            />
          </div>
        </div>
        {error && <p className="form-error">{error}</p>}
        <Button type="submit" variant="outline" disabled={submitting}>
          {submitting ? 'Changing...' : 'Change password'}
        </Button>
      </form>
    </section>
  );
}

export default function ProfilePage() {
  const { refreshProfile } = useAuth();
  const { showAlert } = useAlerts();
  const fileInputRef = useRef(null);
  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [lockedSkills, setLockedSkills] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState({ first_name: '', last_name: '', bio: '', department: '', academic_year: '' });
  const [avatarFile, setAvatarFile] = useState(null); // null, File, or 'REMOVE'
  const [avatarPreview, setAvatarPreview] = useState(undefined);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [skillError, setSkillError] = useState('');

  async function refreshSkills() {
    const [skillList, received] = await Promise.all([getMySkills(), getReceivedRequests()]);
    setSkills(skillList);
    setLockedSkills(new Set(received.filter((item) => item.status === 'PENDING').map((item) => item.skill_name.toLowerCase())));
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const p = await getMyProfile();
        if (cancelled) return;
        setProfile(p);
        setForm({
          first_name: p.first_name || '',
          last_name: p.last_name || '',
          bio: p.bio || '',
          department: p.department || '',
          academic_year: p.academic_year || '',
        });
        await refreshSkills();
      } catch (err) {
        if (!cancelled) setLoadError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  function updateField(field) {
    return (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  }

  function handleFileSelect(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setSaveError('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setSaveError('Image file must be under 5MB.');
      return;
    }
    setSaveError('');
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  }

  function handleRemoveAvatar() {
    setAvatarFile('REMOVE');
    setAvatarPreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleSave() {
    setSaving(true);
    setSaveError('');
    setSaved(false);
    try {
      let updated;
      if (avatarFile) {
        const formData = new FormData();
        formData.append('first_name', form.first_name);
        formData.append('last_name', form.last_name);
        formData.append('department', form.department);
        if (form.academic_year) formData.append('academic_year', form.academic_year);
        formData.append('bio', form.bio);
        if (avatarFile === 'REMOVE') {
          formData.append('avatar', '');
        } else if (avatarFile instanceof File) {
          formData.append('avatar', avatarFile);
        }
        updated = await updateMyProfile(formData);
      } else {
        updated = await updateMyProfile({
          ...form,
          academic_year: form.academic_year ? Number(form.academic_year) : null,
        });
      }
      setProfile(updated);
      setAvatarFile(null);
      setAvatarPreview(undefined);
      await refreshProfile();
      setSaved(true);
      showAlert('Profile saved.', 'success');
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleAddSkill(payload) {
    setSkillError('');
    await addSkill(payload);
    await refreshSkills();
    showAlert('Skill added to your profile.', 'success');
  }

  async function handleRemoveSkill(id) {
    setSkillError('');
    try {
      await deleteSkill(id);
      await refreshSkills();
      showAlert('Skill removed from your profile.', 'info');
    } catch (err) {
      setSkillError(err.message);
    }
  }

  if (loading) return <div className="page-wrap"><div className="empty-state">Loading your profile...</div></div>;
  if (loadError) return <div className="page-wrap"><div className="empty-state">{loadError}</div></div>;

  const teaches = skills.filter((skill) => skill.type === 'CAN_TEACH');
  const learns = skills.filter((skill) => skill.type === 'WANT_TO_LEARN');
  const displayName = `${form.first_name} ${form.last_name}`.trim() || profile.username;
  const currentAvatarSrc = avatarPreview !== undefined ? avatarPreview : profile.avatar;

  return (
    <div className="page-wrap">
      <div className="inner-header">
        <div>
          <div className="eyebrow">Your profile</div>
          <h1>My profile</h1>
          <p>Keep your details current so peers can find the right person.</p>
        </div>
        <Button variant="primary" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : saved ? 'Saved' : 'Save changes'}
        </Button>
      </div>

      {saveError && <p className="form-error">{saveError}</p>}

      <section className="page-card">
        <div className="profile-settings">
          <aside className="profile-side">
            <div className="profile-avatar-upload-wrap">
              <Avatar name={displayName} src={currentAvatarSrc} size="xl" />
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept="image/png, image/jpeg, image/webp, image/gif"
                style={{ display: 'none' }}
              />
              <div className="avatar-upload-actions">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Change photo
                </Button>
                {currentAvatarSrc && (
                  <button
                    type="button"
                    className="avatar-remove-btn"
                    onClick={handleRemoveAvatar}
                    title="Remove photo"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
            <h2>{displayName}</h2>
            <p>
              {profile.username}
              <br />
              {form.department || 'Department not set'}
              {form.academic_year ? ` · Year ${form.academic_year}` : ''}
            </p>
          </aside>

          <div className="profile-form">
            <div className="profile-form-grid">
              <div className="field">
                <label htmlFor="first-name">First name</label>
                <input id="first-name" value={form.first_name} onChange={updateField('first_name')} />
              </div>
              <div className="field">
                <label htmlFor="last-name">Last name</label>
                <input id="last-name" value={form.last_name} onChange={updateField('last_name')} />
              </div>
            </div>
            <div className="profile-form-grid">
              <div className="field">
                <label htmlFor="department">Department</label>
                <input
                  id="department"
                  value={form.department}
                  onChange={updateField('department')}
                  placeholder="e.g. CSE"
                />
              </div>
              <div className="field">
                <label htmlFor="academic-year">Academic year</label>
                <select
                  id="academic-year"
                  value={form.academic_year}
                  onChange={updateField('academic_year')}
                >
                  <option value="">Not set</option>
                  {[1, 2, 3, 4].map((year) => (
                    <option key={year} value={year}>
                      Year {year}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="field">
              <label htmlFor="bio">Short introduction</label>
              <textarea
                id="bio"
                value={form.bio}
                onChange={updateField('bio')}
                placeholder="Tell peers what you enjoy learning or teaching."
              />
            </div>
            <section className="account-settings">
              <div>
                <h3>Account email</h3>
                <p>Your college email is private and is only shown here.</p>
              </div>
              <strong>{profile.email}</strong>
            </section>
            {skillError && <p className="form-error">{skillError}</p>}
            <SkillManager
              title="Skills I can teach"
              caption="These are discoverable by other students."
              skills={teaches}
              type="CAN_TEACH"
              lockedSkills={lockedSkills}
              onAdd={handleAddSkill}
              onRemove={handleRemoveSkill}
            />
            <SkillManager
              title="Skills I want to learn"
              caption="Keep a list of what you are working toward."
              skills={learns}
              type="WANT_TO_LEARN"
              lockedSkills={lockedSkills}
              onAdd={handleAddSkill}
              onRemove={handleRemoveSkill}
            />
            <PasswordPanel />
          </div>
        </div>
      </section>
    </div>
  );
}
