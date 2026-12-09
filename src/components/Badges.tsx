import type { ManagedUser } from '../lib/types';

/** The role a user holds. */
export function RoleBadge({ user }: { user: ManagedUser }) {
  return <span className="badge badge-lavender">{user.role}</span>;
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
