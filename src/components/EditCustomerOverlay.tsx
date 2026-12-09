import { useState, type FormEvent } from 'react';
import { useUpdateCustomer } from '../lib/queries';
import type { CustomerSummary } from '../lib/types';
import { CustomerFields } from './CustomerFields';
import { Overlay } from './Overlay';

export function EditCustomerOverlay({ customer, onClose }: { customer: CustomerSummary; onClose: () => void }) {
  const [values, setValues] = useState({
    description: customer.description ?? '',
    sessionTokenTimeout: customer.sessionTokenTimeout,
    verificationTokenTimeout: customer.verificationTokenTimeout,
  });
  const [error, setError] = useState<string | null>(null);
  const update = useUpdateCustomer();

  const save = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    update.mutate({ customer: customer.customer, ...values }, { onSuccess: onClose, onError: (err) => setError(err.message) });
  };

  return (
    <Overlay eyebrow={customer.customer} title="Edit customer" onClose={onClose} align="left">
      <form onSubmit={save}>
        <CustomerFields value={values} onChange={setValues} />
        {error && <p className="form-error">{error}</p>}
        <button type="submit" className="btn btn-primary btn-block" disabled={update.isPending}>
          {update.isPending ? 'Saving…' : 'Save'}
        </button>
      </form>
    </Overlay>
  );
}
