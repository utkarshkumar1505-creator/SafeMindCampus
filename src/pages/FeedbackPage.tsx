import React, { useState } from 'react';
import { MessageSquareHeart, ShieldAlert, PhoneCall, CheckCircle2 } from 'lucide-react';
import { INDIAN_HELPLINES } from '../data/content';
import { useApp } from '../context/AppContext';

export function FeedbackPage() {
  const { setUrgentModalOpen, notify } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [college, setCollege] = useState('');
  const [category, setCategory] = useState<'feedback' | 'problem' | 'support'>('feedback');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [crisisFlagged, setCrisisFlagged] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address or leave it blank.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please write at least 10 characters so we can understand your message.');
      return;
    }
    if (message.trim().length > 4000) {
      setError('Message must be 4000 characters or fewer.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          college: college.trim(),
          category,
          message: message.trim(),
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        // Keep typed text intact on error
        setError(data.error || 'Could not submit your message. Your text has been kept.');
        return;
      }

      setSubmitted(true);
      setCrisisFlagged(Boolean(data.crisisDetected));
      setName('');
      setEmail('');
      setCollege('');
      setMessage('');
      setWebsite('');
      notify('Thank you — your message has been saved.');
      if (data.crisisDetected) {
        setUrgentModalOpen(true);
      }
    } catch {
      setError('Network error. Your text has been kept — please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main id="main-content" className="container section" style={{ maxWidth: 760 }}>
      <div className="section-header">
        <span className="pill-chip" style={{ marginBottom: 12 }}>
          <MessageSquareHeart size={15} color="var(--accent-primary)" />
          Feedback & Support
        </span>
        <h1>Share Feedback or Report a Problem</h1>
        <p>
          Help us improve SafeMind Campus for students across India. Submissions are visible only to authorized administrators.
        </p>
      </div>

      {/* Clear non-emergency notice */}
      <div
        role="note"
        style={{
          padding: 16,
          borderRadius: 14,
          background: 'var(--accent-urgent-soft)',
          border: '1px solid var(--accent-urgent)',
          marginBottom: 24,
          display: 'flex',
          gap: 12,
          alignItems: 'flex-start',
        }}
      >
        <ShieldAlert size={22} color="var(--accent-urgent)" style={{ flexShrink: 0, marginTop: 2 }} />
        <div style={{ fontSize: '0.94rem' }}>
          <strong>This form is not for emergencies.</strong> Nobody monitors submissions 24/7, and we cannot promise an immediate reply. If you are in distress or immediate danger, please call{' '}
          <strong>Tele-MANAS (14416 / 1800-891-4416)</strong> or <strong>112</strong> right now.
        </div>
      </div>

      {/* Prominent helplines block if a submitted message suggested a crisis */}
      {crisisFlagged && (
        <section
          aria-live="assertive"
          className="card"
          style={{
            marginBottom: 24,
            border: '2px solid var(--accent-urgent)',
            background: 'var(--bg-surface-solid)',
          }}
        >
          <h2 style={{ fontSize: '1.25rem', color: 'var(--accent-urgent)', marginBottom: 8 }}>
            Are you safe right now? Free, 24/7 support is available
          </h2>
          <p style={{ marginTop: 0, color: 'var(--text-secondary)' }}>
            Your message sounded heavy. Please reach out to someone who can be with you right now:
          </p>
          <div className="grid-2" style={{ gap: 10 }}>
            {INDIAN_HELPLINES.map((h) => (
              <div key={h.name} style={{ padding: 10, borderRadius: 12, background: 'var(--bg-surface-muted)' }}>
                <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{h.name}</div>
                <div style={{ color: 'var(--accent-primary)', fontWeight: 700 }}>
                  <PhoneCall size={13} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  {h.number}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{h.hours}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {submitted && !crisisFlagged && (
        <div
          role="status"
          style={{
            padding: 14,
            borderRadius: 12,
            background: 'var(--accent-primary-soft)',
            color: 'var(--accent-primary)',
            marginBottom: 20,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <CheckCircle2 size={18} />
          <span>Thank you for sharing! Your submission has been saved privately for the admin.</span>
        </div>
      )}

      <div className="card">
        {error && (
          <div
            role="alert"
            style={{
              padding: 12,
              borderRadius: 12,
              background: 'var(--accent-urgent-soft)',
              color: 'var(--accent-urgent)',
              marginBottom: 16,
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* Hidden honeypot field for spam bots */}
          <div style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }} aria-hidden="true">
            <label htmlFor="fb-website">Leave this blank</label>
            <input
              id="fb-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <div className="grid-2" style={{ gap: 12 }}>
            <div className="field">
              <label htmlFor="fb-name">Name (optional)</label>
              <input
                id="fb-name"
                className="input"
                type="text"
                maxLength={100}
                placeholder="Your name or nickname"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="fb-email">Email (optional)</label>
              <input
                id="fb-email"
                className="input"
                type="email"
                maxLength={254}
                placeholder="you@college.ac.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="grid-2" style={{ gap: 12 }}>
            <div className="field">
              <label htmlFor="fb-college">College / University (optional)</label>
              <input
                id="fb-college"
                className="input"
                type="text"
                maxLength={150}
                placeholder="e.g., IIT Delhi, DU, NITK"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="fb-category">Category</label>
              <select
                id="fb-category"
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value as 'feedback' | 'problem' | 'support')}
              >
                <option value="feedback">Feedback</option>
                <option value="problem">Problem / Bug</option>
                <option value="support">Support</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="fb-message">Message (required)</label>
            <textarea
              id="fb-message"
              className="textarea"
              required
              minLength={10}
              maxLength={4000}
              rows={5}
              placeholder="Tell us what's working, what broke, or how we can help…"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
              {message.length} / 4000 characters
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Submitting…' : 'Submit feedback'}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
