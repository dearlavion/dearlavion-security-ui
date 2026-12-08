import { useState } from 'react';
import { usePermissions, useUpdateRole } from '../lib/queries';
import type { ScopedRole } from '../lib/types';
import { Overlay } from './Overlay';
import { PermissionChecklist } from './PermissionChecklist';

/** Edit a role. Everybody who holds it (every project, for a default role) gets the change straight away. */
export function EditRoleOverlay({ item, onClose }: { item: ScopedRole; onClose: () => void }) {
  const { role } = item;
  const scope = item.customer ?? '';
  const [name, setName] = useState(role.name);
  const [description, setDescription] = useState(role.description ?? '');
  const [keys, setKeys] = useState(role.permissionKeys);
  const [error, setError] = useState<string | null>(null);
  const update = useUpdateRole();
  // A default role may only link permissions open to all projects; a project's role also those listing that project.
  const { data } = usePermissions({ customer: item.customer ?? '*', q: '', page: 1, size: 100 });
  const options = data?.items ?? [];

  const save = () => {
    setError(null);
    update.mutate({ scope, id: role.id, name, description, permissionKeys: keys }, {
      onSuccess: onClose,
      onError: (err) => setError(err.message),
    });
  };

  return (
    <Overlay eyebrow={item.customer ?? 'All customers'} title="Edit role" onClose={onClose} align="left">
      {role.userCount > 0 && (
        <p className="form-error" style={{ background: 'var(--tint-marigold)', color: '#a8741a' }}>
          {role.userCount} {role.userCount === 1 ? 'user holds' : 'users hold'} this role{role.isDefault ? ' across customers' : ''}. Changes apply to them immediately.
        </p>
      )}
      <div className="form-field">
        <label htmlFor="edit-name">Name</label>
        <input id="edit-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} readOnly={role.builtIn} />
        {role.builtIn && <span className="hint">Built-in roles keep their name. What they grant is yours to change.</span>}
      </div>
      <div className="form-field">
        <label htmlFor="edit-description">Description</label>
        <input id="edit-description" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={200} />
      </div>
      <div className="form-field">
        <label>Permissions</label>
        {data ? <PermissionChecklist options={options} value={keys} onChange={setKeys} /> : <p className="muted">Loading…</p>}
      </div>
      {error && <p className="form-error">{error}</p>}
      <button type="button" className="btn btn-primary btn-block" onClick={save} disabled={update.isPending}>
        {update.isPending ? 'Saving…' : 'Save role'}
      </button>
    </Overlay>
  );
}
