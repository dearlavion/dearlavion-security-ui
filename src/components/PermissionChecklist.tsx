import type { PermissionItem } from '../lib/types';
import styles from './PermissionChecklist.module.css';

interface Props {
  options: PermissionItem[];
  value: string[];
  onChange: (keys: string[]) => void;
}

/** Tick the permissions a role links. */
export function PermissionChecklist({ options, value, onChange }: Props) {
  if (options.length === 0) return <p className="muted">No permissions to choose from yet.</p>;
  const toggle = (key: string) => onChange(value.includes(key) ? value.filter((k) => k !== key) : [...value, key]);
  return (
    <div className={styles.options} role="group" aria-label="Permissions">
      {options.map((p) => (
        <label key={p.id} className={`${styles.option} ${value.includes(p.key) ? styles.selected : ''}`}>
          <input type="checkbox" checked={value.includes(p.key)} onChange={() => toggle(p.key)} />
          <span>
            <strong>{p.key}</strong>
            {p.description && <span className="muted">{p.description}</span>}
          </span>
        </label>
      ))}
    </div>
  );
}
