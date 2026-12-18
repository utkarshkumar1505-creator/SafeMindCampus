import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MessageCircleHeart, Trash2, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface ConvSummary {
  id: string;
  title: string;
  mood: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
}

export function ChatHistoryPage() {
  const { user, authLoading, setAuthModalOpen, notify } = useApp();
  const [conversations, setConversations] = useState<ConvSummary[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetch('/api/conversations', { credentials: 'include' })
        .then((r) => (r.ok ? r.json() : { conversations: [] }))
        .then((d) => setConversations(d.conversations || []))
        .catch(() => {});
    }
  }, [user]);

  if (authLoading) return <main className="container section">Loading chat history…</main>;

  if (!user) {
    return (
      <main className="container section" style={{ maxWidth: 620, textAlign: 'center' }}>
        <div className="glass-panel" style={{ padding: 36 }}>
          <h1>Sage Chat History</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Sign in to view all your saved Sage conversations sorted by date.</p>
          <button type="button" className="btn btn-primary" onClick={() => setAuthModalOpen(true)}>
            Sign in
          </button>
        </div>
      </main>
    );
  }

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/conversations/${id}`, { method: 'DELETE', credentials: 'include' });
    if (res.ok) {
      setConversations((prev) => prev.filter((c) => c.id !== id));
      notify('Conversation deleted.');
    }
  };

  return (
    <main className="container section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
        <div>
          <h1 style={{ marginBottom: 6 }}>Sage Chat History</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>All your private conversations with Sage, sorted by most recent.</p>
        </div>
        <Link to="/profile" className="btn btn-secondary btn-sm">
          Back to Profile
        </Link>
      </div>

      {conversations.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 36 }}>
          <MessageCircleHeart size={32} color="var(--text-muted)" style={{ marginBottom: 8 }} />
          <p style={{ color: 'var(--text-secondary)' }}>No saved conversations yet.</p>
          <Link to="/" className="btn btn-primary btn-sm">
            Start a chat with Sage
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {conversations.map((c) => (
            <div key={c.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <h2 style={{ fontSize: '1.15rem', marginBottom: 4 }}>{c.title}</h2>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  Updated {new Date(c.updatedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })} • {c.messageCount} messages
                  {c.mood ? ` • Feeling: ${c.mood}` : ''}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    navigate(`/?chat=${c.id}`);
                    setTimeout(() => document.getElementById('chat')?.scrollIntoView({ behavior: 'smooth' }), 120);
                  }}
                >
                  Open chat
                  <ArrowRight size={14} />
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ color: 'var(--accent-urgent)' }}
                  aria-label={`Delete ${c.title}`}
                  onClick={() => handleDelete(c.id)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
