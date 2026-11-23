import type { ApprovalStatus, ManagedUser } from '../lib/types';

const STATUS: Record<ApprovalStatus, { label: string; cls: string }> = {
  PENDING: { label: 'Pending', cls: 'badge-marigold' },
  APPROVED: { label: 'Approved', cls: 'badge-green' },
  REJECTED: { label: 'Rejected', cls: 'badge-pink' },
};

export function StatusBadge({ status }: { status: ApprovalStatus }) {
  const s = STATUS[status];
  return <span className={`badge ${s.cls}`}>{s.label}</span>;
}

/** The role a user holds. Accounts that predate roles have none and keep their old access. */
export function RoleBadge({ user }: { user: ManagedUser }) {
  if (!user.roleName) return <span className="muted">No role</span>;
  return <span className="badge badge-lavender">{user.roleName}</span>;
}

/** A few permission keys, then "+n". */
export function PermissionChips({ keys, max = 3 }: { keys: string[]; max?: number }) {
  if (keys.length === 0) return <span className="muted">No permissions</span>;
  return (
    <span className="row" style={{ gap: 4 }}>
      {keys.slice(0, max).map((k) => <span key={k} className="badge">{k}</span>)}
      {keys.length > max && <span className="muted">+{keys.length - max}</span>}
    </span>
  );
}

export const fullName = (u: ManagedUser) => [u.firstname, u.lastname].filter(Boolean).join(' ') || u.username;
