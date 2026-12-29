import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { AppLang, TRANSLATIONS } from '../i18n/translations';

export interface UserProfile {
  id: string;
  email: string;
  authProvider: string;
  emailVerified?: boolean;
  isAdmin?: boolean;
  name: string;
  pronouns: string;
  bio: string;
  college: string;
  year: string;
  timezone: string;
  focusAreas: string[];
  goals: string[];
  preferences: {
    anonymousByDefault: boolean;
    emailNotifications: boolean;
    weeklyCheckIn: boolean;
  };
  createdAt: string;
}

export interface UserStats {
  chats: number;
  journalEntries: number;
  moods: number;
  posts: number;
}

interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error';
}

interface AppContextValue {
  user: UserProfile | null;
  stats: UserStats | null;
  authLoading: boolean;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  lang: AppLang;
  toggleLang: () => void;
  t: (typeof TRANSLATIONS)['en'];
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  urgentModalOpen: boolean;
  setUrgentModalOpen: (open: boolean) => void;
  notify: (message: string, type?: 'success' | 'error') => void;
  refreshUser: () => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<UserProfile | null>>;
  signOut: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [urgentModalOpen, setUrgentModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('safemind_theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('safemind_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  const [lang, setLang] = useState<AppLang>(() => {
    const saved = localStorage.getItem('safemind_lang');
    return saved === 'hi' ? 'hi' : 'en';
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem('safemind_lang', lang);
  }, [lang]);

  const toggleLang = () => setLang((prev) => (prev === 'en' ? 'hi' : 'en'));
  const t = TRANSLATIONS[lang];

  const notify = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    const id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random());
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        const loggedUser = data.user || null;
        if (loggedUser) {
          const guestRaw = localStorage.getItem('safemind_guest_conversations_v1');
          if (guestRaw) {
            try {
              const parsed = JSON.parse(guestRaw);
              if (Array.isArray(parsed) && parsed.length > 0) {
                const imp = await fetch('/api/conversations/import', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  credentials: 'include',
                  body: JSON.stringify({ conversations: parsed }),
                });
                if (imp.ok) {
                  localStorage.removeItem('safemind_guest_conversations_v1');
                  const refreshed = await fetch('/api/auth/me', { credentials: 'include' });
                  if (refreshed.ok) {
                    const refreshedData = await refreshed.json();
                    setUser(refreshedData.user || null);
                    setStats(refreshedData.stats || null);
                    return;
                  }
                }
              }
            } catch {
              // ignore malformed guest storage
            }
          }
        }
        setUser(loggedUser);
        setStats(data.stats || null);
      }
    } catch {
      // ignore network error on initial load
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const signOut = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    setUser(null);
    setStats(null);
    notify('You have signed out safely.');
  };

  return (
    <AppContext.Provider
      value={{
        user,
        stats,
        authLoading,
        theme,
        toggleTheme,
        lang,
        toggleLang,
        t,
        authModalOpen,
        setAuthModalOpen,
        urgentModalOpen,
        setUrgentModalOpen,
        notify,
        refreshUser,
        setUser,
        signOut,
      }}
    >
      {children}
      <div className="toast-container" aria-live="polite" aria-atomic="true">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type === 'error' ? 'toast-error' : ''}`} role="status">
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
