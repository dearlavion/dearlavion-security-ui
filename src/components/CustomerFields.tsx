import type { CustomerInput } from '../lib/queries';

/** What can be edited about a customer. */
export function CustomerFields({ value, onChange }: { value: CustomerInput; onChange: (value: CustomerInput) => void }) {
  return (
    <>
      <div className="form-field">
        <label htmlFor="customer-description">Description</label>
        <input id="customer-description" value={value.description} onChange={(e) => onChange({ ...value, description: e.target.value })}
          maxLength={200} autoComplete="off" />
      </div>
      <div className="form-field">
        <label htmlFor="customer-session">Session token timeout (minutes) *</label>
        <input id="customer-session" type="number" min={1} max={43200} step={1} required value={value.sessionTokenTimeout || ''}
          onChange={(e) => onChange({ ...value, sessionTokenTimeout: Number(e.target.value) })} />
      </div>
      <div className="form-field">
        <label htmlFor="customer-verification">Password reset token timeout (minutes) *</label>
        <input id="customer-verification" type="number" min={1} max={10080} step={1} required value={value.verificationTokenTimeout || ''}
          onChange={(e) => onChange({ ...value, verificationTokenTimeout: Number(e.target.value) })} />
      </div>
    </>
  );
}
