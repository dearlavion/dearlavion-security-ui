import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { EditRoleOverlay } from '../components/EditRoleOverlay';
import { PermissionChips } from '../components/Badges';
import { EmptyState } from '../components/EmptyState';
import { clampPage, Pagination } from '../components/Pagination';
import { useProjects, useRole, useRoles } from '../lib/queries';

function useDebounced<T>(value: T, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export function Roles() {
  const { data: projects } = useProjects();
  const [customer, setCustomer] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  // The open popup is in the address: /roles/<id>.
  const { id: openId = '' } = useParams();
  const navigate = useNavigate();
  const { data: editing } = useRole(openId);
  const close = () => navigate('/roles');
  const q = useDebounced(search);

  const { data, isPending, isFetching, error } = useRoles({ customer: '', only: customer, q, page, size });
  useEffect(() => {
    if (data) setPage((p) => clampPage(p, size, data.total));
  }, [data, size]);

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">Roles</p>
          <h1>Roles</h1>
          <p className="page-sub">What a user can hold, and the customers that can assign each one.</p>
        </div>
        <Link to="/roles/new" className="btn btn-primary">Create role</Link>
      </div>

      <div className="row" style={{ marginBottom: 16 }}>
        <select className="input" style={{ maxWidth: 240 }} aria-label="Customer" value={customer} onChange={(e) => { setCustomer(e.target.value); setPage(1); }}>
          <option value="">All</option>
          {projects?.map((p) => <option key={p.customer} value={p.customer}>{p.customer}</option>)}
        </select>
        <input className="input" style={{ maxWidth: 320 }} type="search" placeholder="Search roles" aria-label="Search roles"
          value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        {isFetching && !isPending && <span className="muted">Updating…</span>}
      </div>

      {error && <p className="form-error">{error.message}</p>}
      {isPending && <p className="muted">Loading…</p>}
      {data && data.total === 0 && (
        <EmptyState icon="🏷️" title="No roles found">
          {q || customer ? 'Try a different search or filter.' : <>No roles yet. <Link to="/roles/new">Create the first one.</Link></>}
        </EmptyState>
      )}
      {data && data.total > 0 && (
        <>
          <div className="table-wrap">
            <table className="table table-stack">
              <thead><tr><th>Role Name</th><th>Description</th><th>Customers</th><th>Permissions</th><th /></tr></thead>
              <tbody>
                {data.items.map((role) => (
                  <tr key={role.id}>
                    <td className="stack-title"><strong>{role.id}</strong></td>
                    <td data-label="Description" className="muted">{role.description ?? '—'}</td>
                    <td data-label="Customers">{role.customers.join(', ') || '—'}</td>
                    <td data-label="Permissions"><PermissionChips keys={role.permissions} /></td>
                    <td><button type="button" className="btn btn-soft btn-sm" onClick={() => navigate(`/roles/${encodeURIComponent(role.id)}`)}>Edit</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pageSize={size} total={data.total} noun="roles" onPage={setPage} onPageSize={(s) => { setSize(s); setPage(1); }} />
        </>
      )}

      {editing && <EditRoleOverlay key={editing.id} role={editing} onClose={close} />}
    </>
  );
}
