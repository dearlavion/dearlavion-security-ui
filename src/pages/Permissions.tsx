import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ConfirmOverlay } from '../components/ConfirmOverlay';
import { CreatePermissionForm } from '../components/CreatePermissionForm';
import { EditPermissionOverlay } from '../components/EditPermissionOverlay';
import { EmptyState } from '../components/EmptyState';
import { Overlay } from '../components/Overlay';
import { clampPage, Pagination } from '../components/Pagination';
import { useDeletePermission, usePermissions, useProjects } from '../lib/queries';
import type { ScopedPermission } from '../lib/types';
import styles from './Pages.module.css';

function useDebounced<T>(value: T, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/** The permission catalog: defaults every project shares, plus each project's own. */
export function Permissions() {
  const { data: projects } = useProjects();
  const [customer, setCustomer] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<ScopedPermission | null>(null);
  const [deleting, setDeleting] = useState<ScopedPermission | null>(null);
  const q = useDebounced(search);
  const remove = useDeletePermission();

  const { data, isPending, isFetching, error } = usePermissions({ customer, q, page, size });
  useEffect(() => {
    if (data) setPage((p) => clampPage(p, size, data.total));
  }, [data, size]);

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">Access</p>
          <h1>Permissions</h1>
          <p className="page-sub">What a role can link. A default permission applies to every project; a project can add its own.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>Create permission</button>
      </div>

      <div className="row" style={{ marginBottom: 16 }}>
        <select className="input" style={{ maxWidth: 240 }} aria-label="Project" value={customer} onChange={(e) => { setCustomer(e.target.value); setPage(1); }}>
          <option value="">All projects and defaults</option>
          <option value="*">Defaults only</option>
          {projects?.map((p) => <option key={p.customer} value={p.customer}>{p.customer}</option>)}
        </select>
        <input className="input" style={{ maxWidth: 320 }} type="search" placeholder="Search permissions" aria-label="Search permissions"
          value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        {isFetching && !isPending && <span className="muted">Updating…</span>}
      </div>

      {error && <p className="form-error">{error.message}</p>}
      {isPending && <p className="muted">Loading…</p>}
      {data && data.total === 0 && (
        <EmptyState icon="🔑" title="No permissions found">{q || customer ? 'Try a different search or filter.' : 'Nothing here yet.'}</EmptyState>
      )}
      {data && data.total > 0 && (
        <>
          <div className="table-wrap">
            <table className="table table-stack">
              <thead><tr><th>Name</th><th>Applies to</th><th>Description</th><th>Roles</th><th /></tr></thead>
              <tbody>
                {data.items.map((item) => {
                  const p = item.permission;
                  return (
                    <tr key={`${item.customer ?? '*'}/${p.id}`} className="clickable" onClick={() => setEditing(item)}>
                      <td className="stack-title">
                        {/* The row is clickable for the mouse; the button is what keyboards and screen readers use. */}
                        <button type="button" className={styles.rowLink} onClick={(e) => { e.stopPropagation(); setEditing(item); }}>{p.key}</button>{' '}
                        {p.builtIn && <span className="badge badge-blue">Built in</span>}
                      </td>
                      <td data-label="Applies to">
                        {item.customer
                          ? <Link to={`/projects/${encodeURIComponent(item.customer)}`}><span className="badge badge-lavender">{item.customer}</span></Link>
                          : <span className="badge badge-green">All projects</span>}
                      </td>
                      <td data-label="Description" className="muted">{p.description ?? '—'}</td>
                      <td data-label="Roles">{p.roleCount}</td>
                      <td>
                        {!p.builtIn && (
                          <button type="button" className="btn btn-danger btn-sm" onClick={(e) => { e.stopPropagation(); setDeleting(item); }}>Delete</button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pageSize={size} total={data.total} noun="permissions" onPage={setPage} onPageSize={(s) => { setSize(s); setPage(1); }} />
        </>
      )}

      {creating && (
        <Overlay eyebrow="Permissions" title="Create permission" onClose={() => setCreating(false)} align="left">
          <CreatePermissionForm onCreated={() => setCreating(false)} />
        </Overlay>
      )}
      {editing && <EditPermissionOverlay item={editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmOverlay
          title="Delete permission?"
          message={deleting.permission.roleCount > 0
            ? `“${deleting.permission.key}” is linked to ${deleting.permission.roleCount} role(s); unlink it from them first, or the delete will be refused.`
            : `“${deleting.permission.key}” is removed${deleting.customer ? ` from ${deleting.customer}` : ' for every project'}.`}
          confirmLabel="Delete"
          busy={remove.isPending}
          onClose={() => setDeleting(null)}
          onConfirm={() => remove.mutate({ scope: deleting.customer ?? '', id: deleting.permission.id }, { onSuccess: () => setDeleting(null), onError: () => setDeleting(null) })}
        />
      )}
    </>
  );
}
