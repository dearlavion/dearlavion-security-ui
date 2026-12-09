import { useState, type FormEvent } from 'react';
import { useCreatePermission } from '../lib/queries';
import { PermissionFields, type PermissionValues } from './PermissionFields';

const EMPTY: PermissionValues = { name: '', customers: [], description: '' };

/** The create-permission form, used on its own page and in the dialog on the Permissions list. */
export function CreatePermissionForm({ onCreated }: { onCreated?: (name: string) => void }) {
  const create = useCreatePermission();
  const [values, setValues] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    create.mutate(values, {
      onSuccess: (p) => {
        setValues(EMPTY);
        onCreated?.(p.id);
      },
      onError: (err) => setError(err.message),
    });
  };

  return (
    <form onSubmit={submit}>
      <PermissionFields value={values} onChange={setValues} />
      {error && <p className="form-error">{error}</p>}
      <button type="submit" className="btn btn-primary btn-block" disabled={create.isPending}>
        {create.isPending ? 'Creating…' : 'Create permission'}
      </button>
    </form>
  );
}
