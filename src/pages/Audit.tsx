import { useEffect, useState } from 'react';
import { EmptyState } from '../components/EmptyState';
import { clampPage, Pagination } from '../components/Pagination';
import { useAudit } from '../lib/queries';

const ACTIONS: Record<string, string> = {
  APPROVAL: 'Approval',
  PROMOTE: 'Made administrator',
  DEMOTE: 'Made normal user',
  CREATE: 'User created',
  ACTIVATE: 'Restored',
  DEACTIVATE: 'Deactivated',
  ROLE_CREATE: 'Role created',
  ROLE_DELETE: 'Role deleted',
  ROLE_UPDATE: 'Role edited',
  ROLE_ASSIGN: 'Role assigned',
  PERMISSION_CREATE: 'Permission created',
  PERMISSION_UPDATE: 'Permission edited',
  PERMISSION_DELETE: 'Permission deleted',
  CUSTOMER_CREATE: 'Customer added',
  CUSTOMER_UPDATE: 'Customer edited',
  PROJECT_ENABLE: 'Customer enabled',
  PROJECT_DISABLE: 'Customer disabled',
};

export function Audit() {
  const { data, isPending, error } = useAudit();
  // The API sends the latest 100 entries at once, so paging happens here.
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  useEffect(() => {
    if (data) setPage((p) => clampPage(p, size, data.length));
  }, [data, size]);
  const rows = data?.slice((page - 1) * size, page * size) ?? [];
  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">History</p>
          <h1>Audit log</h1>
          <p className="page-sub">The last 100 decisions made in this dashboard.</p>
        </div>
      </div>
      {isPending && <p className="muted">Loading…</p>}
      {error && <p className="form-error">{error.message}</p>}
      {data?.length === 0 && <EmptyState icon="📜" title="No activity yet">Promotions, role changes and deactivations are recorded here.</EmptyState>}
      {!!data?.length && (
        <div className="table-wrap">
          <table className="table table-stack">
            <thead><tr><th>When</th><th>By</th><th>Action</th><th>Customer</th><th>Account</th><th>Change</th></tr></thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id}>
                  <td className="stack-title">{new Date(e.at).toLocaleString()}</td>
                  <td data-label="By">@{e.actor}</td>
                  <td data-label="Action">{ACTIONS[e.action] ?? e.action}</td>
                  <td data-label="Customer">{e.customer}</td>
                  <td data-label="Account">@{e.target}</td>
                  <td data-label="Change" className="muted">{e.before} → {e.after}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!!data?.length && (
        <Pagination page={page} pageSize={size} total={data.length} noun="entries" onPage={setPage} onPageSize={(n) => { setSize(n); setPage(1); }} />
      )}
    </>
  );
}
