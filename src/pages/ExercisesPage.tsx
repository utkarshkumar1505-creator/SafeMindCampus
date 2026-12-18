import React, { useEffect, useState } from 'react';
import { Wind, Moon, Compass, Play, Pause, RotateCcw } from 'lucide-react';
import { Ambient3DOrb } from '../components/Ambient3DOrb';

interface ExerciseDef {
  id: string;
  title: string;
  category: 'Grounding' | 'Breathing' | 'Sleep Prep';
  durationSec: number;
  steps: string[];
}

const EXERCISES: ExerciseDef[] = [
  {
    id: 'box-breathing',
    title: 'Box Breathing (4-4-4-4)',
    category: 'Breathing',
    durationSec: 120,
    steps: [
      'Inhale gently through your nose for 4 seconds.',
      'Hold your breath softly for 4 seconds.',
      'Exhale slowly through your mouth for 4 seconds.',
      'Rest empty for 4 seconds, then repeat.',
    ],
  },
  {
    id: 'grounding-54321',
    title: '5-4-3-2-1 Sensory Grounding',
    category: 'Grounding',
    durationSec: 180,
    steps: [
      '5 things you can see around your room right now.',
      '4 things you can physically feel (chair, fabric, cool air).',
      '3 distinct sounds you can hear.',
      '2 scents you notice, and 1 thing you can taste.',
    ],
  },
  {
    id: 'sleep-478',
    title: '4-7-8 Sleep Wind-Down',
    category: 'Sleep Prep',
    durationSec: 180,
    steps: [
      'Rest your tongue gently behind your upper front teeth.',
      'Inhale quietly through your nose for 4 seconds.',
      'Hold for 7 seconds without straining.',
      'Exhale slowly with a soft whoosh for 8 seconds.',
    ],
  },
];

export function ExercisesPage() {
  const [activeId, setActiveId] = useState<string>('box-breathing');
  const [secondsLeft, setSecondsLeft] = useState<number>(120);
  const [running, setRunning] = useState(false);

  const active = EXERCISES.find((e) => e.id === activeId) || EXERCISES[0];

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running]);

  const selectExercise = (ex: ExerciseDef) => {
    setRunning(false);
    setActiveId(ex.id);
    setSecondsLeft(ex.durationSec);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const elapsed = active.durationSec - secondsLeft;
  const breathCycle = elapsed % 16;
  const breathLabel =
    activeId === 'box-breathing'
      ? breathCycle < 4
        ? 'Inhale gently (4s)'
        : breathCycle < 8
        ? 'Hold softly (4s)'
        : breathCycle < 12
        ? 'Exhale slowly (4s)'
        : 'Rest empty (4s)'
      : activeId === 'sleep-478'
      ? elapsed % 19 < 4
        ? 'Inhale through nose (4s)'
        : elapsed % 19 < 11
        ? 'Hold gently (7s)'
        : 'Exhale whoosh (8s)'
      : 'Notice one sense at a time';
  const breathExpanded =
    activeId === 'box-breathing'
      ? breathCycle < 8
      : activeId === 'sleep-478'
      ? elapsed % 19 < 11
      : true;

  const breathProgress =
    activeId === 'box-breathing'
      ? breathCycle < 4
        ? (breathCycle + 1) / 4
        : breathCycle < 8
        ? 1
        : breathCycle < 12
        ? 1 - (breathCycle - 8 + 1) / 4
        : 0
      : activeId === 'sleep-478'
      ? elapsed % 19 < 4
        ? ((elapsed % 19) + 1) / 4
        : elapsed % 19 < 11
        ? 1
        : 1 - (elapsed % 19 - 11 + 1) / 8
      : 0.5;

  return (
    <main className="container section">
      <div className="section-header">
        <h1>Guided Exercises</h1>
        <p>Short, timer-guided grounding, breathing, and sleep-prep practices you can do right from your hostel or desk.</p>
      </div>

      <div className="grid-3" style={{ marginBottom: 28 }}>
        {EXERCISES.map((ex) => (
          <button
            key={ex.id}
            type="button"
            className="card"
            onClick={() => selectExercise(ex)}
            style={{
              textAlign: 'left',
              cursor: 'pointer',
              borderColor: activeId === ex.id ? 'var(--accent-primary)' : undefined,
              background: activeId === ex.id ? 'var(--accent-primary-soft)' : undefined,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, color: 'var(--accent-primary)', fontWeight: 600, fontSize: '0.85rem' }}>
              {ex.category === 'Breathing' && <Wind size={16} />}
              {ex.category === 'Grounding' && <Compass size={16} />}
              {ex.category === 'Sleep Prep' && <Moon size={16} />}
              {ex.category}
            </div>
            <h2 style={{ fontSize: '1.2rem', marginBottom: 6 }}>{ex.title}</h2>
            <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              {Math.round(ex.durationSec / 60)} min guided timer
            </div>
          </button>
        ))}
      </div>

      <div className="glass-panel" style={{ padding: 30 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 18, marginBottom: 20 }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: 4 }}>{active.title}</h2>
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Follow along at your own comfortable pace.</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              aria-live="polite"
              style={{
                fontSize: '2rem',
                fontWeight: 700,
                fontVariantNumeric: 'tabular-nums',
                minWidth: 92,
                textAlign: 'center',
              }}
            >
              {mins}:{secs}
            </div>
            <button type="button" className="btn btn-primary" onClick={() => setRunning((r) => !r)}>
              {running ? <Pause size={16} /> : <Play size={16} />}
              {running ? 'Pause' : 'Start'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              aria-label="Reset timer"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(active.durationSec);
              }}
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap', marginBottom: 22 }}>
          <div
            aria-hidden="true"
            style={{
              width: 150,
              height: 150,
              borderRadius: '24px',
              background: 'var(--bg-surface-muted)',
              border: '1px solid var(--border-subtle)',
              overflow: 'hidden',
              flexShrink: 0,
            }}
          >
            <Ambient3DOrb
              mode="breathe"
              breathActive={running}
              breathProgress={breathExpanded ? Math.max(0.45, breathProgress) : breathProgress}
            />
          </div>
          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>
              {running ? 'Live 3D Breath Pacer' : 'Ready when you are'}
            </div>
            <div style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--accent-primary)' }}>
              {running ? breathLabel : 'Press Start to begin the 3D guided pacer'}
            </div>
          </div>
        </div>

        <ol style={{ margin: 0, paddingLeft: 20, color: 'var(--text-secondary)', fontSize: '1.02rem' }}>
          {active.steps.map((step) => (
            <li key={step} style={{ marginBottom: 10 }}>
              {step}
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
