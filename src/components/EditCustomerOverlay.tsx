import { useState, type FormEvent } from 'react';
import { useSetProjectEnabled, useUpdateCustomer, type CustomerInput } from '../lib/queries';
import type { CustomerSummary } from '../lib/types';
import { CustomerFields } from './CustomerFields';
import { RoleSelect } from './RoleSelect';
import { Overlay } from './Overlay';

export function EditCustomerOverlay({ customer, onClose }: { customer: CustomerSummary; onClose: () => void }) {
  const [values, setValues] = useState<CustomerInput>({
    description: customer.description ?? '',
    sessionTokenTimeout: customer.sessionTokenTimeout,
    verificationTokenTimeout: customer.verificationTokenTimeout,
    defaultUserRole: customer.defaultUserRole,
  });
  const [enabled, setEnabled] = useState(customer.enabled);
  const [error, setError] = useState<string | null>(null);
  const update = useUpdateCustomer();
  const setProjectEnabled = useSetProjectEnabled();

  const save = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    update.mutateAsync({ customer: customer.customer, ...values })
      .then(() => (enabled !== customer.enabled ? setProjectEnabled.mutateAsync({ customer: customer.customer, enabled }) : undefined))
      .then(onClose)
      .catch((err: Error) => setError(err.message));
  };
  const busy = update.isPending || setProjectEnabled.isPending;

  return (
    <Overlay eyebrow={customer.customer} title="Edit customer" onClose={onClose}>
      <form onSubmit={save}>
        <CustomerFields value={values} onChange={setValues} />
        <RoleSelect id="default-user-role" label="Default user role" customer={customer.customer} accountType="USER" showPermissions={false}
          value={values.defaultUserRole ?? ''} onChange={(defaultUserRole) => setValues({ ...values, defaultUserRole })} />
        <label className="row" style={{ gap: 10, flexWrap: 'nowrap', alignItems: 'center', padding: '12px 14px', border: '1px solid var(--line, #eadfd2)', borderRadius: 12, marginBottom: 20, cursor: 'pointer' }}>
          <input type="checkbox" style={{ width: 18, height: 18, flex: 'none', margin: 0 }} checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
          <strong>Authentication</strong>
        </label>
        {error && <p className="form-error">{error}</p>}
        <button type="submit" className="btn btn-primary btn-block" disabled={busy || !values.sessionTokenTimeout || !values.verificationTokenTimeout || !values.defaultUserRole}>
          {busy ? 'Saving…' : 'Save'}
        </button>
      </form>
    </Overlay>
  );
}
