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
  FileText,
  BookMarked,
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
  const chapterNum = String(guideIndex + 1).padStart(2, '0');
  const totalChapters = String(RESOURCE_GUIDES.length).padStart(2, '0');
  const prevGuide = guideIndex > 0 ? RESOURCE_GUIDES[guideIndex - 1] : null;
  const nextGuide = guideIndex >= 0 && guideIndex < RESOURCE_GUIDES.length - 1 ? RESOURCE_GUIDES[guideIndex + 1] : null;

  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [viewMode, setViewMode] = useState<'book' | 'web'>('book');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setCheckedSteps({});
    setProgress(0);
  }, [id]);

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
  const totalPages = 3 + guide.sections.length;

  const handleSavePdf = () => {
    setViewMode('book');
    setTimeout(() => window.print(), 80);
  };

  return (
    <main id="main-content">
      {/* Subtle reading progress bar */}
      <div
        aria-hidden="true"
        className="no-print"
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

      <div className="container section" style={{ maxWidth: viewMode === 'book' ? 920 : 1080 }}>
        {/* Toolbar */}
        <div
          className="no-print"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 22,
          }}
        >
          <nav aria-label="Breadcrumb" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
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
            <span>Chapter {chapterNum}</span>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <div
              role="group"
              aria-label="Guide view mode"
              style={{
                display: 'inline-flex',
                background: 'var(--bg-surface-muted)',
                borderRadius: 999,
                padding: 3,
                border: '1px solid var(--border-subtle)',
              }}
            >
              <button
                type="button"
                className={`btn btn-sm ${viewMode === 'book' ? 'btn-primary' : 'btn-ghost'}`}
                style={{ borderRadius: 999, padding: '6px 12px' }}
                onClick={() => setViewMode('book')}
                aria-pressed={viewMode === 'book'}
              >
                <BookMarked size={14} />
                Book / PDF
              </button>
              <button
                type="button"
                className={`btn btn-sm ${viewMode === 'web' ? 'btn-primary' : 'btn-ghost'}`}
                style={{ borderRadius: 999, padding: '6px 12px' }}
                onClick={() => setViewMode('web')}
                aria-pressed={viewMode === 'web'}
              >
                <FileText size={14} />
                Web view
              </button>
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => toggleSave(guide.id)}
              aria-pressed={isSaved}
            >
              <Bookmark size={14} fill={isSaved ? 'var(--accent-primary)' : 'none'} color="var(--accent-primary)" />
              {isSaved ? 'Saved' : 'Save'}
            </button>

            <button type="button" className="btn btn-primary btn-sm" onClick={handleSavePdf}>
              <Printer size={14} />
              Download PDF
            </button>
          </div>
        </div>

        {/* BOOK / PDF SHEET VIEW */}
        {viewMode === 'book' ? (
          <div className="book-stack">
            {/* Page 1: Cover Page */}
            <section className="book-page book-cover" aria-label="Book cover">
              <div className="book-cover-inner">
                <div className="book-eyebrow">
                  SafeMind Campus • Student Wellness Handbook
                </div>
                <div className="book-chapter-label">
                  Chapter {chapterNum} of {totalChapters}
                </div>

                <div className="book-ornament" aria-hidden="true">
                  <span />
                  <BookOpen size={20} color="var(--accent-primary)" />
                  <span />
                </div>

                <h1 className="book-cover-title font-serif">{guide.title}</h1>
                <p className="book-cover-summary">{guide.summary}</p>

                <div className="book-cover-meta">
                  <span className="pill-chip" style={{ background: 'var(--accent-primary-soft)', color: 'var(--accent-primary)', fontWeight: 600 }}>
                    {guide.category}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                    <Clock size={14} />
                    {guide.readTime} • {totalPages} pages
                  </span>
                </div>

                <div className="book-cover-toc">
                  <div className="book-toc-heading">Contents</div>
                  <ol>
                    <li>Overview & Key Takeaway <span>p. 2</span></li>
                    {guide.sections.map((s, i) => (
                      <li key={s.heading}>
                        <a href={`#${slugify(s.heading)}`}>{s.heading}</a>
                        <span>p. {i + 3}</span>
                      </li>
                    ))}
                    <li>
                      <a href="#workbook-page">Workbook & Campus Support</a>
                      <span>p. {totalPages}</span>
                    </li>
                  </ol>
                </div>

                <div className="book-cover-footer">
                  Free, non-clinical self-help booklet for college students in India
                </div>
              </div>
            </section>

            {/* Page 2: Overview & Key Takeaway */}
            <section className="book-page">
              <div className="book-running-header">
                <span>SafeMind Campus • {guide.category}</span>
                <span>Chapter {chapterNum}</span>
              </div>

              <div className="book-page-body">
                <h2 className="font-serif" style={{ fontSize: '1.8rem', marginTop: 0, marginBottom: 16 }}>
                  Introduction
                </h2>
                <p className="book-dropcap">{guide.intro}</p>

                <div
                  style={{
                    marginTop: 28,
                    padding: '22px 24px',
                    borderRadius: 14,
                    background: 'var(--accent-primary-soft)',
                    borderLeft: '4px solid var(--accent-primary)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontWeight: 700,
                      fontSize: '0.82rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      color: 'var(--accent-primary)',
                      marginBottom: 8,
                    }}
                  >
                    <Lightbulb size={16} />
                    Key Takeaway
                  </div>
                  <p className="font-serif" style={{ margin: 0, fontSize: '1.16rem', lineHeight: 1.6 }}>
                    “{guide.keyTakeaway}”
                  </p>
                </div>

                <div
                  style={{
                    marginTop: 28,
                    padding: '18px 20px',
                    borderRadius: 14,
                    background: 'var(--accent-warm-soft)',
                    display: 'flex',
                    gap: 12,
                    alignItems: 'flex-start',
                  }}
                >
                  <Building2 size={20} color="var(--accent-warm)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <div style={{ fontSize: '0.96rem', lineHeight: 1.6 }}>
                    <strong>Note for Indian Campuses:</strong> {guide.campusNote}
                  </div>
                </div>
              </div>

              <div className="book-running-footer">
                <span>{guide.title}</span>
                <span>Page 2 of {totalPages}</span>
              </div>
            </section>

            {/* Section Pages */}
            {guide.sections.map((sec, idx) => (
              <section key={sec.heading} id={slugify(sec.heading)} className="book-page" style={{ scrollMarginTop: 90 }}>
                <div className="book-running-header">
                  <span>SafeMind Campus • {guide.category}</span>
                  <span>Section 0{idx + 1}</span>
                </div>

                <div className="book-page-body">
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--accent-primary)', marginBottom: 6 }}>
                    Section 0{idx + 1}
                  </div>
                  <h2 className="font-serif" style={{ fontSize: '1.85rem', marginTop: 0, marginBottom: 16 }}>
                    {sec.heading}
                  </h2>

                  {sec.body && (
                    <p style={{ fontSize: '1.06rem', lineHeight: 1.8, color: 'var(--text-secondary)', marginTop: 0, marginBottom: 20 }}>
                      {sec.body}
                    </p>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {sec.points.map((pt, pIdx) => (
                      <div
                        key={pt}
                        style={{
                          display: 'flex',
                          gap: 14,
                          alignItems: 'flex-start',
                          padding: '14px 16px',
                          borderRadius: 12,
                          border: '1px solid var(--border-subtle)',
                          background: 'var(--bg-surface-muted)',
                        }}
                      >
                        <span
                          style={{
                            width: 26,
                            height: 26,
                            borderRadius: '50%',
                            background: 'var(--accent-primary-soft)',
                            color: 'var(--accent-primary)',
                            fontWeight: 700,
                            fontSize: '0.82rem',
                            display: 'grid',
                            placeItems: 'center',
                            flexShrink: 0,
                            marginTop: 2,
                          }}
                        >
                          {pIdx + 1}
                        </span>
                        <p style={{ margin: 0, lineHeight: 1.7, color: 'var(--text-primary)' }}>{pt}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="book-running-footer">
                  <span>{guide.title}</span>
                  <span>Page {idx + 3} of {totalPages}</span>
                </div>
              </section>
            ))}

            {/* Final Page: Printable Workbook & Crisis Support */}
            <section id="workbook-page" className="book-page" style={{ scrollMarginTop: 90 }}>
              <div className="book-running-header">
                <span>SafeMind Campus • Personal Workbook</span>
                <span>{guide.category}</span>
              </div>

              <div className="book-page-body">
                <h2 className="font-serif" style={{ fontSize: '1.75rem', marginTop: 0, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Sparkles size={20} color="var(--accent-warm)" />
                  Small Steps to Try Today
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginTop: 0, marginBottom: 14 }}>
                  Tick even one box that feels gentle today—or print this page as a quiet checklist.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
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
                          borderRadius: 10,
                          border: '1px solid var(--border-subtle)',
                          background: checked ? 'var(--accent-primary-soft)' : 'transparent',
                          cursor: 'pointer',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {checked ? (
                          <CheckSquare size={18} color="var(--accent-primary)" style={{ flexShrink: 0, marginTop: 2 }} />
                        ) : (
                          <Square size={18} color="var(--text-muted)" style={{ flexShrink: 0, marginTop: 2 }} />
                        )}
                        <span style={{ lineHeight: 1.55, textDecoration: checked ? 'line-through' : 'none', opacity: checked ? 0.8 : 1 }}>
                          {step}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Lined Reflection Notes */}
                <h3 className="font-serif" style={{ fontSize: '1.35rem', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <PenLine size={18} color="var(--accent-primary)" />
                  Reflection Space
                </h3>
                {guide.reflectionPrompts.map((prompt) => (
                  <div key={prompt} style={{ marginBottom: 18 }}>
                    <div style={{ fontStyle: 'italic', color: 'var(--text-secondary)', marginBottom: 8 }}>
                      “{prompt}”
                    </div>
                    <div className="book-lined-notes" aria-hidden="true" />
                  </div>
                ))}

                <div className="no-print" style={{ marginBottom: 22 }}>
                  <Link to="/journal" className="btn btn-secondary btn-sm">
                    Write in your private online journal
                    <ArrowRight size={14} />
                  </Link>
                </div>

                {/* When to Reach Out / Safety Back Cover */}
                <div
                  style={{
                    padding: '18px 20px',
                    borderRadius: 14,
                    background: 'var(--accent-urgent-soft)',
                    border: '1px solid var(--accent-urgent)',
                  }}
                >
                  <div style={{ fontWeight: 700, color: 'var(--accent-urgent)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <PhoneCall size={17} />
                    When to reach out for human support
                  </div>
                  <p style={{ marginTop: 0, marginBottom: 12, fontSize: '0.94rem', lineHeight: 1.6 }}>
                    {guide.whenToSeekHelp}
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                    <span className="pill-chip" style={{ background: 'var(--bg-surface-solid)' }}>
                      <strong>Tele-MANAS:</strong> 14416 / 1800-891-4416
                    </span>
                    <span className="pill-chip" style={{ background: 'var(--bg-surface-solid)' }}>
                      <strong>Emergency:</strong> 112
                    </span>
                    <button type="button" className="btn btn-urgent btn-sm no-print" onClick={() => setUrgentModalOpen(true)}>
                      All helplines
                    </button>
                  </div>
                </div>
              </div>

              <div className="book-running-footer">
                <span>Not a replacement for professional care</span>
                <span>Page {totalPages} of {totalPages}</span>
              </div>
            </section>
          </div>
        ) : (
          /* WEB SCROLLING VIEW */
          <article className="card" style={{ padding: '32px clamp(20px, 4vw, 44px)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
              <span className="pill-chip" style={{ background: 'var(--accent-primary-soft)', color: 'var(--accent-primary)', fontWeight: 600 }}>
                {guide.category}
              </span>
              <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                Chapter {chapterNum} • {guide.readTime}
              </span>
            </div>
            <h1 className="font-serif" style={{ fontSize: 'clamp(1.9rem, 4vw, 2.7rem)', marginBottom: 12 }}>
              {guide.title}
            </h1>
            <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', lineHeight: 1.65, marginTop: 0 }}>
              {guide.intro}
            </p>
            <div style={{ padding: '18px 20px', borderRadius: 14, background: 'var(--accent-primary-soft)', borderLeft: '4px solid var(--accent-primary)', margin: '24px 0' }}>
              <strong>Key Takeaway:</strong> {guide.keyTakeaway}
            </div>
            {guide.sections.map((sec, idx) => (
              <section key={sec.heading} style={{ marginBottom: 28 }}>
                <h2 className="font-serif" style={{ fontSize: '1.45rem', marginBottom: 8 }}>
                  0{idx + 1}. {sec.heading}
                </h2>
                {sec.body && <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>{sec.body}</p>}
                <ul style={{ paddingLeft: 20, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                  {sec.points.map((pt) => (
                    <li key={pt} style={{ marginBottom: 6 }}>{pt}</li>
                  ))}
                </ul>
              </section>
            ))}
            <div style={{ padding: '18px 20px', borderRadius: 14, background: 'var(--accent-urgent-soft)', border: '1px solid var(--accent-urgent)' }}>
              <strong style={{ color: 'var(--accent-urgent)' }}>When to reach out:</strong> {guide.whenToSeekHelp}{' '}
              <strong>Tele-MANAS: 14416</strong> • <strong>Emergency: 112</strong>
            </div>
          </article>
        )}

        {/* Prev / Next Chapter Navigation */}
        <div
          className="no-print"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            marginTop: 28,
            paddingTop: 20,
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          {prevGuide ? (
            <Link to={`/guides/${prevGuide.id}`} className="btn btn-secondary btn-sm">
              <ArrowLeft size={14} />
              Previous Chapter: {prevGuide.category}
            </Link>
          ) : (
            <span />
          )}
          {nextGuide && (
            <Link to={`/guides/${nextGuide.id}`} className="btn btn-primary btn-sm">
              Next Chapter: {nextGuide.category}
              <ArrowRight size={14} />
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
