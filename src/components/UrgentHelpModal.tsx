import React, { useEffect, useState } from 'react';
import { PhoneCall, ShieldAlert, Wind, CheckCircle2 } from 'lucide-react';
import { Modal } from './Modal';
import { useApp } from '../context/AppContext';
import { INDIAN_HELPLINES } from '../data/content';

export function UrgentHelpModal() {
  const { urgentModalOpen, setUrgentModalOpen } = useApp();
  const [breathingActive, setBreathingActive] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(4);

  const phases = ['Inhale slowly', 'Hold gently', 'Exhale slowly', 'Rest & hold'];

  useEffect(() => {
    if (!breathingActive || !urgentModalOpen) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setPhaseIndex((p) => (p + 1) % 4);
          return 4;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [breathingActive, urgentModalOpen]);

  return (
    <Modal
      open={urgentModalOpen}
      onClose={() => {
        setBreathingActive(false);
        setUrgentModalOpen(false);
      }}
      title="You are not alone — Urgent Help"
      subtitle="Free, confidential crisis support across India, 24/7."
      maxWidth={640}
    >
      <div
        style={{
          padding: 14,
          borderRadius: 14,
          background: 'var(--accent-urgent-soft)',
          border: '1px solid var(--accent-urgent)',
          marginBottom: 18,
          display: 'flex',
          gap: 12,
          alignItems: 'flex-start',
        }}
      >
        <ShieldAlert size={22} color="var(--accent-urgent)" style={{ flexShrink: 0, marginTop: 2 }} />
        <div style={{ fontSize: '0.93rem' }}>
          <strong>If you are in immediate physical danger:</strong> Call <strong>112</strong> right away or reach out to a trusted friend, roommate, or campus warden so you don’t have to be alone.
        </div>
      </div>

      <h3 style={{ fontSize: '1.1rem', marginBottom: 10 }}>Indian Crisis Helplines</h3>
      <div className="grid-2" style={{ gap: 10, marginBottom: 20 }}>
        {INDIAN_HELPLINES.map((h) => (
          <div
            key={h.name}
            style={{
              padding: 12,
              borderRadius: 14,
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-surface-muted)',
            }}
          >
            <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{h.name}</div>
            <div style={{ color: 'var(--accent-primary)', fontWeight: 700, fontSize: '1rem', margin: '3px 0' }}>
              <PhoneCall size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              {h.number}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{h.hours}</div>
          </div>
        ))}
      </div>

      {/* Box Breathing Guide */}
      <div
        style={{
          padding: 16,
          borderRadius: 16,
          border: '1px solid var(--border-subtle)',
          background: 'var(--accent-primary-soft)',
          marginBottom: 18,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              aria-hidden="true"
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                background: 'var(--accent-primary)',
                color: '#fff',
                display: 'grid',
                placeItems: 'center',
                transform: breathingActive
                  ? phaseIndex === 0 || phaseIndex === 1
                    ? 'scale(1.18)'
                    : 'scale(0.86)'
                  : 'scale(1)',
                transition: 'transform 3.6s ease-in-out',
                flexShrink: 0,
              }}
            >
              <Wind size={20} />
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>Box Breathing Guide (4-4-4-4)</div>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                {breathingActive ? `${phases[phaseIndex]} • ${secondsLeft}s` : 'Slow down your nervous system while you wait.'}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setBreathingActive((a) => !a);
              setPhaseIndex(0);
              setSecondsLeft(4);
            }}
          >
            {breathingActive ? 'Pause' : 'Start breathing'}
          </button>
        </div>
      </div>

      <div className="grid-2" style={{ gap: 14 }}>
        <div>
          <h3 style={{ fontSize: '1rem', marginBottom: 8 }}>Things to do while you wait</h3>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            <li>Sip cool water slowly or splash water on your face.</li>
            <li>Sit with your back against a wall and feet flat on the floor.</li>
            <li>Text one safe person: “Can you just sit with me for a bit?”</li>
          </ul>
        </div>
        <div>
          <h3 style={{ fontSize: '1rem', marginBottom: 8 }}>Safe-space tips</h3>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            <li>Move anything that feels unsafe out of arm’s reach.</li>
            <li>Step into a lit, common space or sit near your roommate.</li>
            <li>Keep your phone charged and helpline numbers open.</li>
          </ul>
        </div>
      </div>

      <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setUrgentModalOpen(false)}>
          <CheckCircle2 size={16} />
          Close
        </button>
      </div>
    </Modal>
  );
}
