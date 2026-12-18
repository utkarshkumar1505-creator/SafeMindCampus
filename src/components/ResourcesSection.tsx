import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Bookmark, Sparkles, ArrowRight, Search } from 'lucide-react';
import { DAILY_WELLNESS_TIPS, RESOURCE_GUIDES, ResourceGuide } from '../data/content';
import { RevealCard } from './RevealCard';
import { Modal } from './Modal';
import { useApp } from '../context/AppContext';

export function ResourcesSection() {
  const { user, notify } = useApp();
  const [selectedGuide, setSelectedGuide] = useState<ResourceGuide | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [tipIndex, setTipIndex] = useState(0);
  const [filterCat, setFilterCat] = useState<string>('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (user) {
      fetch('/api/saved-resources', { credentials: 'include' })
        .then((r) => (r.ok ? r.json() : { savedIds: [] }))
        .then((d) => setSavedIds(d.savedIds || []))
        .catch(() => {});
    } else {
      try {
        const raw = localStorage.getItem('safemind_saved_resources');
        setSavedIds(raw ? JSON.parse(raw) : []);
      } catch {
        setSavedIds([]);
      }
    }
  }, [user]);

  const toggleSave = async (id: string) => {
    if (user) {
      const res = await fetch('/api/saved-resources/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ resourceId: id }),
      });
      if (res.ok) {
        const data = await res.json();
        setSavedIds((prev) => (data.saved ? [...prev, id] : prev.filter((x) => x !== id)));
        notify(data.saved ? 'Guide saved to your account.' : 'Removed from saved guides.');
      }
    } else {
      const exists = savedIds.includes(id);
      const next = exists ? savedIds.filter((x) => x !== id) : [...savedIds, id];
      setSavedIds(next);
      localStorage.setItem('safemind_saved_resources', JSON.stringify(next));
      notify(exists ? 'Removed from saved guides.' : 'Guide saved in your browser.');
    }
  };

  const categories = [
    'All',
    `Saved (${savedIds.length})`,
    'Anxiety',
    'Depression',
    'Mindfulness',
    'Sleep',
    'Burnout',
    'Homesickness',
    'Relationships',
    'Financial & Career',
  ];

  const filteredGuides = RESOURCE_GUIDES.filter((g) => {
    const matchesCat =
      filterCat === 'All'
        ? true
        : filterCat.startsWith('Saved')
        ? savedIds.includes(g.id)
        : g.category === filterCat;
    const matchesSearch =
      !search.trim() ||
      g.title.toLowerCase().includes(search.toLowerCase()) ||
      g.summary.toLowerCase().includes(search.toLowerCase()) ||
      g.category.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <section id="resources" className="section" aria-labelledby="resources-heading">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16, marginBottom: 24 }}>
          <div className="section-header" style={{ marginBottom: 0 }}>
            <span className="pill-chip" style={{ marginBottom: 12 }}>
              <BookOpen size={15} color="var(--accent-primary)" />
              Self-Paced Guides
            </span>
            <h2 id="resources-heading">Resources & Daily Grounding</h2>
            <p>Gentle, student-tested guides on anxiety, depression, mindfulness, sleep, burnout, and hostel life.</p>
          </div>
          <Link to="/resources" className="btn btn-secondary btn-sm">
            Full Indian Directory
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* Daily Wellness Tip banner */}
        <RevealCard className="glass-panel" style={{ padding: '18px 22px', marginBottom: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Sparkles size={20} color="var(--accent-warm)" />
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>
                  Daily Wellness Tip
                </div>
                <div style={{ fontWeight: 500 }}>{DAILY_WELLNESS_TIPS[tipIndex]}</div>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setTipIndex((i) => (i + 1) % DAILY_WELLNESS_TIPS.length)}
            >
              Another tip
            </button>
          </div>
        </RevealCard>

        {/* Search + Category Filters */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {categories.map((cat) => {
              const active = filterCat === cat || (cat.startsWith('Saved') && filterCat.startsWith('Saved'));
              return (
                <button
                  key={cat}
                  type="button"
                  className="pill-chip"
                  aria-pressed={active}
                  onClick={() => setFilterCat(cat)}
                  style={{
                    cursor: 'pointer',
                    background: active ? 'var(--accent-primary)' : 'var(--bg-glass)',
                    color: active ? '#fff' : 'var(--text-secondary)',
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          <div style={{ position: 'relative', width: '100%', maxWidth: 260 }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: 13, color: 'var(--text-muted)' }} />
            <input
              className="input"
              style={{ paddingLeft: 36 }}
              placeholder="Search guides…"
              aria-label="Search resource guides"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {filteredGuides.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 32 }}>
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
              No guides match this filter yet.
            </p>
          </div>
        ) : (
          <div className="grid-2">
            {filteredGuides.map((guide, idx) => {
              const isSaved = savedIds.includes(guide.id);
              return (
                <RevealCard key={guide.id} delayMs={idx * 50} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <span className="pill-chip" style={{ fontSize: '0.78rem' }}>
                      {guide.category}
                    </span>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => toggleSave(guide.id)}
                      aria-label={isSaved ? `Unsave ${guide.title}` : `Save ${guide.title}`}
                      aria-pressed={isSaved}
                    >
                      <Bookmark
                        size={16}
                        className={isSaved ? 'icon-pop-active' : ''}
                        fill={isSaved ? 'var(--accent-primary)' : 'none'}
                        color="var(--accent-primary)"
                      />
                      {isSaved ? 'Saved' : 'Save'}
                    </button>
                  </div>
                  <h3 style={{ fontSize: '1.22rem', marginBottom: 8 }}>{guide.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', marginBottom: 16 }}>{guide.summary}</p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{guide.readTime}</span>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSelectedGuide(guide)}>
                      Read guide
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </RevealCard>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        open={Boolean(selectedGuide)}
        onClose={() => setSelectedGuide(null)}
        title={selectedGuide?.title || ''}
        subtitle={selectedGuide ? `${selectedGuide.category} • ${selectedGuide.readTime}` : ''}
      >
        {selectedGuide && (
          <div>
            {selectedGuide.sections.map((sec) => (
              <div key={sec.heading} style={{ marginBottom: 18 }}>
                <h3 style={{ fontSize: '1.08rem', marginBottom: 8 }}>{sec.heading}</h3>
                <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--text-secondary)' }}>
                  {sec.points.map((pt) => (
                    <li key={pt} style={{ marginBottom: 6 }}>
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => toggleSave(selectedGuide.id)}>
                <Bookmark
                  size={15}
                  fill={savedIds.includes(selectedGuide.id) ? 'var(--accent-primary)' : 'none'}
                  color="var(--accent-primary)"
                />
                {savedIds.includes(selectedGuide.id) ? 'Saved' : 'Save guide'}
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setSelectedGuide(null)}>
                Done reading
              </button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
