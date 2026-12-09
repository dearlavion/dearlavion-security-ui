import { useState, type FormEvent } from 'react';
import { useDeletePermission, useUpdatePermission } from '../lib/queries';
import type { PermissionItem } from '../lib/types';
import { ConfirmOverlay } from './ConfirmOverlay';
import { Overlay } from './Overlay';
import { PermissionFields } from './PermissionFields';

/** Edit or delete a permission. A built-in one opens read-only. */
export function EditPermissionOverlay({ permission, onClose }: { permission: PermissionItem; onClose: () => void }) {
  const [values, setValues] = useState({ name: permission.id, customers: permission.customers, description: permission.description ?? '' });
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const update = useUpdatePermission();
  const remove = useDeletePermission();

  const save = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    update.mutate({ id: permission.id, ...values }, { onSuccess: onClose, onError: (err) => setError(err.message) });
  };

  if (confirming) {
    return (
      <ConfirmOverlay
        title="Delete permission?"
        message={`“${permission.id}” is removed. This is refused while a role links it.`}
        confirmLabel="Delete"
        busy={remove.isPending}
        onClose={() => setConfirming(false)}
        onConfirm={() => remove.mutate(permission.id, { onSuccess: onClose, onError: () => setConfirming(false) })}
      />
    );
  }

  return (
    <Overlay eyebrow="Permissions" title={permission.builtIn ? 'Built-in permission' : 'Edit permission'} onClose={onClose}>
      <form onSubmit={save}>
        <PermissionFields value={values} onChange={setValues} readOnly={permission.builtIn} />
        {error && <p className="form-error">{error}</p>}
        {permission.builtIn ? (
          <p className="muted">Built-in permissions can't be changed or deleted.</p>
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
