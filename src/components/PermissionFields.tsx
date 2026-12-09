import { useProjects } from '../lib/queries';
import { MultiDropdown } from './MultiDropdown';

export const ALL_CUSTOMERS = 'ALL';

export interface PermissionValues {
  name: string;
  customers: string[];
  description: string;
}

interface Props {
  value: PermissionValues;
  onChange: (value: PermissionValues) => void;
  readOnly?: boolean;
}

/** Name, customers and description: the same three fields for creating and editing a permission. */
export function PermissionFields({ value, onChange, readOnly = false }: Props) {
  const { data } = useProjects();
  // Keep a customer that is on the permission but no longer configured, so saving doesn't silently drop it.
  const options = [...new Set([...(data ?? []).map((p) => p.customer), ...value.customers.filter((p) => p !== ALL_CUSTOMERS)])];

  return (
    <>
      <div className="form-field">
        <label htmlFor="perm-name">Name</label>
        <input id="perm-name" value={value.name} onChange={(e) => onChange({ ...value, name: e.target.value })}
          required maxLength={60} placeholder="e.g. ORDERS_READ" autoComplete="off" readOnly={readOnly} />
      </div>
      <MultiDropdown id="perm-customers" label="Customers" options={[ALL_CUSTOMERS, ...options]} all={ALL_CUSTOMERS}
        value={value.customers} onChange={(customers) => onChange({ ...value, customers })} readOnly={readOnly} />
      <div className="form-field">
        <label htmlFor="perm-description">Description</label>
        <input id="perm-description" value={value.description} onChange={(e) => onChange({ ...value, description: e.target.value })}
          maxLength={200} autoComplete="off" readOnly={readOnly} />
      </div>
    </>
  );
}
