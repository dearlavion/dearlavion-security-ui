import { useState } from 'react';
import { usePermissions, useAssignRole, useResendInvite, useRoles, useSetActive, useSetPermissions } from '../lib/queries';
import type { ManagedUser } from '../lib/types';
import { MultiDropdown } from './MultiDropdown';
import { Overlay } from './Overlay';
import { RoleSelect } from './RoleSelect';

/** Looks fixed, not editable: dimmed, no focus ring (the pointer comes from the global read-only rule). */
const READ_ONLY = { opacity: 0.7, outline: 'none', borderColor: 'transparent' } as const;

const same = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

/** Change a user's role, which of the role's permissions they have, and whether they can sign in. A new role starts with none ticked. */
export function EditUserFields({ customer, user, onSaved }: { customer: string; user: ManagedUser; onSaved?: () => void }) {
  // What they have now: the narrowing, or everything their role gives.
  const current = user.ownPermissions ?? user.permissions;
  const [roleId, setRoleId] = useState(user.role);
  const [permissions, setPermissions] = useState(current);
  const [active, setActive] = useState(user.active);
  const { data: catalog } = usePermissions({ customer, q: '', page: 1, size: 100 });
  const { data: roles } = useRoles({ customer, q: '', page: 1, size: 100 });
  const assign = useAssignRole();
  const setOwn = useSetPermissions();
  const setUserActive = useSetActive();
  const resend = useResendInvite();
  const busy = assign.isPending || setOwn.isPending || setUserActive.isPending;
  const roleChanged = roleId !== user.role;
  const changed = roleChanged || active !== user.active || !same(permissions, current);
  // Only what the chosen role gives; ALL means every permission open to the customer.
  const chosen = roles?.items.find((r) => r.id === roleId);
  const options = !chosen ? current : chosen.permissions.includes('ALL') ? (catalog?.items ?? []).map((p) => p.id) : chosen.permissions;

  // Another role has other permissions, so the field starts empty; going back to their own role puts theirs back.
  const pickRole = (id: string) => {
    setRoleId(id);
    setPermissions(id === user.role ? current : []);
  };

  const save = async () => {
    const who = { customer, username: user.username };
    try {
      if (roleChanged) await assign.mutateAsync({ ...who, roleId });
      if (roleChanged || !same(permissions, current)) await setOwn.mutateAsync({ ...who, permissions });
      if (active !== user.active) await setUserActive.mutateAsync({ ...who, active });
      onSaved?.();
    } catch {
      // the mutation already showed the error
    }
  };

  return (
    <>
      <div className="form-field">
        <label htmlFor="edit-username">Username</label>
        <input id="edit-username" value={user.username} readOnly aria-readonly="true" tabIndex={-1} style={READ_ONLY} />
      </div>
      <div className="form-field">
        <label htmlFor="edit-email">Email</label>
        <input id="edit-email" value={user.email} readOnly aria-readonly="true" tabIndex={-1} style={READ_ONLY} />
      </div>
      <RoleSelect customer={customer} value={roleId} onChange={pickRole} showPermissions={false} />
      <MultiDropdown id="user-permissions" label="Permissions" options={options} value={permissions} onChange={setPermissions} />
      <label className="row" style={{ gap: 10, flexWrap: 'nowrap', alignItems: 'center', padding: '12px 14px', border: '1px solid var(--line, #eadfd2)', borderRadius: 12, marginBottom: 20, cursor: 'pointer' }}>
        <input type="checkbox" style={{ width: 18, height: 18, flex: 'none', margin: 0 }} checked={active} onChange={(e) => setActive(e.target.checked)} />
        <strong>Active</strong>
      </label>
      {user.pending && (
        <button type="button" className="btn btn-soft btn-block" style={{ marginBottom: 10 }} disabled={resend.isPending}
          onClick={() => resend.mutate({ customer, username: user.username })}>
          {resend.isPending ? 'Sending…' : 'Resend invitation'}
        </button>
      )}
      <button type="button" className="btn btn-primary btn-block" onClick={save} disabled={busy || !roleId || permissions.length === 0 || !changed}>
        {busy ? 'Saving…' : 'Save'}
      </button>
    </>
  );
}

/** The same fields in a dialog, for the users table. */
export function EditUserOverlay({ customer, user, onClose }: { customer: string; user: ManagedUser; onClose: () => void }) {
  return (
    <Overlay eyebrow={customer} title="Edit user" onClose={onClose}>
      <EditUserFields customer={customer} user={user} onSaved={onClose} />
    </Overlay>
  );
}
