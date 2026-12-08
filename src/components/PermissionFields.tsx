import { useProjects } from '../lib/queries';
import styles from './PermissionFields.module.css';

export const ALL_PROJECTS = 'ALL';

export interface PermissionValues {
  name: string;
  projects: string[];
  description: string;
}

interface Props {
  value: PermissionValues;
  onChange: (value: PermissionValues) => void;
  readOnly?: boolean;
}

/** Name, projects and description: the same three fields for creating and editing a permission. */
export function PermissionFields({ value, onChange, readOnly = false }: Props) {
  const { data } = useProjects();
  const all = value.projects.includes(ALL_PROJECTS);
  // Keep a project that is on the permission but no longer configured, so saving doesn't silently drop it.
  const options = [...new Set([...(data ?? []).map((p) => p.customer), ...value.projects.filter((p) => p !== ALL_PROJECTS)])];

  const toggle = (project: string) => {
    const projects = value.projects.includes(project)
      ? value.projects.filter((p) => p !== project)
      : project === ALL_PROJECTS ? [ALL_PROJECTS] : [...value.projects, project];
    onChange({ ...value, projects });
  };

  return (
    <>
      <div className="form-field">
        <label htmlFor="perm-name">Name</label>
        <input id="perm-name" value={value.name} onChange={(e) => onChange({ ...value, name: e.target.value })}
          required maxLength={60} placeholder="e.g. ORDERS_READ" autoComplete="off" readOnly={readOnly} />
      </div>
      <div className="form-field">
        <span className={styles.label} id="perm-projects">Customers</span>
        {readOnly ? (
          <input value={value.projects.join(', ') || 'None'} readOnly aria-labelledby="perm-projects" />
        ) : (
          <details className={styles.dropdown}>
            <summary aria-labelledby="perm-projects">{value.projects.join(', ') || 'None'}</summary>
            <div className={styles.menu} role="group" aria-labelledby="perm-projects">
              {[ALL_PROJECTS, ...options].map((project) => (
                <label key={project} className={styles.option}>
                  <input type="checkbox" checked={value.projects.includes(project)} disabled={all && project !== ALL_PROJECTS}
                    onChange={() => toggle(project)} />
                  <span>{project}</span>
                </label>
              ))}
            </div>
          </details>
        )}
      </div>
      <div className="form-field">
        <label htmlFor="perm-description">Description</label>
        <input id="perm-description" value={value.description} onChange={(e) => onChange({ ...value, description: e.target.value })}
          maxLength={200} autoComplete="off" readOnly={readOnly} />
      </div>
    </>
  );
}
