import { useState } from 'react';
import { useDeletePermission, useUpdatePermission } from '../lib/queries';
import type { ScopedPermission } from '../lib/types';
import { ConfirmOverlay } from './ConfirmOverlay';
import { Overlay } from './Overlay';

/** Rename a permission, edit its description, or delete it. A rename is carried into every role that links it. */
export function EditPermissionOverlay({ item, onClose }: { item: ScopedPermission; onClose: () => void }) {
  const { permission } = item;
  const scope = item.customer ?? '';
  const [name, setName] = useState(permission.key);
  const [description, setDescription] = useState(permission.description ?? '');
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const update = useUpdatePermission();
  const remove = useDeletePermission();
  const linked = permission.roleCount > 0;

  const save = () => {
    setError(null);
    update.mutate({ scope, id: permission.id, key: name, description }, { onSuccess: onClose, onError: (err) => setError(err.message) });
  };

  if (confirming) {
    return (
      <ConfirmOverlay
        title="Delete permission?"
        message={linked
          ? `“${permission.key}” is linked to ${permission.roleCount} ${permission.roleCount === 1 ? 'role' : 'roles'}. Unlink it from them first, or the delete will be refused.`
          : `“${permission.key}” is removed${item.customer ? ` from ${item.customer}` : ' for every project'}.`}
        confirmLabel="Delete"
        busy={remove.isPending}
        onClose={() => setConfirming(false)}
        onConfirm={() => remove.mutate({ scope, id: permission.id }, { onSuccess: onClose, onError: () => setConfirming(false) })}
      />
    );
  }

  return (
    <Overlay eyebrow={item.customer ?? 'All projects'} title="Edit permission" onClose={onClose} align="left">
      <div className="form-field">
        <label htmlFor="perm-name">Name</label>
        <input id="perm-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} readOnly={permission.builtIn} />
        <span className="hint">
          {permission.builtIn
            ? "Built-in permissions can't be renamed."
            : name.trim().toLowerCase() !== permission.key && permission.roleCount > 0
              ? `${permission.roleCount} ${permission.roleCount === 1 ? 'role' : 'roles'} that link it will be updated. Backends that check the old name need updating too.`
              : 'Renaming updates every role that links it. Backends that check the old name need updating too.'}
        </span>
      </div>
      <div className="form-field">
        <label htmlFor="perm-description">Description</label>
        <input id="perm-description" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={200} />
      </div>
      <p className="muted" style={{ marginBottom: 16 }}>Linked to {permission.roleCount} {permission.roleCount === 1 ? 'role' : 'roles'}.</p>
      {error && <p className="form-error">{error}</p>}
      <div className="row" style={{ gap: 10, flexWrap: 'nowrap' }}>
        <button type="button" className="btn btn-primary" style={{ flex: 1 }} onClick={save} disabled={update.isPending || !name.trim()}>
          {update.isPending ? 'Saving…' : 'Save'}
        </button>
        {permission.builtIn
          ? <span className="muted" title="Built-in permissions can't be deleted">Built in</span>
          : <button type="button" className="btn btn-danger" onClick={() => setConfirming(true)}>Delete</button>}
      </div>
    </Overlay>
  );
}
