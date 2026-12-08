import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { PermissionChips } from '../components/Badges';
import { ConfirmOverlay } from '../components/ConfirmOverlay';
import { EditRoleOverlay } from '../components/EditRoleOverlay';
import { EmptyState } from '../components/EmptyState';
import { clampPage, Pagination } from '../components/Pagination';
import { useDeleteRole, useProjects, useRoles } from '../lib/queries';
import type { ScopedRole } from '../lib/types';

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
  const [editing, setEditing] = useState<ScopedRole | null>(null);
  const [deleting, setDeleting] = useState<ScopedRole | null>(null);
  const q = useDebounced(search);
  const remove = useDeleteRole();

  const { data, isPending, isFetching, error } = useRoles({ customer, q, page, size });
  useEffect(() => {
    if (data) setPage((p) => clampPage(p, size, data.total));
  }, [data, size]);

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">Roles</p>
          <h1>Roles</h1>
          <p className="page-sub">Admin, Simple User, Guest... Each links permissions. Defaults apply to every customer.</p>
        </div>
        <Link to="/roles/new" className="btn btn-primary">Create role</Link>
      </div>

      <div className="row" style={{ marginBottom: 16 }}>
        <select className="input" style={{ maxWidth: 240 }} aria-label="Customer" value={customer} onChange={(e) => { setCustomer(e.target.value); setPage(1); }}>
          <option value="">All customers and defaults</option>
          <option value="*">Defaults only</option>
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
              <thead><tr><th>Role</th><th>Applies to</th><th>Permissions</th><th>Users</th><th /></tr></thead>
              <tbody>
                {data.items.map((item) => {
                  const { role } = item;
                  return (
                    <tr key={`${item.customer ?? '*'}/${role.id}`}>
                      <td className="stack-title">
                        <strong>{role.name}</strong> {role.builtIn && <span className="badge badge-blue">Built in</span>}
                        {role.description && <div className="muted">{role.description}</div>}
                      </td>
                      <td data-label="Applies to">
                        {item.customer
                          ? <Link to={`/customers/${encodeURIComponent(item.customer)}`}><span className="badge badge-lavender">{item.customer}</span></Link>
                          : <span className="badge badge-green">All customers</span>}
                      </td>
                      <td data-label="Permissions"><PermissionChips keys={role.permissionKeys} /></td>
                      <td data-label="Users">{role.userCount}</td>
                      <td>
                        <div className="row" style={{ gap: 6, flexWrap: 'nowrap' }}>
                          <button type="button" className="btn btn-soft btn-sm" onClick={() => setEditing(item)}>Edit</button>
                          {!role.builtIn && <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleting(item)}>Delete</button>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pageSize={size} total={data.total} noun="roles" onPage={setPage} onPageSize={(s) => { setSize(s); setPage(1); }} />
        </>
      )}

      {editing && <EditRoleOverlay item={editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmOverlay
          title="Delete role?"
          message={deleting.role.userCount > 0
            ? `“${deleting.role.name}” is held by ${deleting.role.userCount} user(s). Give them another role first, or the delete will be refused.`
            : `“${deleting.role.name}” is removed${deleting.customer ? ` from ${deleting.customer}` : ' for every customer'}.`}
          confirmLabel="Delete"
          busy={remove.isPending}
          onClose={() => setDeleting(null)}
          onConfirm={() => remove.mutate({ scope: deleting.customer ?? '', id: deleting.role.id }, { onSuccess: () => setDeleting(null), onError: () => setDeleting(null) })}
        />
      )}
    </>
  );
}
