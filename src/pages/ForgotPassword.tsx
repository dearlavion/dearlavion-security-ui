import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { Overlay } from '../components/Overlay';
import { forgotPassword } from '../lib/authApi';
import { ApiError } from '../lib/errors';

export function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await forgotPassword(email);
      setSent(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not send the reset link');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Overlay eyebrow="Superadmin" title="Forgot password" onClose={() => navigate('/login')}>
      {sent ? (
        <p className="muted" role="status" style={{ marginBottom: 20 }}>
          If a superadmin account uses that email, a reset link is on its way. Check your spam folder too.
        </p>
      ) : (
        <form onSubmit={submit}>
          <div className="form-field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </div>
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
      )}
      <p style={{ marginTop: 16 }}><Link to="/login">Back to log in</Link></p>
    </Overlay>
  );
}
