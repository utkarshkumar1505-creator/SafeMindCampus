import React, { useEffect, useState } from 'react';
import { BookOpen, Plus, Search, Trash2, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { JOURNAL_PROMPTS } from '../data/content';
import { Modal } from '../components/Modal';

interface JournalEntry {
  id: string;
  title: string;
  promptUsed: string;
  content: string;
  createdAt: string;
}

export function JournalPage() {
  const { user, authLoading, setAuthModalOpen, notify } = useApp();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [promptUsed, setPromptUsed] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    if (user) {
      fetch('/api/journal', { credentials: 'include' })
        .then((r) => (r.ok ? r.json() : { entries: [] }))
        .then((d) => setEntries(d.entries || []))
        .catch(() => {});
    }
  }, [user]);

  if (authLoading) return <main className="container section">Loading journal…</main>;

  if (!user) {
    return (
      <main className="container section" style={{ maxWidth: 620, textAlign: 'center' }}>
        <div className="glass-panel" style={{ padding: 36 }}>
          <h1>Private Journal</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Sign in to keep a private, searchable journal with gentle writing prompts. Only you can ever read your entries.
          </p>
          <button type="button" className="btn btn-primary" onClick={() => setAuthModalOpen(true)}>
            Sign in to open journal
          </button>
        </div>
      </main>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    const res = await fetch('/api/journal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ title, promptUsed, content }),
    });
    if (res.ok) {
      const data = await res.json();
      setEntries((prev) => [data.entry, ...prev]);
      setTitle('');
      setPromptUsed('');
      setContent('');
      setModalOpen(false);
      notify('Journal entry saved privately.');
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/journal/${id}`, { method: 'DELETE', credentials: 'include' });
    if (res.ok) {
      setEntries((prev) => prev.filter((e) => e.id !== id));
      notify('Journal entry deleted.');
    }
  };

  const filtered = entries.filter(
    (e) =>
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.content.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="container section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16, marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 'clamp(1.85rem, 3.5vw, 2.5rem)', marginBottom: 6 }}>Private Journal</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Your personal reflection space—encrypted and visible only to you.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
          <Plus size={16} />
          New entry
        </button>
      </div>

      {/* Writing prompts */}
      <div className="glass-panel" style={{ padding: 18, marginBottom: 22 }}>
        <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
          <Sparkles size={15} color="var(--accent-warm)" />
          Gentle writing prompts
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {JOURNAL_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ borderRadius: 12, textAlign: 'left', fontWeight: 500 }}
              onClick={() => {
                setPromptUsed(p);
                setModalOpen(true);
              }}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="field" style={{ maxWidth: 400, marginBottom: 22 }}>
        <label htmlFor="journal-search" className="sr-only">
          Search journal entries
        </label>
        <div style={{ position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: 13, color: 'var(--text-muted)' }} />
          <input
            id="journal-search"
            className="input"
            style={{ paddingLeft: 36 }}
            placeholder="Search your entries…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 36 }}>
          <BookOpen size={32} color="var(--text-muted)" style={{ marginBottom: 10 }} />
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
            {entries.length === 0 ? 'No entries yet. Start with a prompt or write whatever is on your mind.' : 'No entries match your search.'}
          </p>
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map((entry) => (
            <article key={entry.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {new Date(entry.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                </span>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ color: 'var(--accent-urgent)' }}
                  aria-label={`Delete ${entry.title}`}
                  onClick={() => handleDelete(entry.id)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <h2 style={{ fontSize: '1.2rem', marginBottom: 6 }}>{entry.title}</h2>
              {entry.promptUsed && (
                <div style={{ fontSize: '0.84rem', color: 'var(--accent-primary)', fontStyle: 'italic', marginBottom: 8 }}>
                  Prompt: {entry.promptUsed}
                </div>
              )}
              <p style={{ margin: 0, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>{entry.content}</p>
            </article>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Write in your private journal">
        <form onSubmit={handleSave}>
          {promptUsed && (
            <div style={{ padding: 10, borderRadius: 12, background: 'var(--accent-primary-soft)', fontSize: '0.88rem', marginBottom: 14 }}>
              <strong>Prompt:</strong> {promptUsed}
            </div>
          )}
          <div className="field">
            <label htmlFor="j-title">Title (optional)</label>
            <input id="j-title" className="input" placeholder="e.g., Late-night thoughts" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="j-content">Reflection</label>
            <textarea id="j-content" className="textarea" style={{ minHeight: 150 }} required placeholder="Write freely without editing yourself…" value={content} onChange={(e) => setContent(e.target.value)} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              Save entry
            </button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
