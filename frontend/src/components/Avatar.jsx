import { useMemo, useState } from 'react';
import { getMediaUrl } from '../api/client';

// Palette of deterministic rich gradient pairs
const GRADIENTS = [
  'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)', // Indigo to Violet
  'linear-gradient(135deg, #0284c7 0%, #06b6d4 100%)', // Sky to Cyan
  'linear-gradient(135deg, #059669 0%, #10b981 100%)', // Emerald to Teal
  'linear-gradient(135deg, #d97706 0%, #f59e0b 100%)', // Amber to Yellow
  'linear-gradient(135deg, #e11d48 0%, #f43f5e 100%)', // Rose to Pink
  'linear-gradient(135deg, #7c3aed 0%, #c026d3 100%)', // Violet to Fuchsia
  'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)', // Royal Blue
  'linear-gradient(135deg, #0d9488 0%, #14b8a6 100%)', // Teal to Cyan
];

function getInitials(name) {
  if (!name || typeof name !== 'string') return '??';
  const trimmed = name.trim();
  if (!trimmed) return '??';

  const parts = trimmed.split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return trimmed.slice(0, 2).toUpperCase();
}

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export default function Avatar({ name, src, size = 'md', className = '', showOnline = false }) {
  const [imgError, setImgError] = useState(false);
  const initials = useMemo(() => getInitials(name), [name]);

  const background = useMemo(() => {
    if (!name) return GRADIENTS[0];
    const index = hashString(name) % GRADIENTS.length;
    return GRADIENTS[index];
  }, [name]);

  const sizes = {
    xs: 'avatar-xs',
    sm: 'avatar-sm',
    md: 'avatar-md',
    lg: 'avatar-lg',
    xl: 'avatar-xl',
  };

  const sizeClass = sizes[size] || sizes.md;
  const resolvedSrc = src && !imgError ? getMediaUrl(src) : null;

  return (
    <div
      className={`avatar-container ${className}`}
      style={{ position: 'relative', display: 'inline-flex' }}
    >
      <div
        className={`avatar ${sizeClass} ${resolvedSrc ? 'has-image' : ''}`}
        style={{ background: resolvedSrc ? 'var(--bg-muted)' : background }}
        aria-label={name || 'User Avatar'}
      >
        {resolvedSrc ? (
          <img
            src={resolvedSrc}
            alt={name || 'Avatar'}
            className="avatar-img"
            onError={() => setImgError(true)}
          />
        ) : (
          <span className="avatar-text">{initials}</span>
        )}
      </div>
      {showOnline && <span className="avatar-status-dot" title="Online" />}
    </div>
  );
}
