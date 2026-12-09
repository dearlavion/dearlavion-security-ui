import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { RoleFields, type RoleValues } from '../components/RoleFields';
import { useCreateRole } from '../lib/queries';

const EMPTY: RoleValues = { name: '', description: '', customers: [], permissions: [] };

export function CreateRole() {
  const navigate = useNavigate();
  const create = useCreateRole();
  const [values, setValues] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    create.mutate(values, {
      onSuccess: (role) => navigate(`/roles/${encodeURIComponent(role.id)}`),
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

        {error && <p className="form-error">{error}</p>}
        <button type="submit" className="btn btn-primary btn-block" disabled={create.isPending}>
          {create.isPending ? 'Creating…' : 'Create role'}
        </button>
      </form>
    </>
  );
}
