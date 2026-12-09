import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { RoleFields, type RoleValues } from '../components/RoleFields';
import { useCreateRole } from '../lib/queries';

const EMPTY: RoleValues = { name: '', description: '', customers: [], permissions: [] };

export function CreateRole() {
  const create = useCreateRole();
  const [values, setValues] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreated(null);
    create.mutate(values, {
      onSuccess: (role) => {
        setCreated(role.id);
        setValues(EMPTY);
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
        <RoleFields value={values} onChange={setValues} />
        <p className="hint">
          A role that links BASIC_READ, BASIC_UPDATE or BASIC_DELETE opens a customer's admin area to its holders. Not seeing a permission? <Link to="/permissions">Create it</Link> first.
        </p>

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
