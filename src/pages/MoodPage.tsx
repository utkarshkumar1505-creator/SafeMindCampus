import React, { useEffect, useState } from 'react';
import { Plus, Smile, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/Modal';

interface MoodEntry {
  id: string;
  moodScore: number;
  moodLabel: string;
  note: string;
  createdAt: string;
}

const MOODS = [
  { score: 5, label: 'Calm & steady' },
  { score: 4, label: 'Okay' },
  { score: 3, label: 'Tired / meh' },
  { score: 2, label: 'Anxious / low' },
  { score: 1, label: 'Overwhelmed' },
];

export function MoodPage() {
  const { user, authLoading, setAuthModalOpen, notify } = useApp();
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedScore, setSelectedScore] = useState(3);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (user) {
      fetch('/api/mood', { credentials: 'include' })
        .then((r) => (r.ok ? r.json() : { entries: [] }))
        .then((d) => setEntries(d.entries || []))
        .catch(() => {});
    }
  }, [user]);

  if (authLoading) return <main className="container section">Loading mood tracker…</main>;

  if (!user) {
    return (
      <main className="container section" style={{ maxWidth: 620, textAlign: 'center' }}>
        <div className="glass-panel" style={{ padding: 36 }}>
          <h1>Daily Mood Tracker</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Sign in to log how you feel each day and notice gentle patterns over time—no streaks or pressure.
          </p>
          <button type="button" className="btn btn-primary" onClick={() => setAuthModalOpen(true)}>
            Sign in to track mood
          </button>
        </div>
      </main>
    );
  }

  const handleLog = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosen = MOODS.find((m) => m.score === selectedScore) || MOODS[2];
    const res = await fetch('/api/mood', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ moodScore: chosen.score, moodLabel: chosen.label, note }),
    });
    if (res.ok) {
      const data = await res.json();
      setEntries((prev) => [data.entry, ...prev]);
      setNote('');
      setModalOpen(false);
      notify('Mood check-in saved.');
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/mood/${id}`, { method: 'DELETE', credentials: 'include' });
    if (res.ok) {
      setEntries((prev) => prev.filter((m) => m.id !== id));
      notify('Mood entry removed.');
    }
  };

  // Trend chart data (last 10 entries chronological)
  const chartPoints = [...entries].slice(0, 10).reverse();

  return (
    <main className="container section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16, marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 'clamp(1.85rem, 3.5vw, 2.5rem)', marginBottom: 6 }}>Mood Check-Ins</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Notice how your days feel without judgment or streak pressure.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
          <Plus size={16} />
          Log today’s mood
        </button>
      </div>

      {/* Trend Chart */}
      <div className="glass-panel" style={{ padding: 24, marginBottom: 24 }}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: 12 }}>Recent Mood Trend</h2>
        {chartPoints.length < 2 ? (
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
            Log at least 2 check-ins to see your gentle mood trend curve.
          </p>
        ) : (
          <div style={{ width: '100%', overflowX: 'auto' }}>
            <svg viewBox="0 0 600 180" style={{ width: '100%', maxHeight: 190 }} role="img" aria-label="Mood trend line chart">
              {[1, 2, 3, 4, 5].map((lvl) => {
                const y = 150 - ((lvl - 1) / 4) * 120;
                return (
                  <line
                    key={lvl}
                    x1="36"
                    y1={y}
                    x2="580"
                    y2={y}
                    stroke="var(--border-subtle)"
                    strokeDasharray="4 4"
                  />
                );
              })}
              <polyline
                className="mood-trend-line"
                pathLength={1}
                fill="none"
                stroke="var(--accent-primary)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={chartPoints
                  .map((pt, idx) => {
                    const x = 44 + (idx / (chartPoints.length - 1)) * 520;
                    const y = 150 - ((pt.moodScore - 1) / 4) * 120;
                    return `${x},${y}`;
                  })
                  .join(' ')}
              />
              {chartPoints.map((pt, idx) => {
                const x = 44 + (idx / (chartPoints.length - 1)) * 520;
                const y = 150 - ((pt.moodScore - 1) / 4) * 120;
                return <circle key={pt.id} cx={x} cy={y} r="5.5" fill="var(--accent-warm)" />;
              })}
            </svg>
          </div>
        )}
      </div>

      {/* History */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {entries.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 32 }}>
            <Smile size={30} color="var(--text-muted)" style={{ marginBottom: 8 }} />
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>No mood check-ins yet.</p>
          </div>
        ) : (
          entries.map((m) => (
            <div key={m.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <div>
                <div style={{ fontWeight: 700 }}>{m.moodLabel}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {new Date(m.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                </div>
                {m.note && <p style={{ margin: '6px 0 0', color: 'var(--text-secondary)' }}>{m.note}</p>}
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ color: 'var(--accent-urgent)' }}
                aria-label="Delete mood entry"
                onClick={() => handleDelete(m.id)}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="How are you feeling right now?">
        <form onSubmit={handleLog}>
          <div className="field">
            <label>Choose what fits closest</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {MOODS.map((m) => (
                <button
                  key={m.score}
                  type="button"
                  className="btn btn-secondary"
                  style={{
                    justifyContent: 'space-between',
                    borderColor: selectedScore === m.score ? 'var(--accent-primary)' : undefined,
                    background: selectedScore === m.score ? 'var(--accent-primary-soft)' : undefined,
                  }}
                  onClick={() => setSelectedScore(m.score)}
                >
                  <span>{m.label}</span>
                  <span>{m.score}/5</span>
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <label htmlFor="mood-note">Short note (optional)</label>
            <textarea id="mood-note" className="textarea" placeholder="Anything that influenced today…" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              Save check-in
            </button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
