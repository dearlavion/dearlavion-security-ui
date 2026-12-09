import { useState } from 'react';
import { useAssignRole, usePromote } from '../lib/queries';
import type { ManagedUser } from '../lib/types';
import { fullName } from './Badges';
import { Overlay } from './Overlay';
import { RoleSelect } from './RoleSelect';

interface Props {
  customer: string;
  user: ManagedUser;
  /** `promote` makes a normal user an administrator; `change` gives an administrator another admin role. */
  mode: 'promote' | 'change';
  onClose: () => void;
}

/** Promote a user by giving them an admin role, or change an administrator's role. Their access follows the role from then on. */
export function RoleOverlay({ customer, user, mode, onClose }: Props) {
  const promoting = mode === 'promote';
  const [roleId, setRoleId] = useState(promoting ? '' : user.role);
  const promote = usePromote();
  const assign = useAssignRole();
  const busy = promote.isPending || assign.isPending;

  const save = () => {
    const v = { customer, username: user.username, roleId };
    if (promoting) promote.mutate(v, { onSuccess: onClose });
    else assign.mutate(v, { onSuccess: onClose });
  };

  return (
    <Overlay eyebrow={customer} title={promoting ? 'Make administrator' : 'Change role'} onClose={onClose}>
      <p className="muted" style={{ marginBottom: 16 }}>{fullName(user)} · {user.email}</p>
      <RoleSelect customer={customer} value={roleId} onChange={setRoleId} accountType="ADMIN" />
      <button type="button" className="btn btn-primary btn-block" onClick={save} disabled={busy || !roleId}>
        {busy ? 'Saving…' : promoting ? 'Make administrator' : 'Save'}
      </button>
    </Overlay>
  );
}
