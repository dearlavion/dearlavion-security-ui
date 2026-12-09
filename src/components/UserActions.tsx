import { useState } from 'react';
import type { ManagedUser } from '../lib/types';
import { EditUserOverlay } from './EditUserOverlay';

/** Row action: one Edit button, where a superadmin changes the user's role and whether they are active. */
export function UserActions({ customer, user, onEdit }: { customer: string; user: ManagedUser; onEdit?: () => void }) {
  const [editing, setEditing] = useState(false);
  return (
    <>
      <button type="button" className="btn btn-soft btn-sm" onClick={onEdit ?? (() => setEditing(true))}>Edit</button>
      {editing && <EditUserOverlay customer={customer} user={user} onClose={() => setEditing(false)} />}
    </>
  );
}
