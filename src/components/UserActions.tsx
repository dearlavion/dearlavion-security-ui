import { useState } from 'react';
import { useDemote, useSetActive } from '../lib/queries';
import type { ManagedUser } from '../lib/types';
import { fullName } from './Badges';
import { ConfirmOverlay } from './ConfirmOverlay';
import { RoleOverlay } from './RoleOverlay';

type Open = 'promote' | 'role' | 'demote' | 'deactivate' | null;

/** Row actions: a normal user can be made an administrator; an administrator can change role or become a normal user; anyone can be deactivated or restored. */
export function UserActions({ customer, user }: { customer: string; user: ManagedUser }) {
  const [open, setOpen] = useState<Open>(null);
  const demote = useDemote();
  const setActive = useSetActive();
  const isAdmin = user.activeProfile === 'ADMIN' || user.activeProfile === 'STAFF';
  const close = () => setOpen(null);

  return (
    <div className="row" style={{ gap: 6, flexWrap: 'nowrap' }}>
      {isAdmin ? (
        <>
          <button type="button" className="btn btn-soft btn-sm" onClick={() => setOpen('role')}>Change role</button>
          <button type="button" className="btn btn-danger btn-sm" onClick={() => setOpen('demote')}>Make user</button>
        </>
      ) : (
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setOpen('promote')}>Make admin</button>
      )}
      {user.active ? (
        <button type="button" className="btn btn-danger btn-sm" onClick={() => setOpen('deactivate')}>Deactivate</button>
      ) : (
        <button type="button" className="btn btn-soft btn-sm" onClick={() => setActive.mutate({ customer, username: user.username, active: true })}>Restore</button>
      )}

      {open === 'promote' && <RoleOverlay customer={customer} user={user} mode="promote" onClose={close} />}
      {open === 'role' && <RoleOverlay customer={customer} user={user} mode="change" onClose={close} />}
      {open === 'demote' && (
        <ConfirmOverlay
          title="Make a normal user?"
          message={`${fullName(user)} loses admin access to ${customer} straight away and becomes a normal user.`}
          confirmLabel="Make user"
          busy={demote.isPending}
          onClose={close}
          onConfirm={() => demote.mutate({ customer, username: user.username }, { onSuccess: close })}
        />
      )}
      {open === 'deactivate' && (
        <ConfirmOverlay
          title="Deactivate account?"
          message={`${fullName(user)} won't be able to sign in to ${customer}. You can restore the account later.`}
          confirmLabel="Deactivate"
          busy={setActive.isPending}
          onClose={close}
          onConfirm={() => setActive.mutate({ customer, username: user.username, active: false }, { onSuccess: close })}
        />
      )}
    </div>
  );
}
