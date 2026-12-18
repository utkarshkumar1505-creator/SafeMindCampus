import React, { useEffect, useState } from 'react';
import { PhoneCall, Smartphone, BookOpen, Users, Building2, Search, Headphones, Wallet, Bookmark, ArrowRight } from 'lucide-react';
import { EXTRA_RESOURCES_DIRECTORY, INDIAN_HELPLINES, RESOURCE_GUIDES, ResourceGuide } from '../data/content';
import { Modal } from '../components/Modal';
import { useApp } from '../context/AppContext';

const CAMPUS_CELLS = [
  { campus: 'IITs (Delhi, Bombay, Madras, Kanpur, Kharagpur, Roorkee)', cell: 'Student Counselling Service / Wellness Centre', access: 'Free confidential on-campus & tele-counselling for all UG/PG/PhD students' },
  { campus: 'NITs & IIITs', cell: 'Institute Counselling & Student Mentorship Cell', access: 'Free appointments via Student Welfare Dean / Hostel Office' },
  { campus: 'University of Delhi (DU)', cell: 'DU Student Counselling & College Wellness Cells', access: 'On-campus psychologists across North & South Campus colleges' },
  { campus: 'BITS Pilani (Pilani, Goa, Hyderabad)', cell: 'Mpower / Campus Counselling Cell', access: 'Free 24/7 helpline and confidential in-person sessions' },
  { campus: 'TISS & Central Universities', cell: 'iCALL / Campus Psychosocial Support', access: 'Free counselling in English, Hindi, Marathi, Tamil, Telugu & more' },
  { campus: 'UGC Manodarpan (All Indian Colleges)', cell: 'National Student Helpline: 8448440632', access: 'Ministry of Education psychosocial support for students across India' },
];

type TabKey = 'All' | 'Crisis Lines' | 'Campus Cells' | 'Guides' | 'Apps & Audio' | 'Books & Aid';

export function ResourcesPage() {
  const { user, notify } = useApp();
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<TabKey>('All');
  const [selectedGuide, setSelectedGuide] = useState<ResourceGuide | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>([]);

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

  const q = query.trim().toLowerCase();
  const filteredHelplines = INDIAN_HELPLINES.filter(
    (h) => !q || h.name.toLowerCase().includes(q) || h.note.toLowerCase().includes(q) || h.number.toLowerCase().includes(q)
  );
  const filteredCells = CAMPUS_CELLS.filter(
    (c) => !q || c.campus.toLowerCase().includes(q) || c.cell.toLowerCase().includes(q) || c.access.toLowerCase().includes(q)
  );
  const filteredGuides = RESOURCE_GUIDES.filter(
    (g) => !q || g.title.toLowerCase().includes(q) || g.summary.toLowerCase().includes(q) || g.category.toLowerCase().includes(q)
  );

  const tabs: TabKey[] = ['All', 'Crisis Lines', 'Campus Cells', 'Guides', 'Apps & Audio', 'Books & Aid'];

  return (
    <main className="container section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16, marginBottom: 24 }}>
        <div className="section-header" style={{ marginBottom: 0 }}>
          <h1>Indian Mental Health Resources</h1>
          <p>Verified 24/7 Indian crisis lines, campus wellness cells, self-help guides, apps, books, podcasts, and student aid.</p>
        </div>
        <div style={{ position: 'relative', width: '100%', maxWidth: 320 }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: 13, color: 'var(--text-muted)' }} />
          <input
            className="input"
            style={{ paddingLeft: 36 }}
            placeholder="Search helplines, IIT, Wysa, sleep…"
            aria-label="Search all resources"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Category tabs */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 28 }}>
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            className="pill-chip"
            aria-pressed={tab === t}
            onClick={() => setTab(t)}
            style={{
              cursor: 'pointer',
              background: tab === t ? 'var(--accent-primary)' : 'var(--bg-glass)',
              color: tab === t ? '#fff' : 'var(--text-secondary)',
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Crisis Lines */}
      {(tab === 'All' || tab === 'Crisis Lines') && (
        <section aria-labelledby="res-crisis" style={{ marginBottom: 40 }}>
          <h2 id="res-crisis" style={{ fontSize: '1.45rem', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <PhoneCall size={20} color="var(--accent-urgent)" />
            24/7 Indian Crisis Lines
          </h2>
          <div className="grid-3">
            {filteredHelplines.map((h) => (
              <div key={h.name} className="card">
                <h3 style={{ fontSize: '1.1rem', marginBottom: 6 }}>{h.name}</h3>
                <div style={{ fontWeight: 700, color: 'var(--accent-primary)', fontSize: '1.08rem', marginBottom: 4 }}>
                  {h.number}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 8 }}>{h.hours}</div>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{h.note}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Indian Campus Wellness Cells */}
      {(tab === 'All' || tab === 'Campus Cells') && (
        <section aria-labelledby="res-campus" style={{ marginBottom: 40 }}>
          <h2 id="res-campus" style={{ fontSize: '1.45rem', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Building2 size={20} color="var(--accent-primary)" />
            Indian Campus Wellness Cells
          </h2>
          <div className="grid-2">
            {filteredCells.map((item) => (
              <div key={item.campus} className="card">
                <h3 style={{ fontSize: '1.08rem', marginBottom: 4 }}>{item.campus}</h3>
                <div style={{ fontWeight: 600, color: 'var(--accent-primary)', fontSize: '0.92rem', marginBottom: 4 }}>
                  {item.cell}
                </div>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{item.access}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Full Self-Help Guides */}
      {(tab === 'All' || tab === 'Guides') && (
        <section aria-labelledby="res-guides" style={{ marginBottom: 40 }}>
          <h2 id="res-guides" style={{ fontSize: '1.45rem', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <BookOpen size={20} color="var(--accent-primary)" />
            Student Self-Help Guides
          </h2>
          <div className="grid-2">
            {filteredGuides.map((g) => {
              const isSaved = savedIds.includes(g.id);
              return (
                <div key={g.id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span className="pill-chip" style={{ fontSize: '0.78rem' }}>{g.category}</span>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => toggleSave(g.id)}
                      aria-label={isSaved ? `Unsave ${g.title}` : `Save ${g.title}`}
                    >
                      <Bookmark size={15} fill={isSaved ? 'var(--accent-primary)' : 'none'} color="var(--accent-primary)" />
                      {isSaved ? 'Saved' : 'Save'}
                    </button>
                  </div>
                  <h3 style={{ fontSize: '1.12rem', marginBottom: 6 }}>{g.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: 12 }}>{g.summary}</p>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSelectedGuide(g)}>
                    Read guide
                    <ArrowRight size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Apps & Podcasts */}
      {(tab === 'All' || tab === 'Apps & Audio') && (
        <div className="grid-2" style={{ marginBottom: 28 }}>
          <div className="card">
            <h2 style={{ fontSize: '1.25rem', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Smartphone size={18} color="var(--accent-primary)" />
              Trusted Apps
            </h2>
            {EXTRA_RESOURCES_DIRECTORY.apps.map((a) => (
              <div key={a.name} style={{ marginBottom: 12 }}>
                <div style={{ fontWeight: 700 }}>{a.name}</div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{a.desc}</div>
              </div>
            ))}
          </div>

          <div className="card">
            <h2 style={{ fontSize: '1.25rem', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Headphones size={18} color="var(--accent-primary)" />
              Calming Podcasts & Audio
            </h2>
            {EXTRA_RESOURCES_DIRECTORY.podcasts.map((p) => (
              <div key={p.name} style={{ marginBottom: 12 }}>
                <div style={{ fontWeight: 700 }}>{p.name}</div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{p.desc}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Books, Communities & Financial Aid */}
      {(tab === 'All' || tab === 'Books & Aid') && (
        <div className="grid-3">
          <div className="card">
            <h2 style={{ fontSize: '1.25rem', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
              <BookOpen size={18} color="var(--accent-primary)" />
              Helpful Books
            </h2>
            {EXTRA_RESOURCES_DIRECTORY.books.map((b) => (
              <div key={b.name} style={{ marginBottom: 12 }}>
                <div style={{ fontWeight: 700 }}>{b.name}</div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{b.desc}</div>
              </div>
            ))}
          </div>

          <div className="card">
            <h2 style={{ fontSize: '1.25rem', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Users size={18} color="var(--accent-primary)" />
              Student Communities & Orgs
            </h2>
            {EXTRA_RESOURCES_DIRECTORY.communities.map((c) => (
              <div key={c.name} style={{ marginBottom: 12 }}>
                <div style={{ fontWeight: 700 }}>{c.name}</div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{c.desc}</div>
              </div>
            ))}
          </div>

          <div className="card">
            <h2 style={{ fontSize: '1.25rem', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Wallet size={18} color="var(--accent-primary)" />
              Scholarships & Financial Aid
            </h2>
            {EXTRA_RESOURCES_DIRECTORY.financialAid.map((f) => (
              <div key={f.name} style={{ marginBottom: 12 }}>
                <div style={{ fontWeight: 700 }}>{f.name}</div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      )}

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
                    <li key={pt} style={{ marginBottom: 6 }}>{pt}</li>
                  ))}
                </ul>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => toggleSave(selectedGuide.id)}>
                <Bookmark size={15} fill={savedIds.includes(selectedGuide.id) ? 'var(--accent-primary)' : 'none'} color="var(--accent-primary)" />
                {savedIds.includes(selectedGuide.id) ? 'Saved' : 'Save guide'}
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setSelectedGuide(null)}>
                Done reading
              </button>
            </div>
          </div>
        )}
      </Modal>
    </main>
  );
}
