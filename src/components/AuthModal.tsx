import React, { useState } from 'react';
import { Mail, Lock, User, CheckCircle2, Loader2 } from 'lucide-react';
import { Modal } from './Modal';
import { useApp } from '../context/AppContext';

const GOOGLE_SAMPLE_ACCOUNTS = [
  { name: 'Aarav Sharma', email: 'aarav.sharma@iitd.ac.in' },
  { name: 'Ananya Iyer', email: 'ananya.iyer@du.ac.in' },
  { name: 'Rohan Verma', email: 'rohan.verma@nitk.edu.in' },
];

export function AuthModal() {
  const { authModalOpen, setAuthModalOpen, refreshUser, notify } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Google account picker & animated states
  const [googleStep, setGoogleStep] = useState<'idle' | 'pick' | 'connecting' | 'slow' | 'success'>('idle');
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');
  const [customGoogleName, setCustomGoogleName] = useState('');

  const resetAndClose = () => {
    setError('');
    setGoogleStep('idle');
    setAuthModalOpen(false);
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (mode === 'register') {
      if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
        setError('Password must be at least 8 characters with at least one letter and one number.');
        return;
      }
    } else if (!password) {
      setError('Please enter your password.');
      return;
    }
    setSubmitting(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password, name }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not sign in.');
      } else {
        await refreshUser();
        notify(mode === 'login' ? 'Welcome back to SafeMind Campus.' : 'Your private account is ready.');
        resetAndClose();
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSelect = async (account: { name: string; email: string }) => {
    setError('');
    setGoogleStep('connecting');

    const slowTimer = setTimeout(() => {
      setGoogleStep((curr) => (curr === 'connecting' ? 'slow' : curr));
    }, 1100);

    try {
      await new Promise((r) => setTimeout(r, 1700));
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(account),
      });
      clearTimeout(slowTimer);
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Google sign-in failed.');
        setGoogleStep('pick');
        return;
      }
      setGoogleStep('success');
      await refreshUser();
      setTimeout(() => {
        notify(`Signed in as ${account.name || account.email}`);
        resetAndClose();
      }, 850);
    } catch {
      clearTimeout(slowTimer);
      setError('Could not reach Google sign-in.');
      setGoogleStep('pick');
    }
  };

  return (
    <Modal
      open={authModalOpen}
      onClose={resetAndClose}
      title={
        googleStep !== 'idle'
          ? 'Continue with Google'
          : mode === 'login'
          ? 'Sign in to your private space'
          : 'Create your private account'
      }
      subtitle="Your profile, journal, moods, and Sage chats stay completely private to you."
      maxWidth={460}
    >
      {error && (
        <div
          role="alert"
          style={{
            padding: '10px 14px',
            borderRadius: 12,
            background: 'var(--accent-urgent-soft)',
            color: 'var(--accent-urgent)',
            fontSize: '0.9rem',
            marginBottom: 16,
          }}
        >
          {error}
        </div>
      )}

      {googleStep === 'idle' && (
        <>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ width: '100%', marginBottom: 16 }}
            onClick={() => setGoogleStep('pick')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            Continue with Google
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }} />
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>or with email</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }} />
          </div>

          <form onSubmit={handleEmailSubmit}>
            {mode === 'register' && (
              <div className="field">
                <label htmlFor="auth-name">First name or nickname</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="auth-name"
                    className="input"
                    type="text"
                    placeholder="How Sage can address you"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="field">
              <label htmlFor="auth-email">Email address</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="auth-email"
                  className="input"
                  type="email"
                  required
                  placeholder="you@college.ac.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                className="input"
                type="password"
                required
                minLength={mode === 'register' ? 8 : 1}
                maxLength={128}
                placeholder={mode === 'register' ? '8+ chars with a letter & number' : 'Enter your password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
              {submitting ? <Loader2 size={18} className="spin" /> : mode === 'login' ? <Lock size={16} /> : <Mail size={16} />}
              {mode === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 16, marginBottom: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            {mode === 'login' ? 'New to SafeMind Campus? ' : 'Already have an account? '}
            <button
              type="button"
              className="btn-ghost"
              style={{ border: 0, background: 'none', color: 'var(--accent-primary)', fontWeight: 600, cursor: 'pointer', padding: 0 }}
              onClick={() => {
                setError('');
                setMode(mode === 'login' ? 'register' : 'login');
              }}
            >
              {mode === 'login' ? 'Create an account' : 'Sign in'}
            </button>
          </p>
        </>
      )}

      {googleStep === 'pick' && (
        <div>
          <p style={{ marginTop: 0, color: 'var(--text-secondary)', fontSize: '0.93rem' }}>
            Choose which Google account to use with SafeMind Campus:
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
            {GOOGLE_SAMPLE_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                className="card"
                style={{
                  padding: '12px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
                onClick={() => handleGoogleSelect(acc)}
              >
                <span
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    background: 'var(--accent-primary-soft)',
                    color: 'var(--accent-primary)',
                    display: 'grid',
                    placeItems: 'center',
                    fontWeight: 700,
                  }}
                >
                  {acc.name[0]}
                </span>
                <div>
                  <div style={{ fontWeight: 600 }}>{acc.name}</div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>{acc.email}</div>
                </div>
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!customGoogleEmail.trim()) return;
              handleGoogleSelect({ name: customGoogleName.trim() || 'Student', email: customGoogleEmail.trim() });
            }}
            style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 14 }}
          >
            <div style={{ fontSize: '0.86rem', fontWeight: 600, marginBottom: 8, color: 'var(--text-secondary)' }}>
              Or use another Google account:
            </div>
            <div className="grid-2" style={{ gap: 10, marginBottom: 10 }}>
              <input
                className="input"
                type="text"
                placeholder="Your name"
                aria-label="Google account name"
                value={customGoogleName}
                onChange={(e) => setCustomGoogleName(e.target.value)}
              />
              <input
                className="input"
                type="email"
                required
                placeholder="you@gmail.com"
                aria-label="Google email address"
                value={customGoogleEmail}
                onChange={(e) => setCustomGoogleEmail(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setGoogleStep('idle')}>
                Back
              </button>
              <button type="submit" className="btn btn-primary btn-sm">
                <User size={15} />
                Continue
              </button>
            </div>
          </form>
        </div>
      )}

      {(googleStep === 'connecting' || googleStep === 'slow' || googleStep === 'success') && (
        <div style={{ textAlign: 'center', padding: '28px 10px' }}>
          {googleStep === 'success' ? (
            <>
              <CheckCircle2 size={44} color="var(--accent-primary)" style={{ marginBottom: 12 }} />
              <h3 style={{ marginBottom: 6 }}>Connected!</h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Opening your private SafeMind space…</p>
            </>
          ) : (
            <>
              <Loader2 size={40} color="var(--accent-primary)" style={{ marginBottom: 12, animation: 'spin 1s linear infinite' }} />
              <h3 style={{ marginBottom: 6 }}>
                {googleStep === 'connecting' ? 'Connecting to Google…' : 'Taking a while…'}
              </h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                {googleStep === 'connecting'
                  ? 'Verifying your account securely.'
                  : 'Still finalizing your private session—almost there.'}
              </p>
            </>
          )}
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </Modal>
  );
}
