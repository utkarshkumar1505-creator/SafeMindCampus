import React, { useEffect, useState } from 'react';
import { MessageSquare, Plus, Trash2, ShieldCheck, Send, Flag } from 'lucide-react';
import { RevealCard } from './RevealCard';
import { Modal } from './Modal';
import { useApp } from '../context/AppContext';

interface ForumReply {
  id: string;
  postId: string;
  body: string;
  createdAt: string;
  isMine: boolean;
}

interface ForumPost {
  id: string;
  title: string;
  category: string;
  body: string;
  isExample?: boolean;
  createdAt: string;
  isMine: boolean;
  replies: ForumReply[];
}

export function CommunitySection() {
  const { notify, setUrgentModalOpen } = useApp();
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [filterCat, setFilterCat] = useState<string>('All');
  const [newPostOpen, setNewPostOpen] = useState(false);
  const [replyTarget, setReplyTarget] = useState<ForumPost | null>(null);
  const [reportTarget, setReportTarget] = useState<ForumPost | null>(null);
  const [reportReason, setReportReason] = useState('Distressing or unsafe content');

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Exams');
  const [body, setBody] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [error, setError] = useState('');

  const loadPosts = async () => {
    try {
      const res = await fetch('/api/forum', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts || []);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (title.trim().length < 4 || body.trim().length < 8) {
      setError('Please add a clear title and a few words for your post.');
      return;
    }
    const res = await fetch('/api/forum', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ title, category, body }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Could not publish post.');
      return;
    }
    setPosts((prev) => [data.post, ...prev]);
    setTitle('');
    setBody('');
    setNewPostOpen(false);
    notify('Posted anonymously to the community.');
    if (data.crisisDetected) {
      setUrgentModalOpen(true);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTarget) return;
    const res = await fetch(`/api/forum/${reportTarget.id}/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ reason: reportReason }),
    });
    if (res.ok) {
      setReportTarget(null);
      notify('Report saved. Posts are not actively moderated yet — call Tele-MANAS (14416) or 112 in an emergency.');
    }
  };

  const handleDeletePost = async (id: string) => {
    const res = await fetch(`/api/forum/${id}`, { method: 'DELETE', credentials: 'include' });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== id));
      notify('Your post was deleted.');
    }
  };

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyTarget || replyBody.trim().length < 2) return;
    const res = await fetch(`/api/forum/${replyTarget.id}/replies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ body: replyBody }),
    });
    const data = await res.json();
    if (res.ok) {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === replyTarget.id ? { ...p, replies: [...p.replies, data.reply] } : p
        )
      );
      setReplyBody('');
      setReplyTarget(null);
      notify('Anonymous reply added.');
    }
  };

  const handleDeleteReply = async (postId: string, replyId: string) => {
    const res = await fetch(`/api/forum/replies/${replyId}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (res.ok) {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, replies: p.replies.filter((r) => r.id !== replyId) } : p
        )
      );
      notify('Your reply was deleted.');
    }
  };

  const categories = ['All', 'Exams', 'Homesickness', 'Burnout', 'Relationships', 'General'];
  const visiblePosts = filterCat === 'All' ? posts : posts.filter((p) => p.category === filterCat);

  return (
    <section id="community" className="section" aria-labelledby="community-heading">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16, marginBottom: 28 }}>
          <div className="section-header" style={{ marginBottom: 0 }}>
            <span className="pill-chip" style={{ marginBottom: 12 }}>
              <ShieldCheck size={15} color="var(--accent-primary)" />
              100% Anonymous • No Usernames Shown
            </span>
            <h2 id="community-heading">Anonymous Student Community</h2>
            <p>
              Share openly and support fellow students across India. Nobody’s identity is ever shown or exposed. Posts and reports are not currently monitored by moderators — for urgent help, call <strong>Tele-MANAS (14416)</strong> or <strong>112</strong>.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setError('');
              setNewPostOpen(true);
            }}
          >
            <Plus size={16} />
            Start a topic
          </button>
        </div>

        {/* Category filter */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 22 }}>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className="pill-chip"
              aria-pressed={filterCat === cat}
              onClick={() => setFilterCat(cat)}
              style={{
                cursor: 'pointer',
                background: filterCat === cat ? 'var(--accent-primary)' : 'var(--bg-glass)',
                color: filterCat === cat ? '#fff' : 'var(--text-secondary)',
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {visiblePosts.map((post, idx) => (
            <RevealCard key={post.id} delayMs={idx * 50} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className="pill-chip" style={{ fontSize: '0.78rem' }}>
                    {post.category}
                  </span>
                  {post.isExample && (
                    <span
                      className="pill-chip"
                      style={{
                        fontSize: '0.74rem',
                        background: 'var(--accent-warm-soft)',
                        color: 'var(--accent-warm)',
                        borderColor: 'var(--accent-warm)',
                      }}
                    >
                      Example post
                    </span>
                  )}
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {post.isExample ? 'Sample entry' : 'Anonymous student'} • {new Date(post.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </span>
                </div>
                {post.isMine && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ color: 'var(--accent-urgent)' }}
                    onClick={() => handleDeletePost(post.id)}
                    aria-label="Delete your post"
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>
                )}
              </div>

              <h3 style={{ fontSize: '1.2rem', marginBottom: 8 }}>{post.title}</h3>
              <p style={{ color: 'var(--text-secondary)', marginTop: 0 }}>{post.body}</p>

              {/* Replies */}
              {post.replies.length > 0 && (
                <div
                  style={{
                    marginTop: 14,
                    paddingTop: 14,
                    borderTop: '1px solid var(--border-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  {post.replies.map((r) => (
                    <div
                      key={r.id}
                      style={{
                        padding: '10px 14px',
                        borderRadius: 12,
                        background: 'var(--bg-surface-muted)',
                        fontSize: '0.92rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 10,
                        alignItems: 'flex-start',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 3 }}>
                          Anonymous peer
                        </div>
                        <div>{r.body}</div>
                      </div>
                      {r.isMine && (
                        <button
                          type="button"
                          className="btn-ghost"
                          style={{ border: 0, background: 'none', cursor: 'pointer', color: 'var(--accent-urgent)' }}
                          aria-label="Delete your reply"
                          onClick={() => handleDeleteReply(post.id, r.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div style={{ marginTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setReplyBody('');
                    setReplyTarget(post);
                  }}
                >
                  <MessageSquare size={14} />
                  Reply anonymously ({post.replies.length})
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setReportTarget(post)}
                  aria-label="Report post"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <Flag size={14} />
                  Report
                </button>
              </div>
            </RevealCard>
          ))}
        </div>
      </div>

      {/* New Topic Popup */}
      <Modal
        open={newPostOpen}
        onClose={() => setNewPostOpen(false)}
        title="Start an anonymous topic"
        subtitle="Your name and email are never attached to forum posts."
      >
        {error && (
          <div role="alert" style={{ padding: 10, borderRadius: 10, background: 'var(--accent-urgent-soft)', color: 'var(--accent-urgent)', marginBottom: 14 }}>
            {error}
          </div>
        )}
        <form onSubmit={handleCreatePost}>
          <div className="field">
            <label htmlFor="post-cat">Topic area</label>
            <select id="post-cat" className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option>Exams</option>
              <option>Homesickness</option>
              <option>Burnout</option>
              <option>Relationships</option>
              <option>General</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="post-title">Title</label>
            <input
              id="post-title"
              className="input"
              required
              minLength={4}
              placeholder="What’s on your mind?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="post-body">Your thoughts</label>
            <textarea
              id="post-body"
              className="textarea"
              required
              minLength={8}
              placeholder="Share what you are going through…"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setNewPostOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              Post anonymously
            </button>
          </div>
        </form>
      </Modal>

      {/* Reply Popup */}
      <Modal
        open={Boolean(replyTarget)}
        onClose={() => setReplyTarget(null)}
        title="Reply anonymously"
        subtitle={replyTarget?.title}
      >
        <form onSubmit={handleReplySubmit}>
          <div className="field">
            <label htmlFor="reply-body">Your supportive reply</label>
            <textarea
              id="reply-body"
              className="textarea"
              required
              minLength={2}
              placeholder="Write something kind, honest, or grounding…"
              value={replyBody}
              onChange={(e) => setReplyBody(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setReplyTarget(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              <Send size={14} />
              Post reply
            </button>
          </div>
        </form>
      </Modal>
      {/* Report Popup */}
      <Modal
        open={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        title="Report post"
        subtitle="Reports are saved anonymously, though nobody is actively moderating the forum yet. If someone may be in danger, call Tele-MANAS (14416) or 112."
      >
        <form onSubmit={handleReportSubmit}>
          <div className="field">
            <label htmlFor="report-reason">Reason</label>
            <select
              id="report-reason"
              className="select"
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
            >
              <option>Distressing or unsafe content</option>
              <option>Harassment or unkind reply</option>
              <option>Spam or off-topic promotion</option>
              <option>Personal contact details accidentally shared</option>
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setReportTarget(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              Submit report
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
