import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { PermissionChecklist } from '../components/PermissionChecklist';
import { useCreateRole, usePermissions, useProjects } from '../lib/queries';

/** A role (Admin, Simple User, Guest...) links permissions. Make it a default and every project can assign it without setting it up. */
export function CreateRole() {
  const { data: projects } = useProjects();
  const create = useCreateRole();
  const [scope, setScope] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [keys, setKeys] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<string | null>(null);
  // A default role can link only permissions open to all projects; a project's role also those listing that project.
  const { data } = usePermissions({ customer: scope || '*', q: '', page: 1, size: 100 });
  const options = data?.items ?? [];

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreated(null);
    if (name.trim().length < 2) return setError('Give the role a name of at least 2 characters');
    create.mutate({ scope, name, description, permissionKeys: keys }, {
      onSuccess: (role) => {
        setCreated(role.name);
        setName('');
        setDescription('');
        setKeys([]);
      },
      onError: (err) => setError(err.message),
    });
  };

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">Roles</p>
          <h1>Create role</h1>
          <p className="page-sub">A role links permissions. Users hold a role, so editing it later changes everyone who has it.</p>
        </div>
      </div>

      <form className="card" style={{ maxWidth: 600 }} onSubmit={submit}>
        <div className="form-field">
          <label htmlFor="scope">Applies to</label>
          <select id="scope" value={scope} onChange={(e) => { setScope(e.target.value); setKeys([]); }}>
            <option value="">All customers (default)</option>
            {projects?.map((p) => <option key={p.customer} value={p.customer}>{p.customer} only</option>)}
          </select>
        </div>
        <div className="form-field">
          <label htmlFor="name">Name</label>
          <input id="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} placeholder="e.g. Admin, Simple User, Guest" autoComplete="off" />
        </div>
        <div className="form-field">
          <label htmlFor="description">Description <span className="muted">(optional)</span></label>
          <input id="description" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={200} autoComplete="off" />
        </div>
        <div className="form-field">
          <label>Permissions</label>
          {data ? <PermissionChecklist options={options} value={keys} onChange={setKeys} /> : <p className="muted">Loading…</p>}
          <span className="hint">
            A role that links BASIC_READ, BASIC_UPDATE or BASIC_DELETE opens a customer's admin area to its holders. Not seeing a permission? <Link to="/permissions">Create it</Link> first.
          </span>
        </div>

        {error && <p className="form-error">{error}</p>}
        {created && (
          <p className="form-error" style={{ background: 'var(--tint-green)', color: '#4f7a3f' }}>
            Created “{created}”. <Link to="/roles">View roles</Link>
          </p>
        )}
        <button type="submit" className="btn btn-primary btn-block" disabled={create.isPending}>
          {create.isPending ? 'Creating…' : 'Create role'}
        </button>
      </form>
    </>
  );
}
