import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Heart, Sliders, MessageCircleHeart, BookOpen, Smile, Users, History, Save, Download, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/Modal';

const FOCUS_OPTIONS = [
  'Exam & academic stress',
  'Sleep & rest',
  'Homesickness',
  'Burnout recovery',
  'Social connection',
  'Self-compassion',
  'Family expectations',
];

export function ProfilePage() {
  const { user, stats, authLoading, setAuthModalOpen, setUser, refreshUser, notify } = useApp();
  const [tab, setTab] = useState<'personal' | 'wellness' | 'preferences'>('personal');

  const [name, setName] = useState('');
  const [pronouns, setPronouns] = useState('');
  const [bio, setBio] = useState('');
  const [college, setCollege] = useState('');
  const [year, setYear] = useState('');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [focusAreas, setFocusAreas] = useState<string[]>([]);
  const [goalsText, setGoalsText] = useState('');
  const [anonymousByDefault, setAnonymousByDefault] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(false);
  const [weeklyCheckIn, setWeeklyCheckIn] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPronouns(user.pronouns || '');
      setBio(user.bio || '');
      setCollege(user.college || '');
      setYear(user.year || '');
      setTimezone(user.timezone || 'Asia/Kolkata');
      setFocusAreas(user.focusAreas || []);
      setGoalsText((user.goals || []).join('\n'));
      setAnonymousByDefault(user.preferences?.anonymousByDefault ?? true);
      setEmailNotifications(user.preferences?.emailNotifications ?? false);
      setWeeklyCheckIn(user.preferences?.weeklyCheckIn ?? true);
    }
  }, [user]);

  if (authLoading) {
    return (
      <main className="container section">
        <p>Loading your private profile…</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="container section" style={{ maxWidth: 620, textAlign: 'center' }}>
        <div className="glass-panel" style={{ padding: 36 }}>
          <h1>Your Private Space</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Sign in to customize your profile, track moods, keep a private journal, and view your Sage chat history.
          </p>
          <button type="button" className="btn btn-primary" onClick={() => setAuthModalOpen(true)}>
            Sign in to continue
          </button>
        </div>
      </main>
    );
  }

  // Completeness meter
  const filledFields = [
    name.trim(),
    pronouns.trim(),
    bio.trim(),
    college.trim(),
    year.trim(),
    focusAreas.length > 0 ? 'yes' : '',
    goalsText.trim(),
  ].filter(Boolean).length;
  const completeness = Math.round((filledFields / 7) * 100);

  const toggleFocus = (item: string) => {
    setFocusAreas((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const goals = goalsText
        .split('\n')
        .map((g) => g.trim())
        .filter(Boolean);

      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name,
          pronouns,
          bio,
          college,
          year,
          timezone,
          focusAreas,
          goals,
          preferences: { anonymousByDefault, emailNotifications, weeklyCheckIn },
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        await refreshUser();
        notify('Profile saved privately.');
      } else {
        const err = await res.json().catch(() => ({}));
        notify(err.error || 'Could not save profile.', 'error');
      }
    } catch {
      notify('Network error while saving profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExportData = async () => {
    try {
      const res = await fetch('/api/account/export', { credentials: 'include' });
      if (!res.ok) {
        notify('Could not export your data.', 'error');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'safemind-my-data.json';
      a.click();
      URL.revokeObjectURL(url);
      notify('Your data export has been downloaded.');
    } catch {
      notify('Network error while exporting data.', 'error');
    }
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeleteError('');
    try {
      const res = await fetch('/api/account', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ password: deletePassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setDeleteError(data.error || 'Could not delete account.');
        return;
      }
      setDeleteModalOpen(false);
      setUser(null);
      notify('Your account and all private data have been permanently deleted.');
    } catch {
      setDeleteError('Network error. Please try again.');
    }
  };

  return (
    <main className="container section">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 'clamp(1.85rem, 3.5vw, 2.5rem)', marginBottom: 6 }}>
          {user.name ? `Welcome, ${user.name}` : 'Your Profile'}
        </h1>
        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{user.email}</p>
      </div>

      {/* Summary + Completeness + Activity Dashboard */}
      <div className="grid-2" style={{ marginBottom: 28 }}>
        <div className="glass-panel" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Profile Completeness</h2>
            <span style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>{completeness}%</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={completeness}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Profile completeness"
            style={{
              height: 10,
              borderRadius: 999,
              background: 'var(--bg-surface-muted)',
              overflow: 'hidden',
              marginBottom: 12,
            }}
          >
            <div
              style={{
                width: `${completeness}%`,
                height: '100%',
                background: 'var(--accent-primary)',
                transition: 'width 0.3s ease',
              }}
            />
          </div>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Sharing your college context and focus areas helps Sage tailor support naturally—never recited back.
          </p>
        </div>

        <div className="glass-panel" style={{ padding: 24 }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>Your Activity</h2>
          <div className="grid-2" style={{ gap: 12 }}>
            {(
              [
                ['Sage Chats', stats?.chats ?? 0, MessageCircleHeart],
                ['Journal Entries', stats?.journalEntries ?? 0, BookOpen],
                ['Mood Check-ins', stats?.moods ?? 0, Smile],
                ['Forum Posts', stats?.posts ?? 0, Users],
              ] as const
            ).map(([label, val, Icon]) => {
              const IconComp = Icon;
              return (
                <div
                  key={label}
                  style={{
                    padding: 12,
                    borderRadius: 14,
                    background: 'var(--bg-surface-solid)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <IconComp size={18} color="var(--accent-primary)" />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1.15rem' }}>{val}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{label}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Wellness Journey Quick Links */}
      <div className="card" style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: 12 }}>Your Wellness Journey</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <Link to="/chats" className="btn btn-primary btn-sm">
            <History size={15} />
            View Sage Chat History
          </Link>
          <Link to="/journal" className="btn btn-secondary btn-sm">
            <BookOpen size={15} />
            Open Private Journal
          </Link>
          <Link to="/mood" className="btn btn-secondary btn-sm">
            <Smile size={15} />
            Track Mood
          </Link>
          <Link to="/exercises" className="btn btn-secondary btn-sm">
            Guided Exercises
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="glass-panel" style={{ padding: 26 }}>
        <div role="tablist" aria-label="Profile settings tabs" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 22 }}>
          {[
            ['personal', 'Personal', User],
            ['wellness', 'Wellness', Heart],
            ['preferences', 'Preferences', Sliders],
          ].map(([id, label, Icon]) => {
            const IconComp = Icon as React.ComponentType<{ size?: number }>;
            const active = tab === id;
            return (
              <button
                key={String(id)}
                type="button"
                role="tab"
                aria-selected={active}
                className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setTab(id as 'personal' | 'wellness' | 'preferences')}
              >
                <IconComp size={15} />
                {String(label)}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSave}>
          {tab === 'personal' && (
            <div>
              <div className="grid-2" style={{ gap: 14 }}>
                <div className="field">
                  <label htmlFor="p-name">Name or preferred nickname</label>
                  <input id="p-name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="p-pronouns">Pronouns</label>
                  <input id="p-pronouns" className="input" placeholder="e.g., she/her, he/him, they/them" value={pronouns} onChange={(e) => setPronouns(e.target.value)} />
                </div>
              </div>
              <div className="grid-2" style={{ gap: 14 }}>
                <div className="field">
                  <label htmlFor="p-college">College / University</label>
                  <input id="p-college" className="input" placeholder="e.g., IIT Madras, DU, Christ University" value={college} onChange={(e) => setCollege(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="p-year">Year of study</label>
                  <select id="p-year" className="select" value={year} onChange={(e) => setYear(e.target.value)}>
                    <option value="">Select year</option>
                    <option>1st Year UG</option>
                    <option>2nd Year UG</option>
                    <option>3rd Year UG</option>
                    <option>4th Year UG</option>
                    <option>Postgraduate / PhD</option>
                  </select>
                </div>
              </div>
              <div className="field">
                <label htmlFor="p-tz">Timezone</label>
                <input id="p-tz" className="input" value={timezone} onChange={(e) => setTimezone(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="p-bio">A little about you (private)</label>
                <textarea id="p-bio" className="textarea" placeholder="Hostel life, major, things that bring you comfort…" value={bio} onChange={(e) => setBio(e.target.value)} />
              </div>
            </div>
          )}

          {tab === 'wellness' && (
            <div>
              <div className="field">
                <label>Focus areas</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {FOCUS_OPTIONS.map((item) => {
                    const selected = focusAreas.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        className="pill-chip"
                        aria-pressed={selected}
                        onClick={() => toggleFocus(item)}
                        style={{
                          cursor: 'pointer',
                          background: selected ? 'var(--accent-primary)' : 'var(--bg-surface-solid)',
                          color: selected ? '#fff' : 'var(--text-secondary)',
                        }}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="field">
                <label htmlFor="p-goals">Personal wellness goals (one per line)</label>
                <textarea
                  id="p-goals"
                  className="textarea"
                  placeholder="Sleep before 1 AM on weekdays&#10;Take a 15-minute walk without my phone"
                  value={goalsText}
                  onChange={(e) => setGoalsText(e.target.value)}
                />
              </div>
            </div>
          )}

          {tab === 'preferences' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 18 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={anonymousByDefault}
                  onChange={(e) => setAnonymousByDefault(e.target.checked)}
                />
                <span>Keep my forum activity 100% anonymous (always enforced)</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={emailNotifications}
                  onChange={(e) => setEmailNotifications(e.target.checked)}
                />
                <span>Receive occasional gentle resource updates via email</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={weeklyCheckIn}
                  onChange={(e) => setWeeklyCheckIn(e.target.checked)}
                />
                <span>Show a calm weekly reflection reminder in my dashboard</span>
              </label>
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={16} />
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      </div>

      {/* Data Privacy & Account Controls */}
      <div className="card" style={{ marginTop: 24 }}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: 8 }}>Your Data & Account Controls</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: 0 }}>
          Download a full copy of your private profile, Sage chats, journal, and moods, or permanently erase your account.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportData}>
            <Download size={15} />
            Export my data (JSON)
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ color: 'var(--accent-urgent)' }}
            onClick={() => {
              setDeletePassword('');
              setDeleteError('');
              setDeleteModalOpen(true);
            }}
          >
            <Trash2 size={15} />
            Delete my account
          </button>
        </div>
      </div>

      <Modal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Permanently delete your account?"
        subtitle="This immediately erases your profile, Sage chat history, journal entries, and mood logs."
      >
        {deleteError && (
          <div role="alert" style={{ padding: 10, borderRadius: 10, background: 'var(--accent-urgent-soft)', color: 'var(--accent-urgent)', marginBottom: 14 }}>
            {deleteError}
          </div>
        )}
        <form onSubmit={handleDeleteAccount}>
          {user.authProvider === 'email' && (
            <div className="field">
              <label htmlFor="del-pass">Confirm your password</label>
              <input
                id="del-pass"
                type="password"
                className="input"
                required
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
              />
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setDeleteModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-urgent btn-sm">
              <Trash2 size={15} />
              Permanently delete
            </button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
