import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, EyeOff, Download, Trash2 } from 'lucide-react';

export function PrivacyPage() {
  return (
    <main className="container section" style={{ maxWidth: 820 }}>
      <div className="section-header">
        <span className="pill-chip" style={{ marginBottom: 12 }}>
          <ShieldCheck size={15} color="var(--accent-primary)" />
          Privacy & Safety Commitments
        </span>
        <h1>Privacy Policy & Data Protection</h1>
        <p>
          SafeMind Campus is built for Indian college students with privacy-first defaults aligned with the Digital Personal Data Protection (DPDP) Act, 2023.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <section className="card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Lock size={18} color="var(--accent-primary)" />
            1. What stays private to you
          </h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            Your profile details, Sage chat history, private journal entries, mood check-ins, and saved resource guides are strictly isolated to your account. No college administrator, parent, or other student can view them. When the server has a Gemini API key configured, messages sent to Sage may be sent to <strong>Google Gemini</strong> to generate responses—please avoid sharing real names, phone numbers, or sensitive identifiers in chat.
          </p>
        </section>

        <section className="card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
            <EyeOff size={18} color="var(--accent-primary)" />
            2. Anonymous Community Forum
          </h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            Community posts and replies never display usernames, emails, colleges, or author IDs. Your browser receives an opaque anonymous ownership token solely so you can delete your own posts.
          </p>
        </section>

        <section className="card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Download size={18} color="var(--accent-primary)" />
            3. Your Data Rights (Export & Erasure)
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: 0 }}>
            Signed-in students can download a full JSON copy of their personal data (including profile, chats, journal entries, mood check-ins, saved guides, therapy interest requests, and authored forum posts/replies) or permanently delete their account and all associated records at any time from their{' '}
            <Link to="/profile" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
              Profile page
            </Link>.
          </p>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Essential session cookies (<code>sm_session</code>, <code>sm_guest</code>) are HttpOnly and used strictly for authentication and anonymous post ownership—never for advertising or third-party tracking.
          </p>
        </section>

        <section className="card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Trash2 size={18} color="var(--accent-urgent)" />
            4. Non-Clinical Disclaimer
          </h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            Sage is an AI peer listener, not a licensed therapist or doctor. SafeMind Campus is not a replacement for professional medical or psychological care. If you are in immediate danger, please call <strong>112</strong> or <strong>Tele-MANAS (14416)</strong>.
          </p>
        </section>
      </div>
    </main>
  );
}
