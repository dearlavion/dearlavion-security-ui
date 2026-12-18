import { useState, type CSSProperties, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { CustomerFields } from '../components/CustomerFields';
import { EmptyState } from '../components/EmptyState';
import { RoleSelect } from '../components/RoleSelect';
import { Switch } from '../components/Switch';
import { useProjects, useSetProjectEnabled, useUpdateCustomer, type CustomerInput } from '../lib/queries';
import type { CustomerSummary } from '../lib/types';

export function EditCustomer() {
  const { customer: id = '' } = useParams();
  const { data, isPending, error } = useProjects();
  const customer = data?.find((p) => p.customer === id);

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow"><Link to="/customers">Customers</Link> /</p>
          <h1>{id}</h1>
          <p className="page-sub">Edit this customer's settings. <Link to={`/customers/${encodeURIComponent(id)}`}>See its admins and users</Link></p>
        </div>
      </div>

      {isPending && <p className="muted">Loading…</p>}
      {error && <p className="form-error">{error.message}</p>}
      {data && !customer && <EmptyState icon="🔎" title="Customer not found">There is no customer called {id}.</EmptyState>}
      {customer && <EditCustomerForm key={customer.customer} customer={customer} />}
    </>
  );
}

function EditCustomerForm({ customer }: { customer: CustomerSummary }) {
  const navigate = useNavigate();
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
      .then(() => navigate('/customers'))
      .catch((err: Error) => setError(err.message));
  };
  const busy = update.isPending || setProjectEnabled.isPending;

  const invalid = !values.sessionTokenTimeout || !values.verificationTokenTimeout || !values.defaultUserRole;

  return (
    <form onSubmit={save} style={{ maxWidth: 760 }}>
      <section style={section}>
        <h2 style={heading}>General</h2>
        <CustomerFields value={values} onChange={setValues} />
      </section>

      <section style={section}>
        <h2 style={heading}>New users</h2>
        <RoleSelect id="default-user-role" label="Default user role" customer={customer.customer} accountType="USER" showPermissions={false}
          value={values.defaultUserRole ?? ''} onChange={(defaultUserRole) => setValues({ ...values, defaultUserRole })} />
        <p className="muted" style={{ margin: '-6px 0 0' }}>The role given to people who sign up to this customer.</p>
      </section>

      <section style={section}>
        <h2 style={heading}>Access</h2>
        <div className="row" style={{ gap: 14, flexWrap: 'nowrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <strong>Authentication</strong>
            <p className="muted" style={{ margin: '4px 0 0' }}>
              {enabled ? 'People can sign in, sign up and refresh sessions.' : 'Nobody can sign in, sign up or refresh a session until it is enabled again.'}
            </p>
          </div>
          <Switch label={`Authentication for ${customer.customer}`} checked={enabled} onChange={setEnabled} />
        </div>
      </section>

      {error && <p className="form-error">{error}</p>}
      <div className="row" style={{ paddingTop: 20 }}>
        <button type="submit" className="btn btn-primary" disabled={busy || invalid}>{busy ? 'Saving…' : 'Save changes'}</button>
        <button type="button" className="btn btn-soft" onClick={() => navigate('/customers')}>Cancel</button>
      </div>
    </form>
  );
}

const section: CSSProperties = { padding: '24px 0', borderBottom: '1px solid var(--line, #eadfd2)' };
const heading: CSSProperties = { fontSize: 16, margin: '0 0 16px' };
