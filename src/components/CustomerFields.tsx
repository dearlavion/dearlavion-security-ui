import type { CustomerInput } from '../lib/queries';

/** The two things that can be edited about a customer. */
export function CustomerFields({ value, onChange }: { value: CustomerInput; onChange: (value: CustomerInput) => void }) {
  return (
    <>
      <div className="form-field">
        <label htmlFor="customer-description">Description</label>
        <input id="customer-description" value={value.description} onChange={(e) => onChange({ ...value, description: e.target.value })}
          maxLength={200} autoComplete="off" />
      </div>
      <div className="form-field">
        <label htmlFor="customer-session">Session timeout (hours)</label>
        <input id="customer-session" type="number" min={1} max={720} step={1} required value={value.session || ''}
          onChange={(e) => onChange({ ...value, session: Number(e.target.value) })} />
      </div>
    </>
  );
}
