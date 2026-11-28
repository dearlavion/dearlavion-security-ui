import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { Overlay } from '../components/Overlay';
import { resetPassword } from '../lib/authApi';
import { ApiError } from '../lib/errors';
import { useSession } from '../lib/session';

/** Where the emailed link lands: /reset-password#token=… */
export function ResetPassword() {
  const navigate = useNavigate();
  const { hash } = useLocation();
  const signOut = useSession((s) => s.signOut);
  const [token] = useState(() => new URLSearchParams(hash.slice(1)).get('token') ?? '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Keep the token out of the address bar and history once it has been read.
  useEffect(() => {
    if (hash) navigate('/reset-password', { replace: true });
  }, [hash, navigate]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) return setError('Password must be at least 8 characters');
    if (password !== confirm) return setError('The passwords don’t match');
    setBusy(true);
    try {
      await resetPassword(token, password);
      // The server has ended this account's sessions, so drop any local one too.
      signOut();
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not reset the password');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Overlay eyebrow="Superadmin" title="Reset password" onClose={() => navigate('/login')}>
      {done ? (
        <p className="muted" role="status">Your password has been changed. You can log in with it now.</p>
      ) : !token ? (
        <p className="form-error">
          This reset link is incomplete. Open the link from your email again, or <Link to="/forgot-password">request a new one</Link>.
        </p>
      ) : (
        <form onSubmit={submit}>
          <div className="form-field">
            <label htmlFor="password">New password</label>
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="new-password" />
            <span className="hint">At least 8 characters.</span>
          </div>
          <div className="form-field">
            <label htmlFor="confirm">Confirm new password</label>
            <input id="confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required autoComplete="new-password" />
          </div>
          {error && (
            <p className="form-error">
              {error}{error === 'Invalid or expired token' && <>. <Link to="/forgot-password">Request a new link</Link></>}
            </p>
          )}
          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Saving…' : 'Set new password'}
          </button>
        </form>
      )}
      <p style={{ marginTop: 16 }}><Link to="/login">Back to log in</Link></p>
    </Overlay>
  );
}
