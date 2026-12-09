import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { fullName, PermissionChips, RoleBadge } from '../components/Badges';
import { EmptyState } from '../components/EmptyState';
import { UserActions } from '../components/UserActions';
import { useAdministrators, useProjects } from '../lib/queries';

function useDebounced<T>(value: T, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export function Administrators() {
  const { data: projects } = useProjects();
  // Kept in the URL so a filtered list can be bookmarked or shared.
  const [params, setParams] = useSearchParams();
  const project = params.get('customer') ?? '';
  const [search, setSearch] = useState('');
  const q = useDebounced(search);
  const { data, isPending, isFetching, error } = useAdministrators(project, q);

  const setProject = (value: string) => setParams(value ? { customer: value } : {}, { replace: true });

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">Access</p>
          <h1>Administrators</h1>
          <p className="page-sub">Everyone with admin access, per customer. Make a normal user an administrator from the <Link to="/users">Users</Link> page.</p>
        </div>
      </div>

      <div className="row" style={{ marginBottom: 16 }}>
        <select className="input" style={{ maxWidth: 220 }} aria-label="Customer" value={project} onChange={(e) => setProject(e.target.value)}>
          <option value="">All customers</option>
          {projects?.map((p) => <option key={p.customer} value={p.customer}>{p.customer}</option>)}
        </select>
        <input className="input" style={{ maxWidth: 320 }} type="search" placeholder="Search name, username or email" aria-label="Search"
          value={search} onChange={(e) => setSearch(e.target.value)} />
        {isFetching && !isPending && <span className="muted">Updating…</span>}
      </div>

      {isPending && <p className="muted">Loading…</p>}
      {error && <p className="form-error">{error.message}</p>}
      {data?.length === 0 && (
        <EmptyState icon="🛡️" title="No administrators found">
          {q ? 'Try a different search.' : project ? `${project} has no administrators yet.` : 'Nobody has admin access yet.'}
        </EmptyState>
      )}
      {!!data?.length && (
        <div className="table-wrap">
          <table className="table table-stack">
            <thead><tr><th>Administrator</th><th>Customer</th><th>Email</th><th>Role</th><th>Permissions</th><th>Account</th><th /></tr></thead>
            <tbody>
              {data.map(({ customer, user }) => (
                <tr key={`${customer}/${user.username}`}>
                  <td className="stack-title"><strong>{fullName(user)}</strong><div className="muted">@{user.username}</div></td>
                  <td data-label="Customer"><Link to={`/customers/${encodeURIComponent(customer)}`}><span className="badge badge-lavender">{customer}</span></Link></td>
                  <td data-label="Email">{user.email}</td>
                  <td data-label="Role"><RoleBadge user={user} /></td>
                  <td data-label="Permissions"><PermissionChips keys={user.permissions} /></td>
                  <td data-label="Account">{user.active ? <span className="badge badge-green">Active</span> : <span className="badge">Deactivated</span>}</td>
                  <td><UserActions customer={customer} user={user} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
