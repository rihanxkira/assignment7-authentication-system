import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckSquare, Lock, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function getPasswordStrength(password) {
  const checks = [
    password.length >= 8,
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];
  const score = checks.filter(Boolean).length;
  const labels = ['Enter a password', 'Very weak', 'Weak', 'Fair', 'Strong', 'Very strong'];

  return {
    score,
    label: password ? labels[score] : labels[0],
  };
}

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const fromPath = location.state?.from
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : '/dashboard';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');
  const passwordStrength = getPasswordStrength(password);

  if (isAuthenticated) {
    return <Navigate to={fromPath} replace />;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const normalizedUsername = username.trim();
    if (!normalizedUsername || !password) {
      setError('Username and password are both required.');
      return;
    }

    try {
      login({ username: normalizedUsername, remember });
      navigate(fromPath, { replace: true });
    } catch (loginError) {
      setError(loginError.message);
    }
  }

  return (
    <div className="login-shell">
      <div className="login-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div className="brand-mark" style={{ width: 42, height: 42 }}>
            <CheckSquare size={22} />
          </div>
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: 800 }}>TaskFlow</h1>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Protected Task Manager Workspace
            </p>
          </div>
        </div>

        {location.state?.from && (
          <div className="notice-banner">
            <ShieldAlert size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>
              Protected Route: Sign in to access <strong>{fromPath}</strong>.
            </span>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
        >
          <div className="form-field">
            <label htmlFor="login-username" className="form-label">
              Username
            </label>
            <input
              id="login-username"
              type="text"
              className="form-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              autoComplete="username"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-password" className="form-label">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              autoComplete="current-password"
              required
            />
            <div className="password-strength" aria-live="polite">
              <div
                className="password-strength-track"
                role="meter"
                aria-label="Password strength"
                aria-valuemin={0}
                aria-valuemax={5}
                aria-valuenow={passwordStrength.score}
              >
                <span
                  className={`password-strength-fill strength-${passwordStrength.score}`}
                  style={{ width: `${passwordStrength.score * 20}%` }}
                />
              </div>
              <span className="form-hint">
                Password strength: <strong>{passwordStrength.label}</strong>
              </span>
            </div>
          </div>

          <label className="remember-option" htmlFor="remember-user">
            <input
              id="remember-user"
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            <span>Remember me on this device</span>
          </label>

          <p className="auth-demo-note">
            Demo authentication only: any non-empty username and password will sign in.
          </p>

          {error && <div className="form-error">{error}</div>}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '10px 14px' }}
          >
            <Lock size={15} />
            Sign In to Workspace
            <ArrowRight size={15} />
          </button>
        </form>
      </div>
    </div>
  );
}
