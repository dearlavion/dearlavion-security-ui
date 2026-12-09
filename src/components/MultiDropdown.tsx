import styles from './MultiDropdown.module.css';

interface Props {
  id: string;
  label: string;
  options: string[];
  value: string[];
  onChange: (value: string[]) => void;
  readOnly?: boolean;
  /** An option that stands for everything: picking it replaces the rest. */
  all?: string;
}

/** A dropdown of checkboxes for picking several values. Read-only, it just shows them. */
export function MultiDropdown({ id, label, options, value, onChange, readOnly = false, all }: Props) {
  const everything = all !== undefined && value.includes(all);
  const toggle = (option: string) =>
    onChange(value.includes(option) ? value.filter((v) => v !== option) : option === all ? [option] : [...value, option]);

  return (
    <div className="form-field">
      <span className={styles.label} id={id}>{label}</span>
      {readOnly ? (
        <input value={value.join(', ') || 'None'} readOnly aria-labelledby={id} />
      ) : (
        <details className={styles.dropdown}>
          <summary aria-labelledby={id}>{value.join(', ') || 'None'}</summary>
          <div className={styles.menu} role="group" aria-labelledby={id}>
            {options.length === 0 && <span className="muted">Nothing to choose from.</span>}
            {options.map((option) => (
              <label key={option} className={styles.option}>
                <input type="checkbox" checked={value.includes(option)} disabled={everything && option !== all}
                  onChange={() => toggle(option)} />
                <span>{option}</span>
              </label>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
