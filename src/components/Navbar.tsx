import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  HeartHandshake,
  Sun,
  Moon,
  Menu,
  X,
  PhoneCall,
  User,
  BookOpen,
  Smile,
  Wind,
  Compass,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export function Navbar() {
  const { user, theme, toggleTheme, lang, toggleLang, t, setAuthModalOpen, setUrgentModalOpen, signOut } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionLink = (hash: string) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 900,
        background: 'var(--bg-glass)',
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
        borderBottom: '1px solid var(--border-subtle)',
      }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 68,
          gap: 12,
        }}
      >
        <Link
          to="/"
          aria-label="SafeMind Campus home"
          style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700, fontSize: '1.12rem' }}
        >
          <span
            style={{
              width: 36,
              height: 36,
              borderRadius: '12px',
              background: 'var(--accent-primary)',
              color: '#fff',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <HeartHandshake size={20} />
          </span>
          <span className="font-serif" style={{ fontSize: '1.2rem' }}>
            SafeMind Campus
          </span>
        </Link>

        {/* Desktop navigation links */}
        <nav aria-label="Primary sections" className="nav-desktop" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {[
            [t.nav.services, 'services'],
            [t.nav.chat, 'chat'],
            [t.nav.therapy, 'therapy'],
            [t.nav.resources, 'resources'],
            [t.nav.community, 'community'],
            [t.nav.volunteer, 'volunteer'],
          ].map(([label, id]) => (
            <button
              key={id}
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => handleSectionLink(id)}
            >
              {label}
            </button>
          ))}
        </nav>

        {/* Right actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="btn btn-urgent btn-sm"
            onClick={() => setUrgentModalOpen(true)}
            aria-label={t.urgentHelp}
          >
            <PhoneCall size={15} />
            <span className="hide-xs">{t.urgentHelp}</span>
          </button>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={toggleLang}
            aria-label={lang === 'en' ? 'Switch language to Hindi' : 'Switch language to English'}
            style={{ fontWeight: 600, padding: '6px 10px' }}
          >
            {lang === 'en' ? 'हिंदी' : 'EN'}
          </button>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            style={{
              padding: 9,
              transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
              transform: theme === 'dark' ? 'rotate(180deg)' : 'rotate(0deg)',
            }}
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          {!user ? (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setAuthModalOpen(true)}
            >
              {t.signIn}
            </button>
          ) : (
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                <User size={15} />
                <span>{user.name ? user.name.split(' ')[0] : 'Account'}</span>
                <ChevronDown size={14} />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="card"
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 'calc(100% + 8px)',
                    width: 210,
                    padding: 8,
                    zIndex: 950,
                  }}
                >
                  {[
                    ['/profile', 'Profile', User],
                    ['/journal', 'Journal', BookOpen],
                    ['/mood', 'Mood', Smile],
                    ['/exercises', 'Exercises', Wind],
                    ['/resources', 'Resources', Compass],
                  ].map(([to, label, Icon]) => {
                    const IconComp = Icon as React.ComponentType<{ size?: number }>;
                    return (
                      <Link
                        key={String(to)}
                        to={String(to)}
                        role="menuitem"
                        className="btn btn-ghost btn-sm"
                        style={{ width: '100%', justifyContent: 'flex-start', borderRadius: 10 }}
                        onClick={() => setMenuOpen(false)}
                      >
                        <IconComp size={15} />
                        {String(label)}
                      </Link>
                    );
                  })}
                  <hr style={{ border: 0, borderTop: '1px solid var(--border-subtle)', margin: '6px 0' }} />
                  <button
                    type="button"
                    role="menuitem"
                    className="btn btn-ghost btn-sm"
                    style={{ width: '100%', justifyContent: 'flex-start', borderRadius: 10, color: 'var(--accent-urgent)' }}
                    onClick={() => {
                      setMenuOpen(false);
                      signOut();
                    }}
                  >
                    <LogOut size={15} />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            className="btn btn-ghost btn-sm nav-mobile-toggle"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          className="nav-mobile-drawer"
          style={{
            padding: '12px 20px 20px',
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          {[
            ['Services', 'services'],
            ['Chat with Sage', 'chat'],
            ['Considering Therapy?', 'therapy'],
            ['Resources', 'resources'],
            ['Community Forum', 'community'],
            ['Volunteer', 'volunteer'],
          ].map(([label, id]) => (
            <button
              key={id}
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ justifyContent: 'flex-start' }}
              onClick={() => handleSectionLink(id)}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      <style>{`
        .nav-mobile-toggle { display: none; }
        @media (max-width: 960px) {
          .nav-desktop { display: none !important; }
          .nav-mobile-toggle { display: inline-flex; }
        }
        @media (max-width: 520px) {
          .hide-xs { display: none; }
        }
      `}</style>
    </header>
  );
}
