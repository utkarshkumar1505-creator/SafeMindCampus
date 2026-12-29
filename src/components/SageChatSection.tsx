import React, { useEffect, useRef, useState } from 'react';
import {
  Send,
  Square,
  Plus,
  Trash2,
  Edit3,
  ChevronDown,
  ChevronUp,
  PhoneCall,
  Sparkles,
  MessageCircleHeart,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INDIAN_HELPLINES, MOOD_CHIPS, STARTER_PROMPTS } from '../data/content';
import { SageMarkdown } from './SageMarkdown';
import { Modal } from './Modal';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface ChatConversation {
  id: string;
  title: string;
  mood: string;
  createdAt: string;
  updatedAt: string;
  messages?: ChatMessage[];
}

const GUEST_STORAGE_KEY = 'safemind_guest_conversations_v1';

const WELCOME_MSG: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hi, I'm **Sage** — a warm peer listener here with you 24/7. You don't have to have everything figured out to talk. **What's on your mind right now?**",
  createdAt: new Date().toISOString(),
};

export function SageChatSection({ initialConvId }: { initialConvId?: string | null }) {
  const { user, notify, setUrgentModalOpen } = useApp();
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(initialConvId || null);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MSG]);
  const [selectedMood, setSelectedMood] = useState<string>('');
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [helplineOpen, setHelplineOpen] = useState(false);

  // Rename popup state
  const [renameTarget, setRenameTarget] = useState<ChatConversation | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const abortRef = useRef<AbortController | null>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll when messages update
  useEffect(() => {
    const el = chatScrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, streaming]);

  // Load conversations (DB for signed-in users, localStorage for guests)
  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (user) {
        try {
          const res = await fetch('/api/conversations', { credentials: 'include' });
          if (res.ok && !cancelled) {
            const data = await res.json();
            setConversations(data.conversations || []);
            if (initialConvId) {
              selectConversation(initialConvId);
            } else if (data.conversations?.length > 0) {
              selectConversation(data.conversations[0].id);
            } else {
              setActiveId(null);
              setMessages([WELCOME_MSG]);
            }
          }
        } catch {
          // ignore
        }
      } else {
        try {
          const raw = localStorage.getItem(GUEST_STORAGE_KEY);
          const parsed: ChatConversation[] = raw ? JSON.parse(raw) : [];
          setConversations(parsed);
          if (parsed.length > 0) {
            setActiveId(parsed[0].id);
            setMessages(parsed[0].messages?.length ? parsed[0].messages : [WELCOME_MSG]);
            setSelectedMood(parsed[0].mood || '');
          } else {
            setActiveId(null);
            setMessages([WELCOME_MSG]);
          }
        } catch {
          setConversations([]);
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [user, initialConvId]);

  const saveGuestConversations = (list: ChatConversation[]) => {
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(list));
  };

  const selectConversation = async (id: string) => {
    setActiveId(id);
    if (user) {
      const res = await fetch(`/api/conversations/${id}/messages`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages?.length ? data.messages : [WELCOME_MSG]);
        setSelectedMood(data.conversation?.mood || '');
      }
    } else {
      const found = conversations.find((c) => c.id === id);
      if (found) {
        setMessages(found.messages?.length ? found.messages : [WELCOME_MSG]);
        setSelectedMood(found.mood || '');
      }
    }
  };

  const handleNewChat = () => {
    if (streaming) return;
    setActiveId(null);
    setMessages([WELCOME_MSG]);
    setSelectedMood('');
    notify('Started a fresh conversation with Sage.');
  };

  const handleDeleteConversation = async (id: string) => {
    if (user) {
      const res = await fetch(`/api/conversations/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        const next = conversations.filter((c) => c.id !== id);
        setConversations(next);
        if (activeId === id) {
          setActiveId(null);
          setMessages([WELCOME_MSG]);
        }
        notify('Conversation deleted.');
      }
    } else {
      const next = conversations.filter((c) => c.id !== id);
      setConversations(next);
      saveGuestConversations(next);
      if (activeId === id) {
        setActiveId(null);
        setMessages([WELCOME_MSG]);
      }
      notify('Conversation deleted.');
    }
  };

  const handleRenameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameTarget || !renameValue.trim()) return;
    const newTitle = renameValue.trim();

    if (user) {
      const res = await fetch(`/api/conversations/${renameTarget.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ title: newTitle }),
      });
      if (res.ok) {
        setConversations((prev) =>
          prev.map((c) => (c.id === renameTarget.id ? { ...c, title: newTitle } : c))
        );
        notify('Conversation renamed.');
      }
    } else {
      const next = conversations.map((c) => (c.id === renameTarget.id ? { ...c, title: newTitle } : c));
      setConversations(next);
      saveGuestConversations(next);
      notify('Conversation renamed.');
    }
    setRenameTarget(null);
  };

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || streaming) return;

    setInput('');
    const userMsg: ChatMessage = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      role: 'user',
      content: text,
      createdAt: new Date().toISOString(),
    };
    const assistantId = crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + 1);
    const assistantPlaceholder: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      createdAt: new Date().toISOString(),
    };

    const historyForApi = messages
      .filter((m) => m.id !== 'welcome')
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg, assistantPlaceholder]);
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    let currentConvId = activeId;
    let resolvedTitle = '';
    let accumulated = '';

    try {
      const res = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        signal: controller.signal,
        body: JSON.stringify({
          message: text,
          history: historyForApi,
          conversationId: user ? currentConvId : null,
          mood: selectedMood,
        }),
      });

      if (!res.ok || !res.body) {
        throw new Error('Failed to connect to Sage.');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const ev of events) {
          const line = ev.trim();
          if (!line.startsWith('data:')) continue;
          const payload = JSON.parse(line.slice(5).trim());

          if (payload.type === 'meta') {
            if (payload.conversationId) currentConvId = payload.conversationId;
            if (payload.title) resolvedTitle = payload.title;
          } else if (payload.type === 'token') {
            accumulated += payload.token;
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantId ? { ...m, content: accumulated } : m))
            );
          }
        }
      }
    } catch (err: unknown) {
      if ((err as Error)?.name !== 'AbortError') {
        accumulated =
          accumulated ||
          'I had a brief hiccup connecting, but I am still here with you. Could you share that again?';
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, content: accumulated } : m))
        );
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;

      // Persist conversation list state
      if (user) {
        const convRes = await fetch('/api/conversations', { credentials: 'include' });
        if (convRes.ok) {
          const convData = await convRes.json();
          setConversations(convData.conversations || []);
        }
        if (currentConvId) setActiveId(currentConvId);
      } else {
        const finalMessages = [
          ...messages,
          userMsg,
          { ...assistantPlaceholder, content: accumulated || 'Stopped.' },
        ];
        const now = new Date().toISOString();
        if (!currentConvId) {
          const newId = crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
          const newConv: ChatConversation = {
            id: newId,
            title: resolvedTitle || 'Quiet check-in',
            mood: selectedMood,
            createdAt: now,
            updatedAt: now,
            messages: finalMessages,
          };
          const next = [newConv, ...conversations];
          setConversations(next);
          saveGuestConversations(next);
          setActiveId(newId);
        } else {
          const next = conversations.map((c) =>
            c.id === currentConvId ? { ...c, updatedAt: now, messages: finalMessages } : c
          );
          setConversations(next);
          saveGuestConversations(next);
        }
      }
    }
  };

  const stopStreaming = () => {
    abortRef.current?.abort();
    setStreaming(false);
  };

  return (
    <section id="chat" className="section" aria-labelledby="sage-heading">
      <div className="container">
        <div className="section-header">
          <span className="pill-chip" style={{ marginBottom: 12 }}>
            <MessageCircleHeart size={15} color="var(--accent-primary)" />
            24/7 Peer Listener • Never a diagnosis
          </span>
          <h2 id="sage-heading">Chat with Sage</h2>
          <p>
            A warm, confidential space to talk through exams, homesickness, burnout, or whatever feels heavy tonight.{' '}
            {user ? 'Your chats are saved privately to your account.' : 'Guest chats are saved in your browser.'}
          </p>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 6 }}>
            AI disclosure: When AI mode is enabled on the server, messages you send to Sage may be processed by Google Gemini to generate replies. Please avoid sharing real names, phone numbers, or other sensitive personal identifiers.
          </p>
        </div>

        {/* Collapsible Helpline Strip */}
        <div
          className="glass-panel"
          style={{ padding: '12px 18px', marginBottom: 18, borderRadius: 16 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setHelplineOpen((o) => !o)}
              aria-expanded={helplineOpen}
              style={{ paddingLeft: 4 }}
            >
              <PhoneCall size={16} color="var(--accent-urgent)" />
              <span>Need a human right now? View 24/7 Indian helplines</span>
              {helplineOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            <button
              type="button"
              className="btn btn-urgent btn-sm"
              onClick={() => setUrgentModalOpen(true)}
            >
              I need urgent help
            </button>
          </div>

          {helplineOpen && (
            <div className="grid-3" style={{ marginTop: 14, gap: 10 }}>
              {INDIAN_HELPLINES.map((h) => (
                <div
                  key={h.name}
                  style={{
                    padding: 10,
                    borderRadius: 12,
                    background: 'var(--bg-surface-solid)',
                    border: '1px solid var(--border-subtle)',
                    fontSize: '0.85rem',
                  }}
                >
                  <div style={{ fontWeight: 700 }}>{h.name}</div>
                  <div style={{ color: 'var(--accent-primary)', fontWeight: 700 }}>{h.number}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{h.hours}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Chat Workspace */}
        <div className="glass-panel chat-grid" style={{ overflow: 'hidden' }}>
          {/* Conversations Sidebar */}
          <aside
            aria-label="Saved conversations"
            style={{
              borderRight: '1px solid var(--border-subtle)',
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              background: 'var(--bg-surface)',
            }}
          >
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ width: '100%' }}
              onClick={handleNewChat}
              disabled={streaming}
            >
              <Plus size={16} />
              New chat
            </button>

            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginTop: 6 }}>
              Saved conversations ({conversations.length})
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, overflowY: 'auto', maxHeight: 420 }}>
              {conversations.length === 0 && (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '8px 0' }}>
                  Your conversations will appear here automatically.
                </p>
              )}
              {conversations.map((conv) => (
                <div
                  key={conv.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '8px 10px',
                    borderRadius: 12,
                    background: conv.id === activeId ? 'var(--accent-primary-soft)' : 'transparent',
                    border: conv.id === activeId ? '1px solid var(--accent-primary)' : '1px solid transparent',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => selectConversation(conv.id)}
                    style={{
                      flex: 1,
                      textAlign: 'left',
                      background: 'none',
                      border: 0,
                      cursor: 'pointer',
                      fontSize: '0.88rem',
                      fontWeight: conv.id === activeId ? 600 : 500,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                    title={conv.title}
                  >
                    {conv.title}
                  </button>
                  <button
                    type="button"
                    aria-label={`Rename ${conv.title}`}
                    className="btn-ghost"
                    style={{ border: 0, background: 'none', cursor: 'pointer', padding: 4 }}
                    onClick={() => {
                      setRenameTarget(conv);
                      setRenameValue(conv.title);
                    }}
                  >
                    <Edit3 size={13} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${conv.title}`}
                    className="btn-ghost"
                    style={{ border: 0, background: 'none', cursor: 'pointer', padding: 4, color: 'var(--accent-urgent)' }}
                    onClick={() => handleDeleteConversation(conv.id)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </aside>

          {/* Main Chat Column */}
          <div style={{ display: 'flex', flexDirection: 'column', height: 560 }}>
            {/* Animated Sage Presence Header */}
            <div
              style={{
                padding: '10px 16px',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                background: 'var(--bg-surface)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  className={`sage-avatar-orb ${streaming ? 'is-streaming' : ''}`}
                  aria-hidden="true"
                >
                  <span className="sage-avatar-ring" />
                  <span className="sage-avatar-core">
                    <MessageCircleHeart size={16} />
                  </span>
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.94rem', lineHeight: 1.2 }}>Sage</div>
                  <div style={{ fontSize: '0.78rem', color: streaming ? 'var(--accent-primary)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className={`sage-status-dot ${streaming ? 'is-streaming' : ''}`} aria-hidden="true" />
                    <span>{streaming ? 'Listening & replying…' : 'Here with you • 24/7'}</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-urgent btn-sm"
                style={{ flexShrink: 0 }}
                onClick={() => setUrgentModalOpen(true)}
                aria-label="Open urgent crisis help and Indian helplines"
              >
                <PhoneCall size={14} />
                Urgent help (14416)
              </button>
            </div>

            {/* Mood chips bar */}
            <div
              style={{
                padding: '9px 16px',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                flexWrap: 'wrap',
              }}
            >
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                How are you feeling?
              </span>
              {MOOD_CHIPS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSelectedMood((prev) => (prev === m ? '' : m))}
                  className="pill-chip mood-chip-anim"
                  aria-pressed={selectedMood === m}
                  style={{
                    cursor: 'pointer',
                    padding: '4px 12px',
                    fontSize: '0.79rem',
                    background: selectedMood === m ? 'var(--accent-primary)' : 'var(--bg-surface-solid)',
                    color: selectedMood === m ? '#fff' : 'var(--text-secondary)',
                  }}
                >
                  {m}
                </button>
              ))}
            </div>

            {/* Messages */}
            <div
              ref={chatScrollRef}
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: '18px 20px',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
              aria-live="polite"
            >
              {messages.map((m, idx) => {
                const isLastStreaming = streaming && idx === messages.length - 1 && m.role === 'assistant';
                return (
                  <div
                    key={m.id}
                    className={m.role === 'user' ? 'chat-msg-user' : 'chat-msg-bot'}
                    style={{
                      alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                      maxWidth: '82%',
                      padding: '12px 16px',
                      borderRadius: m.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                      background: m.role === 'user' ? 'var(--accent-primary)' : 'var(--bg-surface-solid)',
                      color: m.role === 'user' ? '#ffffff' : 'var(--text-primary)',
                      border: m.role === 'user' ? 'none' : '1px solid var(--border-subtle)',
                      boxShadow: 'var(--shadow-soft)',
                      fontSize: '0.95rem',
                    }}
                  >
                    {m.role === 'assistant' ? (
                      m.content ? (
                        <>
                          <SageMarkdown content={m.content} />
                          {isLastStreaming && <span className="sage-cursor" aria-hidden="true" />}
                        </>
                      ) : (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, color: 'var(--text-muted)' }}>
                          <span className="listening-wave" aria-hidden="true">
                            <span />
                            <span />
                            <span />
                          </span>
                          <span>Sage is listening…</span>
                        </span>
                      )
                    ) : (
                      m.content
                    )}
                  </div>
                );
              })}

              {/* Starter prompts when conversation is fresh */}
              {messages.length <= 1 && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Sparkles size={14} />
                    Not sure where to start? Try one of these:
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {STARTER_PROMPTS.map((prompt, pIdx) => (
                      <button
                        key={prompt}
                        type="button"
                        className="btn btn-secondary btn-sm starter-prompt-anim"
                        style={{
                          borderRadius: 14,
                          textAlign: 'left',
                          fontWeight: 500,
                          animationDelay: `${pIdx * 70}ms`,
                        }}
                        onClick={() => sendMessage(prompt)}
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              style={{
                padding: '12px 16px',
                borderTop: '1px solid var(--border-subtle)',
                display: 'flex',
                gap: 10,
                alignItems: 'flex-end',
                background: 'var(--bg-surface)',
              }}
            >
              <label htmlFor="sage-input" className="sr-only">
                Write a message to Sage
              </label>
              <textarea
                id="sage-input"
                className="textarea"
                rows={1}
                placeholder="Share what's on your mind… (Enter to send)"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                style={{ minHeight: 44, maxHeight: 110, flex: 1 }}
              />
              {streaming ? (
                <button type="button" className="btn btn-urgent" onClick={stopStreaming} aria-label="Stop Sage reply">
                  <Square size={16} />
                  Stop
                </button>
              ) : (
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!input.trim()}
                  aria-label="Send message"
                >
                  <Send size={16} />
                  Send
                </button>
              )}
            </form>
          </div>
        </div>
      </div>

      {/* Rename Popup */}
      <Modal
        open={Boolean(renameTarget)}
        onClose={() => setRenameTarget(null)}
        title="Rename conversation"
        maxWidth={420}
      >
        <form onSubmit={handleRenameSubmit}>
          <div className="field">
            <label htmlFor="rename-conv-input">Conversation title</label>
            <input
              id="rename-conv-input"
              className="input"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              required
              maxLength={100}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setRenameTarget(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              Save title
            </button>
          </div>
        </form>
      </Modal>

      <style>{`
        .chat-grid {
          display: grid;
          grid-template-columns: 260px 1fr;
        }
        @media (max-width: 820px) {
          .chat-grid {
            grid-template-columns: 1fr;
          }
          .chat-grid aside {
            border-right: none !important;
            border-bottom: 1px solid var(--border-subtle);
            max-height: 200px;
          }
        }
      `}</style>
    </section>
  );
}
