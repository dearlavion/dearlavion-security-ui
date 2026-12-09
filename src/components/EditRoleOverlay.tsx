import { useState, type FormEvent } from 'react';
import { useDeleteRole, useUpdateRole } from '../lib/queries';
import type { RoleItem } from '../lib/types';
import { ConfirmOverlay } from './ConfirmOverlay';
import { Overlay } from './Overlay';
import { RoleFields } from './RoleFields';

/** Edit or delete a role; everybody who holds it gets the change straight away. A built-in one opens read-only. */
export function EditRoleOverlay({ role, onClose }: { role: RoleItem; onClose: () => void }) {
  const [values, setValues] = useState({ name: role.id, description: role.description ?? '', customers: role.customers, permissions: role.permissions });
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const update = useUpdateRole();
  const remove = useDeleteRole();

  const save = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    update.mutate({ id: role.id, ...values }, { onSuccess: onClose, onError: (err) => setError(err.message) });
  };

  if (confirming) {
    return (
      <ConfirmOverlay
        title="Delete role?"
        message={`“${role.id}” is removed. This is refused while a user holds it.`}
        confirmLabel="Delete"
        busy={remove.isPending}
        onClose={() => setConfirming(false)}
        onConfirm={() => remove.mutate(role.id, { onSuccess: onClose, onError: () => setConfirming(false) })}
      />
    );
  }

  return (
    <Overlay eyebrow="Roles" title={role.builtIn ? 'Built-in role' : 'Edit role'} onClose={onClose}>
      <form onSubmit={save}>
        <RoleFields value={values} onChange={setValues} readOnly={role.builtIn} />
        {error && <p className="form-error">{error}</p>}
        {role.builtIn ? (
          <p className="muted">Built-in roles can't be changed or deleted.</p>
        ) : (
          <div className="row" style={{ gap: 10, flexWrap: 'nowrap' }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={update.isPending || !values.name.trim()}>
              {update.isPending ? 'Saving…' : 'Save'}
            </button>
            <button type="button" className="btn btn-danger" onClick={() => setConfirming(true)}>Delete</button>
          </div>
        )}
      </form>
    </Overlay>
  );
}
