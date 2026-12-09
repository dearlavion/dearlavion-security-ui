import { useRoles } from '../lib/queries';
import type { AccountType } from '../lib/types';
import { PermissionChips } from './Badges';

interface Props {
  customer: string;
  value: string;
  onChange: (roleId: string) => void;
  /** Only roles of this account type, e.g. admin roles when approving an admin request. */
  accountType?: AccountType;
  label?: string;
  id?: string;
  /** Show what the chosen role gives under the dropdown. */
  showPermissions?: boolean;
}

/** The roles a customer can assign. Shows what the chosen one gives. */
export function RoleSelect({ customer, value, onChange, accountType, label = 'Role', id = 'role-select', showPermissions = true }: Props) {
  const { data, isPending } = useRoles({ customer, q: '', page: 1, size: 100 });
  const roles = (data?.items ?? []).filter((r) => !accountType || r.accountType === accountType);
  const chosen = roles.find((r) => r.id === value);
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} disabled={!customer} required>
        {/* Only while nothing is chosen yet; once there is a role, it can only be swapped for another. */}
        {!value && <option value="" disabled>{isPending ? 'Loading…' : roles.length === 0 ? 'No roles yet' : 'Choose a role…'}</option>}
        {roles.map((role) => <option key={role.id} value={role.id}>{role.id}</option>)}
      </select>
      {showPermissions && chosen && <PermissionChips keys={chosen.permissions} max={6} />}
      {!isPending && roles.length === 0 && <span className="hint">Create a role first under Role → Create.</span>}
    </div>
  );
}
