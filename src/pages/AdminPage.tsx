import React, { useEffect, useState } from 'react';
import { Shield, Trash2, CheckCircle2, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface AdminOverview {
  totals: {
    users: number;
    therapyIntakes: number;
    volunteerApplications: number;
    forumReports: number;
    feedbackSubmissions: number;
  };
  feedbackSubmissions: {
    id: string;
    name: string;
    email: string;
    college: string;
    category: string;
    message: string;
    crisisFlag: boolean;
    status: 'new' | 'read' | 'resolved';
    createdAt: string;
  }[];
  therapyIntakes: {
    id: string;
    name: string;
    email: string;
    concerns: string;
    preferredSpecialisation: string;
    availability: string;
    urgency: string;
    createdAt: string;
  }[];
  volunteerApplications: {
    id: string;
    roleType: string;
    name: string;
    email: string;
    college: string;
    availability: string;
    motivation: string;
    createdAt: string;
  }[];
  forumReports: {
    id: string;
    postId: string;
    reason: string;
    postTitle: string | null;
    postCategory: string | null;
    createdAt: string;
  }[];
}

export function AdminPage() {
  const { user, authLoading, setAuthModalOpen, notify } = useApp();
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/overview', { credentials: 'include' });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not load admin dashboard.');
        setData(null);
      } else {
        setData(json);
      }
    } catch {
      setError('Network error while loading admin dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.isAdmin) load();
  }, [user?.isAdmin]);

  const dismissReport = async (id: string) => {
    const res = await fetch(`/api/admin/reports/${id}`, { method: 'DELETE', credentials: 'include' });
    if (res.ok) {
      notify('Report dismissed.');
      load();
    }
  };

  const deletePost = async (postId: string) => {
    const res = await fetch(`/api/admin/forum/${postId}`, { method: 'DELETE', credentials: 'include' });
    if (res.ok) {
      notify('Forum post deleted.');
      load();
    }
  };

  const updateFeedbackStatus = async (id: string, status: 'new' | 'read' | 'resolved') => {
    const res = await fetch(`/api/admin/feedback/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify(`Feedback marked as ${status}.`);
      load();
    }
  };

  if (authLoading) {
    return (
      <main className="container section">
        <p style={{ color: 'var(--text-secondary)' }}>Loading…</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="container section" style={{ maxWidth: 640 }}>
        <div className="card" style={{ textAlign: 'center', padding: 36 }}>
          <Shield size={32} color="var(--accent-primary)" style={{ marginBottom: 12 }} />
          <h1>Admin Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Please sign in with an authorized admin account to view submissions and reports.</p>
          <button type="button" className="btn btn-primary" onClick={() => setAuthModalOpen(true)}>
            Sign in
          </button>
        </div>
      </main>
    );
  }

  if (!user.isAdmin) {
    return (
      <main className="container section" style={{ maxWidth: 640 }}>
        <div className="card" style={{ textAlign: 'center', padding: 36 }}>
          <Shield size={32} color="var(--accent-urgent)" style={{ marginBottom: 12 }} />
          <h1>Access Restricted</h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 0 }}>
            This dashboard is restricted to authorized administrators configured via <code>ADMIN_EMAILS</code> (verified accounts) or the admin role.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="container section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
        <div className="section-header" style={{ marginBottom: 0 }}>
          <h1>Admin Dashboard</h1>
          <p>Review saved interest forms and anonymous forum reports.</p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={load} disabled={loading}>
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {error && (
        <div role="alert" style={{ padding: 12, borderRadius: 12, background: 'var(--accent-urgent-soft)', color: 'var(--accent-urgent)', marginBottom: 18 }}>
          {error}
        </div>
      )}

      {data && (
        <>
          <div className="grid-3" style={{ marginBottom: 28 }}>
            <div className="card">
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Registered Users</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 700 }}>{data.totals.users}</div>
            </div>
            <div className="card">
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Therapy Interest Forms</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 700 }}>{data.totals.therapyIntakes}</div>
            </div>
            <div className="card">
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Volunteer / Reports</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 700 }}>
                {data.totals.volunteerApplications} / {data.totals.forumReports}
              </div>
            </div>
          </div>

          <section className="card" style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: 14 }}>
              Feedback & Support ({data.feedbackSubmissions.length})
            </h2>
            {data.feedbackSubmissions.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>No feedback submissions yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {data.feedbackSubmissions.map((f) => (
                  <div
                    key={f.id}
                    style={{
                      padding: 12,
                      borderRadius: 12,
                      background: 'var(--bg-surface-muted)',
                      border: f.crisisFlag ? '1px solid var(--accent-urgent)' : 'none',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
                      <div>
                        <strong>{f.category}</strong>
                        {f.crisisFlag && (
                          <span style={{ marginLeft: 8, fontSize: '0.78rem', color: 'var(--accent-urgent)', fontWeight: 700 }}>
                            Crisis keyword flagged
                          </span>
                        )}
                        <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                          {f.name || 'Anonymous'}{f.email ? ` (${f.email})` : ''}{f.college ? ` • ${f.college}` : ''}
                        </div>
                      </div>
                      <select
                        aria-label={`Status for feedback ${f.id}`}
                        className="select"
                        style={{ width: 'auto', padding: '4px 10px', fontSize: '0.85rem' }}
                        value={f.status}
                        onChange={(e) => updateFeedbackStatus(f.id, e.target.value as 'new' | 'read' | 'resolved')}
                      >
                        <option value="new">new</option>
                        <option value="read">read</option>
                        <option value="resolved">resolved</option>
                      </select>
                    </div>
                    <div style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>{f.message}</div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card" style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: 14 }}>Forum Reports ({data.forumReports.length})</h2>
            {data.forumReports.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>No open reports.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {data.forumReports.map((r) => (
                  <div key={r.id} style={{ padding: 12, borderRadius: 12, background: 'var(--bg-surface-muted)', display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>{r.postTitle || 'Deleted post'}</div>
                      <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{r.reason}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => dismissReport(r.id)}>
                        <CheckCircle2 size={14} />
                        Dismiss
                      </button>
                      {r.postId && (
                        <button type="button" className="btn btn-urgent btn-sm" onClick={() => deletePost(r.postId)}>
                          <Trash2 size={14} />
                          Delete post
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card" style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: 14 }}>Therapy Interest Forms ({data.therapyIntakes.length})</h2>
            {data.therapyIntakes.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>No submissions yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {data.therapyIntakes.map((t) => (
                  <div key={t.id} style={{ padding: 12, borderRadius: 12, background: 'var(--bg-surface-muted)' }}>
                    <div style={{ fontWeight: 600 }}>{t.name} ({t.email})</div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: 6 }}>
                      {t.preferredSpecialisation} • {t.availability} • {t.urgency}
                    </div>
                    <div style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>{t.concerns}</div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card">
            <h2 style={{ fontSize: '1.25rem', marginBottom: 14 }}>Volunteer Interest Forms ({data.volunteerApplications.length})</h2>
            {data.volunteerApplications.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>No applications yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {data.volunteerApplications.map((v) => (
                  <div key={v.id} style={{ padding: 12, borderRadius: 12, background: 'var(--bg-surface-muted)' }}>
                    <div style={{ fontWeight: 600 }}>{v.name} ({v.email}) — {v.roleType}</div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: 6 }}>
                      {v.college} • {v.availability}
                    </div>
                    <div style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>{v.motivation}</div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
