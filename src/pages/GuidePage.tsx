import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Clock,
  Printer,
  Lightbulb,
  Sparkles,
  PenLine,
  Building2,
  PhoneCall,
  CheckSquare,
  Square,
} from 'lucide-react';
import { RESOURCE_GUIDES } from '../data/content';
import { useApp } from '../context/AppContext';

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function GuidePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, notify, setUrgentModalOpen } = useApp();

  const guideIndex = RESOURCE_GUIDES.findIndex((g) => g.id === id);
  const guide = guideIndex >= 0 ? RESOURCE_GUIDES[guideIndex] : null;
  const prevGuide = guideIndex > 0 ? RESOURCE_GUIDES[guideIndex - 1] : null;
  const nextGuide = guideIndex >= 0 && guideIndex < RESOURCE_GUIDES.length - 1 ? RESOURCE_GUIDES[guideIndex + 1] : null;
  const relatedGuides = guide
    ? RESOURCE_GUIDES.filter((g) => g.id !== guide.id).slice(0, 3)
    : [];

  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [progress, setProgress] = useState(0);

  // Scroll to top when switching guides
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setCheckedSteps({});
    setProgress(0);
  }, [id]);

  // Subtle reading progress bar
  useEffect(() => {
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(100);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [id]);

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

  const toggleSave = async (resourceId: string) => {
    if (user) {
      const res = await fetch('/api/saved-resources/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ resourceId }),
      });
      if (res.ok) {
        const data = await res.json();
        setSavedIds((prev) => (data.saved ? [...prev, resourceId] : prev.filter((x) => x !== resourceId)));
        notify(data.saved ? 'Guide saved to your account.' : 'Removed from saved guides.');
      }
    } else {
      const exists = savedIds.includes(resourceId);
      const next = exists ? savedIds.filter((x) => x !== resourceId) : [...savedIds, resourceId];
      setSavedIds(next);
      localStorage.setItem('safemind_saved_resources', JSON.stringify(next));
      notify(exists ? 'Removed from saved guides.' : 'Guide saved in your browser.');
    }
  };

  if (!guide) {
    return (
      <main id="main-content" className="container section" style={{ maxWidth: 680 }}>
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <BookOpen size={36} color="var(--accent-primary)" style={{ marginBottom: 12 }} />
          <h1>Guide not found</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            We couldn’t find that self-help guide. Explore our full collection of student guides instead.
          </p>
          <Link to="/resources" className="btn btn-primary">
            Browse all guides
          </Link>
        </div>
      </main>
    );
  }

  const isSaved = savedIds.includes(guide.id);

  return (
    <main id="main-content">
      {/* Subtle reading progress bar */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 68,
          left: 0,
          width: `${progress}%`,
          height: 3,
          background: 'var(--accent-primary)',
          zIndex: 890,
          transition: 'width 0.12s linear',
        }}
      />

      <div className="container section" style={{ maxWidth: 1080 }}>
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 20 }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ padding: '4px 8px' }}
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={15} />
            Back
          </button>
          <span>/</span>
          <Link to="/resources" style={{ color: 'var(--text-secondary)' }}>
            Resources
          </Link>
          <span>/</span>
          <span>{guide.category}</span>
        </nav>

        {/* Two-column editorial layout */}
        <div className="guide-layout">
          <article style={{ minWidth: 0 }}>
            {/* Header */}
            <header style={{ marginBottom: 28 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
                <span className="pill-chip" style={{ background: 'var(--accent-primary-soft)', color: 'var(--accent-primary)', fontWeight: 600 }}>
                  {guide.category}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  <Clock size={14} />
                  {guide.readTime}
                </span>
              </div>

              <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.85rem)', lineHeight: 1.15, marginBottom: 14 }}>
                {guide.title}
              </h1>
              <p style={{ fontSize: '1.14rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginTop: 0, marginBottom: 20 }}>
                {guide.summary}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => toggleSave(guide.id)}
                  aria-pressed={isSaved}
                >
                  <Bookmark size={15} fill={isSaved ? 'var(--accent-primary)' : 'none'} color="var(--accent-primary)" />
                  {isSaved ? 'Saved' : 'Save guide'}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm no-print"
                  onClick={() => window.print()}
                >
                  <Printer size={15} />
                  Print / Save PDF
                </button>
              </div>
            </header>

            {/* Key Takeaway Callout */}
            <section
              aria-label="Key takeaway"
              className="glass-panel"
              style={{
                padding: '20px 22px',
                borderRadius: 16,
                borderLeft: '4px solid var(--accent-primary)',
                marginBottom: 28,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--accent-primary)', marginBottom: 6 }}>
                <Lightbulb size={16} />
                Key Takeaway
              </div>
              <p style={{ margin: 0, fontSize: '1.02rem', lineHeight: 1.6, color: 'var(--text-primary)' }}>
                {guide.keyTakeaway}
              </p>
            </section>

            {/* Intro */}
            <p style={{ fontSize: '1.05rem', lineHeight: 1.75, color: 'var(--text-secondary)', marginBottom: 32 }}>
              {guide.intro}
            </p>

            {/* Main Sections */}
            {guide.sections.map((sec, idx) => (
              <section
                key={sec.heading}
                id={slugify(sec.heading)}
                style={{ marginBottom: 34, scrollMarginTop: 96 }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 10 }}>
                  <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
                    0{idx + 1}
                  </span>
                  <h2 style={{ fontSize: '1.45rem', margin: 0 }}>{sec.heading}</h2>
                </div>
                {sec.body && (
                  <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginTop: 0, marginBottom: 12 }}>
                    {sec.body}
                  </p>
                )}
                <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {sec.points.map((pt) => (
                    <li key={pt} style={{ color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                      {pt}
                    </li>
                  ))}
                </ul>
              </section>
            ))}

            {/* Try Today Interactive Practice List */}
            <section id="try-today" className="card" style={{ marginBottom: 26, scrollMarginTop: 96 }}>
              <h2 style={{ fontSize: '1.3rem', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Sparkles size={18} color="var(--accent-warm)" />
                Small Steps to Try Today
              </h2>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: 0, marginBottom: 14 }}>
                Pick even one that feels gentle—no pressure to finish the list.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {guide.tryToday.map((step, i) => {
                  const checked = Boolean(checkedSteps[i]);
                  return (
                    <button
                      key={step}
                      type="button"
                      onClick={() => setCheckedSteps((prev) => ({ ...prev, [i]: !prev[i] }))}
                      aria-pressed={checked}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 10,
                        textAlign: 'left',
                        padding: '12px 14px',
                        borderRadius: 12,
                        border: '1px solid var(--border-subtle)',
                        background: checked ? 'var(--accent-primary-soft)' : 'var(--bg-surface-muted)',
                        cursor: 'pointer',
                        color: checked ? 'var(--text-primary)' : 'var(--text-secondary)',
                      }}
                    >
                      {checked ? (
                        <CheckSquare size={18} color="var(--accent-primary)" style={{ flexShrink: 0, marginTop: 2 }} />
                      ) : (
                        <Square size={18} color="var(--text-muted)" style={{ flexShrink: 0, marginTop: 2 }} />
                      )}
                      <span style={{ lineHeight: 1.5, textDecoration: checked ? 'line-through' : 'none', opacity: checked ? 0.85 : 1 }}>
                        {step}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Reflection Prompts */}
            <section id="reflection" className="card" style={{ marginBottom: 26, scrollMarginTop: 96 }}>
              <h2 style={{ fontSize: '1.3rem', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
                <PenLine size={18} color="var(--accent-primary)" />
                Reflection Prompts
              </h2>
              <ul style={{ margin: '0 0 16px', paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8, color: 'var(--text-secondary)' }}>
                {guide.reflectionPrompts.map((prompt) => (
                  <li key={prompt} style={{ lineHeight: 1.6 }}>
                    <em>“{prompt}”</em>
                  </li>
                ))}
              </ul>
              <Link to="/journal" className="btn btn-secondary btn-sm">
                Open private journal
                <ArrowRight size={14} />
              </Link>
            </section>

            {/* Campus Note */}
            <section
              style={{
                padding: '16px 20px',
                borderRadius: 14,
                background: 'var(--accent-warm-soft)',
                border: '1px solid var(--border-subtle)',
                marginBottom: 26,
                display: 'flex',
                gap: 12,
                alignItems: 'flex-start',
              }}
            >
              <Building2 size={20} color="var(--accent-warm)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div style={{ fontSize: '0.94rem', lineHeight: 1.6 }}>
                <strong>On Indian campuses:</strong> {guide.campusNote}
              </div>
            </section>

            {/* When to Seek Help & Crisis Safety Box */}
            <section
              id="when-to-reach-out"
              style={{
                padding: '20px 22px',
                borderRadius: 16,
                background: 'var(--accent-urgent-soft)',
                border: '1px solid var(--accent-urgent)',
                marginBottom: 34,
                scrollMarginTop: 96,
              }}
            >
              <h2 style={{ fontSize: '1.2rem', color: 'var(--accent-urgent)', marginTop: 0, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                <PhoneCall size={18} />
                When to reach out for human support
              </h2>
              <p style={{ marginTop: 0, marginBottom: 14, lineHeight: 1.6 }}>
                {guide.whenToSeekHelp}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                <span className="pill-chip" style={{ background: 'var(--bg-surface-solid)' }}>
                  <strong>Tele-MANAS:</strong> 14416 / 1800-891-4416
                </span>
                <span className="pill-chip" style={{ background: 'var(--bg-surface-solid)' }}>
                  <strong>Emergency:</strong> 112
                </span>
                <button type="button" className="btn btn-urgent btn-sm" onClick={() => setUrgentModalOpen(true)}>
                  View all helplines
                </button>
              </div>
            </section>

            {/* Prev / Next Navigation */}
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, paddingTop: 20, borderTop: '1px solid var(--border-subtle)' }}>
              {prevGuide ? (
                <Link to={`/guides/${prevGuide.id}`} className="btn btn-secondary btn-sm">
                  <ArrowLeft size={14} />
                  {prevGuide.category}: {prevGuide.title.slice(0, 26)}…
                </Link>
              ) : (
                <span />
              )}
              {nextGuide && (
                <Link to={`/guides/${nextGuide.id}`} className="btn btn-primary btn-sm">
                  Next: {nextGuide.category}
                  <ArrowRight size={14} />
                </Link>
              )}
            </div>
          </article>

          {/* Sticky Table of Contents Sidebar */}
          <aside className="guide-toc" aria-label="On this page">
            <div className="glass-panel" style={{ padding: 20, borderRadius: 16, position: 'sticky', top: 96 }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 12 }}>
                On this page
              </div>
              <nav style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.9rem' }}>
                {guide.sections.map((sec, idx) => (
                  <a
                    key={sec.heading}
                    href={`#${slugify(sec.heading)}`}
                    style={{ color: 'var(--text-secondary)', textDecoration: 'none', lineHeight: 1.4 }}
                  >
                    <span style={{ color: 'var(--accent-primary)', fontWeight: 600, marginRight: 6 }}>
                      0{idx + 1}
                    </span>
                    {sec.heading}
                  </a>
                ))}
                <a href="#try-today" style={{ color: 'var(--text-secondary)', textDecoration: 'none', marginTop: 4 }}>
                  Small Steps to Try Today
                </a>
                <a href="#reflection" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>
                  Reflection Prompts
                </a>
                <a href="#when-to-reach-out" style={{ color: 'var(--accent-urgent)', textDecoration: 'none', fontWeight: 600 }}>
                  When to reach out
                </a>
              </nav>

              <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 10 }}>
                  More guides
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {relatedGuides.map((rg) => (
                    <Link
                      key={rg.id}
                      to={`/guides/${rg.id}`}
                      style={{ fontSize: '0.88rem', color: 'var(--text-primary)', fontWeight: 500, lineHeight: 1.35 }}
                    >
                      {rg.title}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <style>{`
        .guide-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 280px;
          gap: 36px;
          align-items: start;
        }
        @media (max-width: 960px) {
          .guide-layout {
            grid-template-columns: 1fr;
          }
          .guide-toc {
            display: none;
          }
        }
      `}</style>
    </main>
  );
}
