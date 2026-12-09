import { useState, type FormEvent } from 'react';
import { useCreateCustomer } from '../lib/queries';
import { CustomerFields } from './CustomerFields';

/** The name is what the customer's apps send as X-Customer. Authentication starts off. */
export function CreateCustomerForm({ onCreated }: { onCreated: () => void }) {
  const create = useCreateCustomer();
  const [name, setName] = useState('');
  const [values, setValues] = useState({ description: '', sessionTokenTimeout: 720, verificationTokenTimeout: 15 });
  const [error, setError] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    create.mutate({ name: name.trim(), ...values }, { onSuccess: onCreated, onError: (err) => setError(err.message) });
  };

  return (
    <form onSubmit={submit}>
      <div className="form-field">
        <label htmlFor="customer-name">Name</label>
        <input id="customer-name" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={23}
          pattern="[a-z][a-z0-9\-]+" title="Lowercase letters, numbers or dashes, starting with a letter"
          placeholder="e.g. travelbesty" autoComplete="off" />
      </div>
      <CustomerFields value={values} onChange={setValues} />
      {error && <p className="form-error">{error}</p>}
      <button type="submit" className="btn btn-primary btn-block" disabled={create.isPending || !values.sessionTokenTimeout || !values.verificationTokenTimeout}>
        {create.isPending ? 'Adding…' : 'Add customer'}
      </button>
    </form>
  );
}
