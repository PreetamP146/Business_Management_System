import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, Mail } from 'lucide-react';
import { Logo } from '../components/Logo';
import { ErrorBox, Field } from '../components/ui';
import { login } from '../services/authService';

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/app/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth">
      <aside className="auth-art">
        <Logo tone="light" size={48} />
        <div>
          <h2>One view of the whole <em>Maharana Group.</em></h2>
          <p>Fish farm, chicken farm, rice mill and tractors — profit, loans, investments and documents, together.</p>
        </div>
        <small style={{ opacity: .55 }}>© {new Date().getFullYear()} Maharana Group</small>
      </aside>
      <div className="auth-form-wrap">
        <form className="auth-form" onSubmit={handleSubmit}>
          <Link to="/" className="muted" style={{ display: 'inline-flex', gap: 6, alignItems: 'center', textDecoration: 'none', marginBottom: 28 }}>
            <ArrowLeft size={15} /> Back to website
          </Link>
          <h1>Welcome back</h1>
          <p className="muted" style={{ marginTop: 0, marginBottom: 24 }}>Sign in to manage the group.</p>
          <ErrorBox message={error} />
          <Field label="Email">
            <div className="search"><Mail size={16} /><input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          </Field>
          <Field label="Password">
            <div className="search"><Lock size={16} /><input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          </Field>
          <button className="btn" type="submit" disabled={loading} style={{ width: '100%', marginTop: 8, padding: 12 }}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}
