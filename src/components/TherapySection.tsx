import React, { useState } from 'react';
import { CalendarHeart, HelpCircle, CheckCircle2, Sparkles } from 'lucide-react';
import { THERAPY_FAQS } from '../data/content';
import { RevealCard } from './RevealCard';
import { Modal } from './Modal';
import { useApp } from '../context/AppContext';

export function TherapySection() {
  const { user, notify } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [concerns, setConcerns] = useState('');
  const [specialisation, setSpecialisation] = useState('Academic stress & anxiety');
  const [availability, setAvailability] = useState('Weekday evenings (6–9 PM IST)');
  const [urgency, setUrgency] = useState('Within this week');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const openForm = () => {
    setName((prev) => prev || user?.name || '');
    setEmail((prev) => prev || user?.email || '');
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter your name and a valid email address.');
      return;
    }
    if (concerns.trim().length < 10) {
      setError('Please share at least a sentence about what you would like support with.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/therapy-intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name,
          email,
          concerns,
          preferredSpecialisation: specialisation,
          availability,
          urgency,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit intake form.');
      } else {
        setModalOpen(false);
        setConcerns('');
        notify('Interest form saved. Submissions are not monitored yet — for support now, call Tele-MANAS (14416) or 112.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="therapy" className="section" aria-labelledby="therapy-heading">
      <div className="container">
        <div className="section-header">
          <span className="pill-chip" style={{ marginBottom: 12 }}>
            <CalendarHeart size={15} color="var(--accent-primary)" />
            Licensed Indian Counsellors
          </span>
          <h2 id="therapy-heading">Considering Therapy?</h2>
          <p>
            If struggles have been lingering for two weeks or more, speaking with a qualified therapist can give you steady, personalized support.
          </p>
        </div>

        <div className="grid-2" style={{ alignItems: 'start' }}>
          <RevealCard className="glass-panel" style={{ padding: 28 }}>
            <h3 style={{ fontSize: '1.35rem', marginBottom: 10 }}>Therapy Interest Form (Not Yet Staffed)</h3>
            <p style={{ color: 'var(--text-secondary)', marginTop: 0 }}>
              Nobody is currently reviewing therapy matching submissions, so we cannot match you with a therapist or promise a reply time right now.
            </p>
            <div
              role="note"
              style={{
                padding: '12px 14px',
                borderRadius: 12,
                background: 'var(--accent-urgent-soft)',
                border: '1px solid var(--accent-urgent)',
                marginBottom: 18,
                fontSize: '0.92rem',
              }}
            >
              <strong>Need to talk to someone now?</strong> Call <strong>Tele-MANAS: 14416</strong> (or <strong>1800-891-4416</strong>, 24/7 toll-free). In an emergency, call <strong>112</strong>.
            </div>
            <ul style={{ paddingLeft: 18, color: 'var(--text-secondary)', marginBottom: 22 }}>
              <li>Never shared with your college or family</li>
              <li>You can still save an interest form for when staffing begins</li>
              <li>No guaranteed response or matching timeline</li>
            </ul>
            <button type="button" className="btn btn-primary" onClick={openForm}>
              <Sparkles size={16} />
              Save Interest Form
            </button>
          </RevealCard>

          <RevealCard delayMs={100} className="card">
            <h3 style={{ fontSize: '1.2rem', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              <HelpCircle size={18} color="var(--accent-primary)" />
              Frequently Asked Questions
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {THERAPY_FAQS.map((item) => (
                <div key={item.q} style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: 12 }}>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>{item.q}</div>
                  <div style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>{item.a}</div>
                </div>
              ))}
            </div>
          </RevealCard>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Therapy Interest Form"
        subtitle="Nobody is currently reviewing these submissions, and we cannot guarantee matching or a reply. For support now, call Tele-MANAS (14416) or 112."
      >
        {error && (
          <div role="alert" style={{ padding: 10, borderRadius: 10, background: 'var(--accent-urgent-soft)', color: 'var(--accent-urgent)', marginBottom: 14 }}>
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="grid-2" style={{ gap: 12 }}>
            <div className="field">
              <label htmlFor="ti-name">Your name or initials</label>
              <input id="ti-name" className="input" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="ti-email">Private email</label>
              <input id="ti-email" className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>

          <div className="field">
            <label htmlFor="ti-spec">Preferred specialisation</label>
            <select id="ti-spec" className="select" value={specialisation} onChange={(e) => setSpecialisation(e.target.value)}>
              <option>Academic stress & anxiety</option>
              <option>Low mood & depression</option>
              <option>Family pressure & relationships</option>
              <option>Identity, LGBTQIA+ & belonging</option>
              <option>Grief, trauma & life transitions</option>
              <option>Not sure yet — help me choose</option>
            </select>
          </div>

          <div className="grid-2" style={{ gap: 12 }}>
            <div className="field">
              <label htmlFor="ti-avail">Availability</label>
              <select id="ti-avail" className="select" value={availability} onChange={(e) => setAvailability(e.target.value)}>
                <option>Weekday evenings (6–9 PM IST)</option>
                <option>Weekday afternoons</option>
                <option>Weekends</option>
                <option>Flexible</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="ti-urgency">How soon would you like to start?</label>
              <select id="ti-urgency" className="select" value={urgency} onChange={(e) => setUrgency(e.target.value)}>
                <option>Within 48 hours</option>
                <option>Within this week</option>
                <option>Within 2 weeks</option>
                <option>Just exploring options</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="ti-concerns">What has been weighing on you?</label>
            <textarea
              id="ti-concerns"
              className="textarea"
              required
              minLength={10}
              placeholder="Share as much or as little as feels comfortable…"
              value={concerns}
              onChange={(e) => setConcerns(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <CheckCircle2 size={16} />
              {submitting ? 'Saving…' : 'Submit intake'}
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
