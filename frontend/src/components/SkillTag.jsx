export default function SkillTag({ name, type, level, onRemove, locked = false }) {
  const isTeach = type === 'CAN_TEACH';
  const levelLabel = level ? level.charAt(0) + level.slice(1).toLowerCase() : '';
  return (
    <span className={`skill-tag ${isTeach ? 'teach' : 'learn'}`}>
      <span className="skill-dot" />
      {name}
      {levelLabel && ` · ${levelLabel}`}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="skill-tag-remove"
          aria-label={`Remove ${name}`}
          disabled={locked}
          title={locked ? 'This skill has a pending request and cannot be removed yet.' : `Remove ${name}`}
        >
          ✕
        </button>
      )}
    </span>
  );
}
