import { useEffect, useState } from 'react';
import { CreatePermissionForm } from '../components/CreatePermissionForm';
import { EditPermissionOverlay } from '../components/EditPermissionOverlay';
import { EmptyState } from '../components/EmptyState';
import { Overlay } from '../components/Overlay';
import { clampPage, Pagination } from '../components/Pagination';
import { usePermissions, useProjects } from '../lib/queries';
import type { PermissionItem } from '../lib/types';

function useDebounced<T>(value: T, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/** The permission catalog. */
export function Permissions() {
  const { data: projects } = useProjects();
  const [customer, setCustomer] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<PermissionItem | null>(null);
  const q = useDebounced(search);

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
          <p className="page-sub">What a role can link, and the projects that can use each one.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>Create permission</button>
      </div>

      <div className="row" style={{ marginBottom: 16 }}>
        <select className="input" style={{ maxWidth: 240 }} aria-label="Project" value={customer} onChange={(e) => { setCustomer(e.target.value); setPage(1); }}>
          <option value="">All permissions</option>
          <option value="*">Open to all projects</option>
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
              <thead><tr><th>Permission Name</th><th>Projects</th><th>Description</th><th /></tr></thead>
              <tbody>
                {data.items.map((p) => (
                  <tr key={p.id}>
                    <td className="stack-title"><strong>{p.id}</strong></td>
                    <td data-label="Projects">{p.projects.join(', ') || '—'}</td>
                    <td data-label="Description" className="muted">{p.description ?? '—'}</td>
                    <td><button type="button" className="btn btn-soft btn-sm" onClick={() => setEditing(p)}>Edit</button></td>
                  </tr>
                ))}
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
      {editing && <EditPermissionOverlay permission={editing} onClose={() => setEditing(null)} />}
    </>
  );
}
