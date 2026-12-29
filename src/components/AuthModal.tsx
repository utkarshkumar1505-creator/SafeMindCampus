import React, { useEffect, useRef, useState } from 'react';
import { Mail, Lock, Loader2 } from 'lucide-react';
import { Modal } from './Modal';
import { useApp } from '../context/AppContext';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (opts: { client_id: string; callback: (resp: { credential: string }) => void }) => void;
          renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
        };
      };
    };
  }
}

export function AuthModal() {
  const { authModalOpen, setAuthModalOpen, refreshUser, notify } = useApp();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [googleClientId, setGoogleClientId] = useState<string | null>(null);
  const [configLoaded, setConfigLoaded] = useState(false);
  const googleBtnRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!authModalOpen) return;
    let cancelled = false;
    fetch('/api/config')
      .then((r) => (r.ok ? r.json() : { googleClientId: null }))
      .then((d) => {
        if (!cancelled) {
          setGoogleClientId(d.googleClientId || null);
          setConfigLoaded(true);
        }
      })
      .catch(() => {
        if (!cancelled) setConfigLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [authModalOpen]);

  useEffect(() => {
    if (!authModalOpen || !googleClientId || !googleBtnRef.current || (mode !== 'login' && mode !== 'register')) return;

    const handleCredential = async (resp: { credential: string }) => {
      setError('');
      setSubmitting(true);
      try {
        const res = await fetch('/api/auth/google', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ idToken: resp.credential }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Google sign-in failed.');
          return;
        }
        await refreshUser();
        notify('Signed in with Google.');
        resetAndClose();
      } catch {
        setError('Could not complete Google sign-in.');
      } finally {
        setSubmitting(false);
      }
    };

    const initButton = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.initialize({ client_id: googleClientId, callback: handleCredential });
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: 360,
        text: 'continue_with',
      });
    };

    if (window.google?.accounts?.id) {
      initButton();
      return;
    }

    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener('load', initButton);
      return () => existing.removeEventListener('load', initButton);
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initButton;
    document.head.appendChild(script);
  }, [authModalOpen, googleClientId, mode]);

  const resetAndClose = () => {
    setError('');
    setInfoMessage('');
    setMode('login');
    setAuthModalOpen(false);
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    if (mode === 'forgot') {
      if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError('Please enter a valid email address.');
        return;
      }
      setSubmitting(true);
      try {
        const res = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Could not request password reset.');
        } else {
          setInfoMessage(data.message || 'If an account matches that email, a reset token has been generated.');
          if (data.devResetToken) setResetToken(data.devResetToken);
          setMode('reset');
        }
      } catch {
        setError('Network error. Please try again.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'reset') {
      if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
        setError('New password must be at least 8 characters with at least one letter and one number.');
        return;
      }
      setSubmitting(true);
      try {
        const res = await fetch('/api/auth/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: resetToken, newPassword: password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Could not reset password.');
        } else {
          setPassword('');
          setResetToken('');
          setInfoMessage('Password updated. You can sign in now.');
          setMode('login');
        }
      } catch {
        setError('Network error. Please try again.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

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

  const title =
    mode === 'login'
      ? 'Sign in to your private space'
      : mode === 'register'
      ? 'Create your private account'
      : mode === 'forgot'
      ? 'Reset your password'
      : 'Choose a new password';

  return (
    <Modal
      open={authModalOpen}
      onClose={resetAndClose}
      title={title}
      subtitle="Your profile, journal, moods, and Sage chats stay isolated to your account."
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

      {infoMessage && (
        <div
          role="status"
          style={{
            padding: '10px 14px',
            borderRadius: 12,
            background: 'var(--accent-primary-soft)',
            color: 'var(--accent-primary)',
            fontSize: '0.9rem',
            marginBottom: 16,
          }}
        >
          {infoMessage}
        </div>
      )}

      {(mode === 'login' || mode === 'register') && (
        <>
          {googleClientId ? (
            <div ref={googleBtnRef} style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }} />
          ) : (
            configLoaded && (
              <p
                style={{
                  fontSize: '0.84rem',
                  color: 'var(--text-muted)',
                  background: 'var(--bg-surface-muted)',
                  padding: '8px 12px',
                  borderRadius: 10,
                  marginTop: 0,
                  marginBottom: 16,
                }}
              >
                Google Sign-In is not configured on this server yet. Please use email and password below.
              </p>
            )
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }} />
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>with email</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }} />
          </div>
        </>
      )}

      <form onSubmit={handleEmailSubmit}>
        {mode === 'register' && (
          <div className="field">
            <label htmlFor="auth-name">First name or nickname</label>
            <input
              id="auth-name"
              className="input"
              type="text"
              maxLength={100}
              placeholder="How Sage can address you"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        )}

        {(mode === 'login' || mode === 'register' || mode === 'forgot') && (
          <div className="field">
            <label htmlFor="auth-email">Email address</label>
            <input
              id="auth-email"
              className="input"
              type="email"
              required
              maxLength={254}
              placeholder="you@college.ac.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        )}

        {mode === 'reset' && (
          <div className="field">
            <label htmlFor="auth-reset-token">Reset token</label>
            <input
              id="auth-reset-token"
              className="input"
              type="text"
              required
              placeholder="Paste your reset token"
              value={resetToken}
              onChange={(e) => setResetToken(e.target.value)}
            />
          </div>
        )}

        {(mode === 'login' || mode === 'register' || mode === 'reset') && (
          <div className="field">
            <label htmlFor="auth-password">{mode === 'reset' ? 'New password' : 'Password'}</label>
            <input
              id="auth-password"
              className="input"
              type="password"
              required
              minLength={mode === 'login' ? 1 : 8}
              maxLength={128}
              placeholder={mode === 'login' ? 'Enter your password' : '8+ chars with a letter & number'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        )}

        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
          {submitting ? (
            <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
          ) : mode === 'login' ? (
            <Lock size={16} />
          ) : (
            <Mail size={16} />
          )}
          {mode === 'login'
            ? 'Sign in'
            : mode === 'register'
            ? 'Create account'
            : mode === 'forgot'
            ? 'Request reset token'
            : 'Update password'}
        </button>
      </form>

      <div style={{ textAlign: 'center', marginTop: 16, fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 6 }}>
        {mode === 'login' && (
          <button
            type="button"
            className="btn-ghost"
            style={{ border: 0, background: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0, fontSize: '0.85rem' }}
            onClick={() => {
              setError('');
              setInfoMessage('');
              setMode('forgot');
            }}
          >
            Forgot password?
          </button>
        )}
        <div>
          {mode === 'login' ? 'New to SafeMind Campus? ' : 'Already have an account? '}
          <button
            type="button"
            className="btn-ghost"
            style={{ border: 0, background: 'none', color: 'var(--accent-primary)', fontWeight: 600, cursor: 'pointer', padding: 0 }}
            onClick={() => {
              setError('');
              setInfoMessage('');
              setMode(mode === 'login' ? 'register' : 'login');
            }}
          >
            {mode === 'login' ? 'Create an account' : 'Sign in'}
          </button>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </Modal>
  );
}
