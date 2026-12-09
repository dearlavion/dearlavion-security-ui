import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { MultiDropdown } from '../components/MultiDropdown';
import { RoleSelect } from '../components/RoleSelect';
import { ApiError } from '../lib/errors';
import { usePermissions, useCreateUser, useProjects, useRoles, useSetPermissions } from '../lib/queries';

const USERNAME = /^[a-zA-Z0-9_.-]{3,40}$/;
const EMPTY = { username: '', email: '', firstname: '', password: '' };

/** A superadmin creates an account straight in a project, with a role. An admin-type role is approved on the spot. */
export function CreateUser() {
  const { data: projects } = useProjects();
  const navigate = useNavigate();
  const create = useCreateUser();
  const [chosen, setChosen] = useState('');
  const customer = chosen || projects?.[0]?.customer || '';
  // The role starts as the customer's default user role; picking another one is up to you.
  const [roleChoice, setRoleChoice] = useState<string | null>(null);
  const roleId = roleChoice ?? projects?.find((p) => p.customer === customer)?.defaultUserRole ?? '';
  // Which of the role's permissions the user gets; null means all of them.
  const [picked, setPicked] = useState<string[] | null>(null);
  const { data: roles } = useRoles({ customer, q: '', page: 1, size: 100 });
  const { data: catalog } = usePermissions({ customer, q: '', page: 1, size: 100 });
  const setOwn = useSetPermissions();
  const role = roles?.items.find((r) => r.id === roleId);
  const options = !role ? [] : role.permissions.includes('ALL') ? (catalog?.items ?? []).map((p) => p.id) : role.permissions;
  const permissions = picked ?? options;
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!customer) return setError('Choose a customer');
    if (!roleId) return setError('Choose a role');
    if (permissions.length === 0) return setError('Choose at least one permission');
    if (!USERNAME.test(form.username.trim())) return setError('Username must be 3-40 letters, numbers, dots, dashes or underscores');
    if (!form.email.includes('@')) return setError('Enter a valid email');
    if (form.password.length < 8) return setError('Password must be at least 8 characters');
    create.mutate({ customer, roleId, ...form }, {
      onSuccess: async (user) => {
        // Fewer than all of the role's permissions ticked: narrow the new user to them.
        if (picked && picked.length !== options.length) {
          try {
            await setOwn.mutateAsync({ customer, username: user.username, permissions: picked });
          } catch {
            // the mutation already showed the error; the user exists with all of the role's permissions
          }
        }
        navigate(`/users/${encodeURIComponent(customer)}/${encodeURIComponent(user.username)}`);
      },
      onError: (err) => setError(err instanceof ApiError ? err.message : 'Could not create the user'),
    });
  };

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">Accounts</p>
          <h1>Create user</h1>
          <p className="page-sub">Add an account to a customer with a role. Their access is whatever the role links, now and after any later change to it.</p>
        </div>
      </div>

      <form className="card" style={{ maxWidth: 560 }} onSubmit={submit}>
        <div className="form-field">
          <label htmlFor="customer">Customer</label>
          <select id="customer" value={customer} onChange={(e) => { setChosen(e.target.value); setRoleChoice(null); setPicked(null); }}>
            {projects?.map((p) => <option key={p.customer} value={p.customer}>{p.customer}</option>)}
          </select>
        </div>

        <RoleSelect customer={customer} value={roleId} onChange={(id) => { setRoleChoice(id); setPicked(null); }} showPermissions={false} />
        <MultiDropdown id="new-user-permissions" label="Permissions" options={options} value={permissions} onChange={setPicked} />

        <div className="form-row">
          <div className="form-field">
            <label htmlFor="username">Username</label>
            <input id="username" value={form.username} onChange={set('username')} required autoComplete="off" />
          </div>
          <div className="form-field">
            <label htmlFor="firstname">Name <span className="muted">(optional)</span></label>
            <input id="firstname" value={form.firstname} onChange={set('firstname')} autoComplete="off" />
          </div>
        </div>
        <div className="form-field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={form.email} onChange={set('email')} required autoComplete="off" />
        </div>
        <div className="form-field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" value={form.password} onChange={set('password')} required autoComplete="new-password" />
          <span className="hint">At least 8 characters. Share it with them securely; they can change it after signing in.</span>
        </div>

        {error && <p className="form-error">{error}</p>}
        <button type="submit" className="btn btn-primary btn-block" disabled={create.isPending}>
          {create.isPending ? 'Creating…' : 'Create user'}
        </button>
      </form>
    </>
  );
}
