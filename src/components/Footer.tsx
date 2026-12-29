import React from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, PhoneCall } from 'lucide-react';
import { INDIAN_HELPLINES } from '../data/content';
import { useApp } from '../context/AppContext';

export function Footer() {
  const { t } = useApp();
  return (
    <footer
      style={{
        borderTop: '1px solid var(--border-subtle)',
        background: 'var(--bg-glass)',
        padding: '48px 0 32px',
        marginTop: 40,
      }}
    >
      <div className="container">
        <div className="grid-3" style={{ gap: 28, marginBottom: 32 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  background: 'var(--accent-primary)',
                  color: '#fff',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <HeartHandshake size={18} />
              </span>
              <span className="font-serif" style={{ fontSize: '1.15rem', fontWeight: 600 }}>
                SafeMind Campus
              </span>
            </div>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              {t.footerTagline}
            </p>
          </div>

          <div>
            <h3 style={{ fontSize: '1rem', marginBottom: 10 }}>Explore</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
              <Link to="/exercises">Guided Exercises</Link>
              <Link to="/resources">Indian Resources Directory</Link>
              <Link to="/journal">Private Journal</Link>
              <Link to="/mood">Mood Tracker</Link>
              <Link to="/profile">Your Profile</Link>
              <Link to="/feedback">Feedback & Support</Link>
              <Link to="/privacy">Privacy & Data Protection</Link>
            </div>
          </div>

          <div>
            <h3 style={{ fontSize: '1rem', marginBottom: 10 }}>24/7 Indian Crisis Numbers</h3>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              {INDIAN_HELPLINES.map((h) => (
                <li key={h.name}>
                  <PhoneCall size={13} style={{ verticalAlign: 'middle', marginRight: 6, color: 'var(--accent-primary)' }} />
                  <strong>{h.name.split(' (')[0]}:</strong> {h.number}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid var(--border-subtle)',
            paddingTop: 18,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: 12,
            fontSize: '0.85rem',
            color: 'var(--text-muted)',
          }}
        >
          <span>© {new Date().getFullYear()} SafeMind Campus. Free & confidential student support.</span>
          <strong style={{ color: 'var(--text-secondary)' }}>{t.footerDisclaimer}</strong>
        </div>
      </div>
    </footer>
  );
}
