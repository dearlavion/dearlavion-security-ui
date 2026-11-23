import { useState } from 'react';
import { useAssignRole, useDecide } from '../lib/queries';
import type { ManagedUser } from '../lib/types';
import { fullName } from './Badges';
import { Overlay } from './Overlay';
import { RoleSelect } from './RoleSelect';

interface Props {
  customer: string;
  user: ManagedUser;
  onClose: () => void;
}

/** Approve an admin request by giving it a role, or change the role of an existing account. Their access follows the role from then on. */
export function RoleOverlay({ customer, user, onClose }: Props) {
  const approving = user.status !== 'APPROVED';
  const [roleId, setRoleId] = useState(user.roleId ?? '');
  const decide = useDecide('Admin approved');
  const assign = useAssignRole();
  const busy = decide.isPending || assign.isPending;

  const save = () => {
    if (approving) decide.mutate({ customer, username: user.username, status: 'APPROVED', roleId }, { onSuccess: onClose });
    else assign.mutate({ customer, username: user.username, roleId }, { onSuccess: onClose });
  };

  return (
    <Overlay eyebrow={customer} title={approving ? 'Approve admin' : 'Change role'} onClose={onClose}>
      <p className="muted" style={{ marginBottom: 16 }}>{fullName(user)} · {user.email}</p>
      <RoleSelect customer={customer} value={roleId} onChange={setRoleId} accountType={approving ? 'ADMIN' : undefined} />
      <button type="button" className="btn btn-primary btn-block" onClick={save} disabled={busy || !roleId}>
        {busy ? 'Saving…' : approving ? 'Approve' : 'Save'}
      </button>
    </Overlay>
  );
}
