import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ConfirmOverlay } from '../components/ConfirmOverlay';
import { CreateCustomerForm } from '../components/CreateCustomerForm';
import { EditCustomerOverlay } from '../components/EditCustomerOverlay';
import { EmptyState } from '../components/EmptyState';
import { Overlay } from '../components/Overlay';
import { clampPage, Pagination } from '../components/Pagination';
import { Switch } from '../components/Switch';
import { useProjects, useSetProjectEnabled } from '../lib/queries';
import type { CustomerSummary } from '../lib/types';

/**
 * The customer list comes back whole (there are few), which is why
 * search and paging are done here rather than asking the API for pages like the user lists do.
 */
export function Customers() {
  const navigate = useNavigate();
  const { data, isPending, error } = useProjects();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [disabling, setDisabling] = useState<CustomerSummary | null>(null);
  const setEnabled = useSetProjectEnabled();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<CustomerSummary | null>(null);

  const matches = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data ?? []).filter((p) => p.customer.toLowerCase().includes(q));
  }, [data, search]);

  useEffect(() => setPage((p) => clampPage(p, size, matches.length)), [matches.length, size]);

  const rows = matches.slice((page - 1) * size, page * size);
  const open = (customer: string) => navigate(`/customers/${encodeURIComponent(customer)}`);

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">Overview</p>
          <h1>Customers</h1>
          <p className="page-sub">Every customer signs in through the same auth service. Pick one to see its admins and users.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setAdding(true)}>Add customer</button>
      </div>

      <div className="row" style={{ marginBottom: 16 }}>
        <input className="input" style={{ maxWidth: 320 }} type="search" placeholder="Search customers" aria-label="Search customers"
          value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      </div>

      {isPending && <p className="muted">Loading…</p>}
      {error && <p className="form-error">{error.message}</p>}
      {data?.length === 0 && <EmptyState icon="🧭" title="No customers yet">Add your first customer.</EmptyState>}
      {!!data?.length && matches.length === 0 && <EmptyState icon="🔎" title="No customers found">Try a different search.</EmptyState>}

      {matches.length > 0 && (
        <>
          <div className="table-wrap">
            <table className="table table-stack">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Description</th>
                  <th>Admins</th>
                  <th>Users</th>
                  <th>Requests</th>
                  <th>Authentication</th>
                  <th>Session token</th>
                  <th>Verification token</th>
                  <th>Configured</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.customer} className="clickable" onClick={() => open(p.customer)}>
                    <td className="stack-title">
                      {/* The row is clickable for the mouse; the link is what keyboards and screen readers use. */}
                      <Link to={`/customers/${encodeURIComponent(p.customer)}`} onClick={(e) => e.stopPropagation()}>
                        <strong>{p.customer}</strong>
                      </Link>
                    </td>
                    <td data-label="Description" className="muted">{p.description ?? '—'}</td>
                    <td data-label="Admins">{p.admins}</td>
                    <td data-label="Users">{p.users}</td>
                    <td data-label="Requests">
                      {p.pending > 0 ? <span className="badge badge-marigold">{p.pending} pending</span> : <span className="muted">—</span>}
                    </td>
                    {/* A switch is not a link to the project, so it must not trigger the row click. */}
                    <td data-label="Authentication" onClick={(e) => e.stopPropagation()}>
                      <div className="row" style={{ gap: 10, flexWrap: 'nowrap' }}>
                        <Switch
                          label={`Authentication for ${p.customer}`}
                          checked={p.enabled}
                          disabled={setEnabled.isPending}
                          onChange={(on) => (on ? setEnabled.mutate({ customer: p.customer, enabled: true }) : setDisabling(p))}
                        />
                        <span className={p.enabled ? 'muted' : 'badge badge-pink'}>{p.enabled ? 'Enabled' : 'Disabled'}</span>
                      </div>
                    </td>
                    <td data-label="Session token">{p.sessionTokenTimeout} min</td>
                    <td data-label="Verification token">{p.verificationTokenTimeout} min</td>
                    <td data-label="Configured">
                      <span className={`badge ${p.configured ? 'badge-green' : 'badge-red'}`}
                        title={p.configured ? 'Listed in CUSTOMERS' : 'Not listed in CUSTOMERS'}>{p.configured ? 'Yes' : 'No'}</span>
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <button type="button" className="btn btn-soft btn-sm" onClick={() => setEditing(p)}>Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pageSize={size} total={matches.length} noun="customers"
            onPage={setPage} onPageSize={(s) => { setSize(s); setPage(1); }} />
        </>
      )}

      {adding && (
        <Overlay eyebrow="Customers" title="Add customer" onClose={() => setAdding(false)} align="left">
          <CreateCustomerForm onCreated={() => setAdding(false)} />
        </Overlay>
      )}

      {editing && <EditCustomerOverlay customer={editing} onClose={() => setEditing(null)} />}

      {disabling && (
        <ConfirmOverlay
          title={`Disable ${disabling.customer}?`}
          message="Nobody in this customer can sign in, sign up or refresh a session, and its admin routes stop working, until you enable it again. People who are already signed in lose access once their current token expires."
          confirmLabel="Disable"
          busy={setEnabled.isPending}
          onClose={() => setDisabling(null)}
          onConfirm={() => setEnabled.mutate({ customer: disabling.customer, enabled: false }, { onSuccess: () => setDisabling(null) })}
        />
      )}
    </>
  );
}
