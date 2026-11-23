import { useState, type FormEvent } from 'react';
import { useCreatePermission, useProjects } from '../lib/queries';

/** The create-permission form, used on its own page and in the dialog on the Permissions list. */
export function CreatePermissionForm({ onCreated }: { onCreated?: (name: string) => void }) {
  const { data: projects } = useProjects();
  const create = useCreatePermission();
  const [scope, setScope] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    create.mutate({ scope, key: name, description }, {
      onSuccess: (p) => {
        setName('');
        setDescription('');
        onCreated?.(p.key);
      },
      onError: (err) => setError(err.message),
    });
  };

  return (
    <form onSubmit={submit}>
      <div className="form-field">
        <label htmlFor="scope">Applies to</label>
        <select id="scope" value={scope} onChange={(e) => setScope(e.target.value)}>
          <option value="">All projects (default)</option>
          {projects?.map((p) => <option key={p.customer} value={p.customer}>{p.customer} only</option>)}
        </select>
      </div>
      <div className="form-field">
        <label htmlFor="name">Name</label>
        <input id="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} placeholder="e.g. orders.read" autoComplete="off" />
        <span className="hint">Unique, lower-case letters, numbers, dots, dashes or underscores. It is what a backend checks.</span>
      </div>
      <div className="form-field">
        <label htmlFor="description">Description <span className="muted">(optional)</span></label>
        <input id="description" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={200} autoComplete="off" />
      </div>
      {error && <p className="form-error">{error}</p>}
      <button type="submit" className="btn btn-primary btn-block" disabled={create.isPending}>
        {create.isPending ? 'Creating…' : 'Create permission'}
      </button>
    </form>
  );
}
