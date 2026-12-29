import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  MessageCircleHeart,
  CalendarHeart,
  Users,
  ShieldCheck,
  Clock,
  Sparkles,
  ChevronDown,
} from 'lucide-react';
import { RevealCard } from '../components/RevealCard';
import { Ambient3DOrb } from '../components/Ambient3DOrb';
import { SageChatSection } from '../components/SageChatSection';
import { TherapySection } from '../components/TherapySection';
import { ResourcesSection } from '../components/ResourcesSection';
import { CommunitySection } from '../components/CommunitySection';
import { VolunteerSection } from '../components/VolunteerSection';

export function HomePage() {
  const [searchParams] = useSearchParams();
  const convParam = searchParams.get('chat');
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const onScroll = () => setScrollY(Math.min(window.scrollY, 600));
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main>
      {/* Opening Hero Section */}
      <section
        aria-labelledby="hero-heading"
        style={{
          position: 'relative',
          minHeight: '86vh',
          display: 'flex',
          alignItems: 'center',
          overflow: 'hidden',
          padding: '64px 0 80px',
        }}
      >
        {/* Drifting full-width calming background photo with subtle scroll parallax */}
        <div
          aria-hidden="true"
          className="hero-bg-drift"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'url(/images/hero-bg.svg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            transform: `translate3d(0, ${scrollY * 0.14}px, 0)`,
            zIndex: 0,
          }}
        />
        {/* Gentle contrast veil for light/dark readability */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(250,247,242,0.58) 0%, rgba(250,247,242,0.82) 100%)',
            zIndex: 1,
          }}
          className="hero-veil"
        />

        {/* Softly floating shapes */}
        <div
          aria-hidden="true"
          className="floating-shape"
          style={{
            position: 'absolute',
            top: '14%',
            right: '10%',
            width: 180,
            height: 180,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(212,137,90,0.22), transparent 70%)',
            zIndex: 1,
          }}
        />
        <div
          aria-hidden="true"
          className="floating-shape-slow"
          style={{
            position: 'absolute',
            bottom: '16%',
            left: '6%',
            width: 220,
            height: 220,
            borderRadius: '44% 56% 62% 38% / 46% 52% 48% 54%',
            background: 'radial-gradient(circle, rgba(59,122,104,0.2), transparent 70%)',
            zIndex: 1,
          }}
        />

        <div className="container hero-layout" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ maxWidth: 640 }}>
            <h1
              id="hero-heading"
              className="glide-in"
              style={{
                fontSize: 'clamp(2.35rem, 5.2vw, 3.85rem)',
                marginBottom: 18,
                letterSpacing: '-0.02em',
              }}
            >
              You don’t have to carry it alone
            </h1>

            <p
              className="glide-in glide-delay-1"
              style={{
                fontSize: 'clamp(1.06rem, 2vw, 1.25rem)',
                color: 'var(--text-secondary)',
                marginBottom: 24,
                maxWidth: 590,
              }}
            >
              A warm, private space for college students across India. Talk with Sage anytime, explore Indian crisis & self-help resources, or read an anonymous student community.
            </p>

            {/* Trust chips */}
            <div
              className="glide-in glide-delay-2"
              style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 30 }}
            >
              <span className="pill-chip">
                <Sparkles size={14} color="var(--accent-primary)" />
                Free
              </span>
              <span className="pill-chip">
                <ShieldCheck size={14} color="var(--accent-primary)" />
                Confidential
              </span>
              <span className="pill-chip">
                <Clock size={14} color="var(--accent-primary)" />
                24/7
              </span>
            </div>

            {/* Hero CTA buttons */}
            <div
              className="glide-in glide-delay-3"
              style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}
            >
              <button
                type="button"
                className="btn btn-primary pulse-glow"
                style={{ padding: '14px 26px', fontSize: '1rem' }}
                onClick={() => scrollTo('chat')}
              >
                <MessageCircleHeart size={19} />
                Start a free chat
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '14px 24px', fontSize: '1rem' }}
                onClick={() => scrollTo('therapy')}
              >
                <CalendarHeart size={18} />
                Find a therapist
              </button>
            </div>
          </div>

          <div className="hero-3d-stage glide-in glide-delay-2" aria-hidden="true">
            <Ambient3DOrb mode="hero" />
          </div>
        </div>

        {/* Bouncing scroll cue */}
        <button
          type="button"
          onClick={() => scrollTo('services')}
          aria-label="Scroll to services"
          className="bounce-cue"
          style={{
            position: 'absolute',
            bottom: 22,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 2,
            background: 'var(--bg-glass)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '50%',
            width: 42,
            height: 42,
            display: 'grid',
            placeItems: 'center',
            cursor: 'pointer',
          }}
        >
          <ChevronDown size={20} color="var(--text-secondary)" />
        </button>
      </section>

      {/* Services Section */}
      <section id="services" className="section" aria-labelledby="services-heading">
        <div className="container">
          <div className="section-header">
            <h2 id="services-heading">Support that meets you where you are</h2>
            <p>No streaks, no points, no pressure—just calm tools and real care whenever you need them.</p>
          </div>

          <div className="grid-3">
            <RevealCard className="card" delayMs={0}>
              <div
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 14,
                  background: 'var(--accent-primary-soft)',
                  color: 'var(--accent-primary)',
                  display: 'grid',
                  placeItems: 'center',
                  marginBottom: 14,
                }}
              >
                <MessageCircleHeart size={24} />
              </div>
              <h3 style={{ fontSize: '1.3rem', marginBottom: 8 }}>24/7 Chat</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
                Talk to Sage, a warm peer listener who understands hostel life, exam pressure, and family expectations.
              </p>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => scrollTo('chat')}>
                Open chat
              </button>
            </RevealCard>

            <RevealCard className="card" delayMs={90}>
              <div
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 14,
                  background: 'var(--accent-warm-soft)',
                  color: 'var(--accent-warm)',
                  display: 'grid',
                  placeItems: 'center',
                  marginBottom: 14,
                }}
              >
                <CalendarHeart size={24} />
              </div>
              <h3 style={{ fontSize: '1.3rem', marginBottom: 8 }}>Therapy Resources</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
                Find free Indian support like Tele-MANAS (14416) or 112 for emergencies. Matching submissions are not yet reviewed.
              </p>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => scrollTo('therapy')}>
                View options
              </button>
            </RevealCard>

            <RevealCard className="card" delayMs={180}>
              <div
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 14,
                  background: 'var(--accent-primary-soft)',
                  color: 'var(--accent-primary)',
                  display: 'grid',
                  placeItems: 'center',
                  marginBottom: 14,
                }}
              >
                <Users size={24} />
              </div>
              <h3 style={{ fontSize: '1.3rem', marginBottom: 8 }}>Community</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
                Read and share openly in a 100% anonymous student forum where nobody’s identity is ever revealed.
              </p>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => scrollTo('community')}>
                Visit forum
              </button>
            </RevealCard>
          </div>
        </div>
      </section>

      <SageChatSection initialConvId={convParam} />
      <TherapySection />
      <ResourcesSection />
      <CommunitySection />
      <VolunteerSection />

      <style>{`
        .hero-layout {
          display: grid;
          grid-template-columns: 1.2fr 0.8fr;
          align-items: center;
          gap: 28px;
        }
        .hero-3d-stage {
          width: 100%;
          height: 400px;
          max-width: 440px;
          justify-self: center;
        }
        @media (max-width: 900px) {
          .hero-layout {
            grid-template-columns: 1fr;
          }
          .hero-3d-stage {
            height: 260px;
            max-width: 300px;
          }
        }
        [data-theme='dark'] .hero-veil {
          background: linear-gradient(180deg, rgba(17,25,23,0.68) 0%, rgba(17,25,23,0.88) 100%) !important;
        }
      `}</style>
    </main>
  );
}
