import React, { useState } from 'react';
import { Users, CheckCircle2, ArrowRight } from 'lucide-react';
import { VOLUNTEER_ROLES } from '../data/content';
import { RevealCard } from './RevealCard';
import { Modal } from './Modal';
import { useApp } from '../context/AppContext';

export function VolunteerSection() {
  const { notify } = useApp();
  const [selectedRole, setSelectedRole] = useState<(typeof VOLUNTEER_ROLES)[0] | null>(null);
  const [applyOpen, setApplyOpen] = useState(false);

  const [roleType, setRoleType] = useState('Peer Listener');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [college, setCollege] = useState('');
  const [experience, setExperience] = useState('');
  const [availability, setAvailability] = useState('Weekends & evenings');
  const [motivation, setMotivation] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const openApplyFor = (roleId: string) => {
    setRoleType(roleId);
    setSelectedRole(null);
    setError('');
    setApplyOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !college.trim() || !motivation.trim()) {
      setError('Please fill in your name, valid email, college, and motivation.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/volunteer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ roleType, name, email, college, experience, availability, motivation }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit application.');
      } else {
        setApplyOpen(false);
        setName('');
        setEmail('');
        setCollege('');
        setExperience('');
        setMotivation('');
        notify('Volunteer interest saved. Nobody is currently reviewing applications or sending replies.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="volunteer" className="section" aria-labelledby="volunteer-heading">
      <div className="container">
        <div className="section-header">
          <span className="pill-chip" style={{ marginBottom: 12 }}>
            <Users size={15} color="var(--accent-primary)" />
            Student-Led Care
          </span>
          <h2 id="volunteer-heading">Volunteer with SafeMind Campus</h2>
          <p>Register interest in future student-led care roles across India. Applications are not currently being reviewed, and no reply timeline is promised.</p>
        </div>

        <div className="grid-3">
          {VOLUNTEER_ROLES.map((role, idx) => (
            <RevealCard key={role.id} delayMs={idx * 80} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--accent-primary)', marginBottom: 6 }}>
                  {role.commitment}
                </div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: 8 }}>{role.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>{role.summary}</p>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSelectedRole(role)}>
                  Role details
                </button>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => openApplyFor(role.id)}>
                  Apply
                  <ArrowRight size={14} />
                </button>
              </div>
            </RevealCard>
          ))}
        </div>
      </div>

      {/* Role Details Popup */}
      <Modal
        open={Boolean(selectedRole)}
        onClose={() => setSelectedRole(null)}
        title={selectedRole?.title || ''}
        subtitle={selectedRole?.commitment}
      >
        {selectedRole && (
          <div>
            <p style={{ color: 'var(--text-secondary)', marginTop: 0 }}>{selectedRole.summary}</p>
            <h3 style={{ fontSize: '1.05rem', marginBottom: 8 }}>What we look for</h3>
            <ul style={{ paddingLeft: 18, color: 'var(--text-secondary)', marginBottom: 20 }}>
              {selectedRole.requirements.map((req) => (
                <li key={req} style={{ marginBottom: 6 }}>
                  {req}
                </li>
              ))}
            </ul>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSelectedRole(null)}>
                Close
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => openApplyFor(selectedRole.id)}>
                Apply for {selectedRole.title}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Volunteer Application Popup */}
      <Modal
        open={applyOpen}
        onClose={() => setApplyOpen(false)}
        title="Volunteer Interest Form"
        subtitle="Nobody is currently reviewing applications, so we cannot promise a reply or start date. If you need support yourself, call Tele-MANAS (14416) or 112."
      >
        {error && (
          <div role="alert" style={{ padding: 10, borderRadius: 10, background: 'var(--accent-urgent-soft)', color: 'var(--accent-urgent)', marginBottom: 14 }}>
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="vol-role">Role</label>
            <select id="vol-role" className="select" value={roleType} onChange={(e) => setRoleType(e.target.value)}>
              {VOLUNTEER_ROLES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title}
                </option>
              ))}
            </select>
          </div>
          <div className="grid-2" style={{ gap: 12 }}>
            <div className="field">
              <label htmlFor="vol-name">Full name</label>
              <input id="vol-name" className="input" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="vol-email">Email</label>
              <input id="vol-email" className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>
          <div className="grid-2" style={{ gap: 12 }}>
            <div className="field">
              <label htmlFor="vol-college">College / University</label>
              <input id="vol-college" className="input" required placeholder="e.g., Delhi University" value={college} onChange={(e) => setCollege(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="vol-avail">Weekly availability</label>
              <input id="vol-avail" className="input" value={availability} onChange={(e) => setAvailability(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="vol-exp">Relevant experience (optional)</label>
            <input id="vol-exp" className="input" placeholder="Peer support, NSS, campus clubs, etc." value={experience} onChange={(e) => setExperience(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="vol-mot">Why would you like to volunteer?</label>
            <textarea id="vol-mot" className="textarea" required value={motivation} onChange={(e) => setMotivation(e.target.value)} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setApplyOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
              <CheckCircle2 size={15} />
              {submitting ? 'Submitting…' : 'Submit application'}
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
