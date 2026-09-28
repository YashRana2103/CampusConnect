// The signature motif from the design brief, generalized to drive off
// real backend status values (LearningRequest.Status / Session.Status)
// instead of a demo toggle. Dashed = not yet confirmed, solid = confirmed
// -- state is carried by the line AND the label, not color alone.
const LABELS = {
  PENDING: 'Pending',
  ACCEPTED: 'Confirmed',
  UPCOMING: 'Confirmed',
  COMPLETED: 'Completed',
  REJECTED: 'Declined',
  CANCELLED: 'Cancelled',
};

const CONFIRMED_STATES = ['ACCEPTED', 'UPCOMING', 'COMPLETED'];

export default function ConnectionStatus({ status }) {
  const isConfirmed = CONFIRMED_STATES.includes(status);
  return (
    <div className="flex shrink-0 items-center gap-2">
      <span className="h-2.5 w-2.5 rounded-full border-2 border-primary" />
      <span
        className={
          isConfirmed ? 'h-px w-10 bg-primary' : 'h-px w-10 border-t border-dashed border-neutral'
        }
      />
      {isConfirmed && <span className="h-1.5 w-1.5 rounded-full bg-secondary" />}
      <span className="h-2.5 w-2.5 rounded-full border-2 border-primary" />
      <span className="ml-1 font-body text-xs text-primary">{LABELS[status] || status}</span>
    </div>
  );
}
