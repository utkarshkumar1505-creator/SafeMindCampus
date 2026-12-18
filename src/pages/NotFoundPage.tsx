import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';

export function NotFoundPage() {
  return (
    <main className="container section" style={{ maxWidth: 620, textAlign: 'center' }}>
      <div className="glass-panel" style={{ padding: 42 }}>
        <Compass size={42} color="var(--accent-primary)" style={{ marginBottom: 14 }} />
        <h1 style={{ fontSize: '2rem', marginBottom: 10 }}>This page took a quiet detour</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
          We couldn’t find the page you were looking for—but Sage and all our support tools are right back home.
        </p>
        <Link to="/" className="btn btn-primary">
          <Home size={16} />
          Return to SafeMind Campus
        </Link>
      </div>
    </main>
  );
}
