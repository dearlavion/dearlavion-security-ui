import { usePermissions, useProjects } from '../lib/queries';
import type { PermissionItem } from '../lib/types';
import { MultiDropdown } from './MultiDropdown';
import { ALL_CUSTOMERS } from './PermissionFields';

export interface RoleValues {
  name: string;
  description: string;
  customers: string[];
  permissions: string[];
}

/** A role for no customer, or for ALL, can only link permissions open to ALL; otherwise ones open to every chosen customer too. */
function allowed(permission: PermissionItem, customers: string[]) {
  if (permission.customers.includes(ALL_CUSTOMERS)) return true;
  return customers.length > 0 && !customers.includes(ALL_CUSTOMERS) && customers.every((c) => permission.customers.includes(c));
}

interface Props {
  value: RoleValues;
  onChange: (value: RoleValues) => void;
  readOnly?: boolean;
}

/** Name, description, customers and permissions: the same fields for creating and editing a role. */
export function RoleFields({ value, onChange, readOnly = false }: Props) {
  const { data: customers } = useProjects();
  const { data: permissions } = usePermissions({ customer: '', q: '', page: 1, size: 100 });
  // Keep a customer that is on the role but no longer listed, so saving doesn't silently drop it.
  const customerOptions = [...new Set([...(customers ?? []).map((c) => c.customer), ...value.customers.filter((c) => c !== ALL_CUSTOMERS)])];
  const permissionOptions = (permissions?.items ?? []).filter((p) => allowed(p, value.customers)).map((p) => p.id);

  // Changing the customers drops the permissions that no longer fit them.
  const setCustomers = (next: string[]) => {
    const fits = new Set((permissions?.items ?? []).filter((p) => allowed(p, next)).map((p) => p.id));
    onChange({ ...value, customers: next, permissions: permissions ? value.permissions.filter((p) => fits.has(p)) : value.permissions });
  };

  return (
    <>
      <div className="form-field">
        <label htmlFor="role-name">Name</label>
        <input id="role-name" value={value.name} onChange={(e) => onChange({ ...value, name: e.target.value })}
          required maxLength={60} placeholder="e.g. STORE_MANAGER" autoComplete="off" readOnly={readOnly} />
      </div>
      <div className="form-field">
        <label htmlFor="role-description">Description</label>
        <input id="role-description" value={value.description} onChange={(e) => onChange({ ...value, description: e.target.value })}
          maxLength={200} autoComplete="off" readOnly={readOnly} />
      </div>
      <MultiDropdown id="role-customers" label="Customers" options={[ALL_CUSTOMERS, ...customerOptions]} all={ALL_CUSTOMERS}
        value={value.customers} onChange={setCustomers} readOnly={readOnly} />
      <MultiDropdown id="role-permissions" label="Permissions" options={permissionOptions}
        value={value.permissions} onChange={(next) => onChange({ ...value, permissions: next })} readOnly={readOnly} />
    </>
  );
}
