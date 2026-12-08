import { useState } from 'react';
import { Link } from 'react-router';
import { CreatePermissionForm } from '../components/CreatePermissionForm';

/** A permission is a unique name that roles link. Backends check the names they care about. */
export function CreatePermission() {
  const [created, setCreated] = useState<string | null>(null);
  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">Access</p>
          <h1>Create permission</h1>
          <p className="page-sub">A permission is a unique name that roles link. Choose the customers that can use it.</p>
        </div>
      </div>
      <div className="card" style={{ maxWidth: 560 }}>
        <CreatePermissionForm onCreated={setCreated} />
        {created && (
          <p className="form-error" style={{ background: 'var(--tint-green)', color: '#4f7a3f', marginTop: 14 }}>
            Created “{created}”. <Link to="/permissions">View permissions</Link>
          </p>
        )}
      </div>
    </>
  );
}
