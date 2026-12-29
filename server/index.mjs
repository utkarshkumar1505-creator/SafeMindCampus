import express from 'express';
import cookieParser from 'cookie-parser';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, DB_PATH } from './db.mjs';
import { generateSageReply, generateAutoTitle, detectCrisis } from './sage.mjs';
import { encryptField, decryptField, hashEmail, isEncryptionEnabled } from './crypto.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 3001);
const IS_PROD = process.env.NODE_ENV === 'production';

if (IS_PROD) {
  app.set('trust proxy', 1);
}

app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

// Security headers (including HSTS, CSP & Permissions-Policy)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (IS_PROD) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' https://accounts.google.com/gsi/client; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://accounts.google.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://*.googleusercontent.com; frame-src https://accounts.google.com; connect-src 'self' https://accounts.google.com;"
  );
  next();
});

// In-memory rate limiter with periodic cleanup
const rateBuckets = new Map();
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of rateBuckets.entries()) {
    if (now > v.resetAt) rateBuckets.delete(k);
  }
}, 5 * 60_000).unref();

function rateLimit(maxRequests, windowMs, bucketName = '') {
  return (req, res, next) => {
    const normalizedPath = `${req.baseUrl}${req.path}`.toLowerCase().replace(/\/+$/, '') || '/';
    const routeKey = bucketName ? bucketName.toLowerCase() : normalizedPath;
    const key = `${req.ip}:${routeKey}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (bucket.count >= maxRequests) {
      return res.status(429).json({ error: 'Too many requests right now. Please pause for a moment and try again.' });
    }
    bucket.count += 1;
    next();
  };
}

// Password hashing helpers
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, hash] = stored.split(':');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(derived, 'hex'));
}

function getAdminEmailSet() {
  return new Set(
    String(process.env.ADMIN_EMAILS || '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  );
}

function isAdminUser(row) {
  if (!row) return false;
  if (row.role === 'admin') return true;
  if (!row.email_verified) return false;
  const email = decryptField(row.email).trim().toLowerCase();
  return Boolean(email && getAdminEmailSet().has(email));
}

function sanitizeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: decryptField(row.email),
    authProvider: row.auth_provider,
    emailVerified: Boolean(row.email_verified),
    isAdmin: isAdminUser(row),
    name: decryptField(row.name),
    pronouns: row.pronouns,
    bio: row.bio,
    college: row.college,
    year: row.year,
    timezone: row.timezone,
    focusAreas: JSON.parse(row.focus_areas_json || '[]'),
    goals: JSON.parse(row.goals_json || '[]'),
    preferences: {
      anonymousByDefault: Boolean(row.pref_anonymous),
      emailNotifications: Boolean(row.pref_email_notifications),
      weeklyCheckIn: Boolean(row.pref_weekly_checkin),
    },
    createdAt: row.created_at,
  };
}

function createSession(res, userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const expires = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 14); // 14 days
  db.prepare('INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)').run(
    token,
    userId,
    expires.toISOString(),
    now.toISOString()
  );
  res.cookie('sm_session', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: IS_PROD,
    maxAge: 1000 * 60 * 60 * 24 * 14,
    path: '/',
  });
}

function getOrCreateGuestToken(req, res) {
  let token = req.cookies?.sm_guest;
  if (!token) {
    token = crypto.randomUUID();
    res.cookie('sm_guest', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: IS_PROD,
      maxAge: 1000 * 60 * 60 * 24 * 365,
      path: '/',
    });
  }
  return token;
}

// Auth middleware
app.use((req, _res, next) => {
  const token = req.cookies?.sm_session;
  req.user = null;
  if (token) {
    const session = db
      .prepare('SELECT user_id, expires_at FROM sessions WHERE token = ?')
      .get(token);
    if (session && new Date(session.expires_at) > new Date()) {
      const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(session.user_id);
      if (userRow) {
        req.user = sanitizeUser(userRow);
      }
    }
  }
  next();
});

function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Please sign in to access this private space.' });
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Please sign in to continue.' });
  }
  if (!req.user.isAdmin) {
    return res.status(403).json({ error: 'Admin access is required for this resource.' });
  }
  next();
}

function hashVerificationToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

function createEmailVerificationToken() {
  const raw = crypto.randomBytes(24).toString('hex');
  const hash = hashVerificationToken(raw);
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(); // 24 hours
  return { raw, hash, expiresAt };
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmail(value) {
  return typeof value === 'string' && value.trim().length <= 254 && EMAIL_REGEX.test(value.trim());
}

function validatePassword(value) {
  if (typeof value !== 'string') return 'Password must be a text string.';
  if (value.length < 8) return 'Password must be at least 8 characters.';
  if (value.length > 128) return 'Password must be 128 characters or fewer.';
  if (!/[a-zA-Z]/.test(value) || !/[0-9]/.test(value)) {
    return 'Password must include at least one letter and one number.';
  }
  return null;
}

function isStringInRange(value, min, max) {
  if (typeof value !== 'string') return false;
  const len = value.trim().length;
  return len >= min && len <= max;
}

function optionalString(value, max) {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') return null;
  return value.trim().slice(0, max);
}

function findUserByEmail(normalizedEmail) {
  const emailBlindIndex = hashEmail(normalizedEmail);
  return (
    db.prepare('SELECT * FROM users WHERE email_hash = ?').get(emailBlindIndex) ||
    db.prepare('SELECT * FROM users WHERE email = ?').get(normalizedEmail)
  );
}

// --- AUTH ROUTES ---
app.post('/api/auth/register', rateLimit(15, 60_000), (req, res) => {
  const { email, password, name = '' } = req.body || {};
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  const passwordError = validatePassword(password);
  if (passwordError) {
    return res.status(400).json({ error: passwordError });
  }
  const safeName = optionalString(name, 100);
  if (safeName === null) {
    return res.status(400).json({ error: 'Name must be a text string.' });
  }
  const normalizedEmail = email.trim().toLowerCase();
  const existing = findUserByEmail(normalizedEmail);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const verification = createEmailVerificationToken();
  db.prepare(
    `INSERT INTO users (id, email, email_hash, password_hash, auth_provider, email_verified, verification_token_hash, verification_expires_at, name, created_at)
     VALUES (?, ?, ?, ?, 'email', 0, ?, ?, ?, ?)`
  ).run(
    id,
    encryptField(normalizedEmail),
    hashEmail(normalizedEmail),
    hashPassword(password),
    verification.hash,
    verification.expiresAt,
    encryptField(safeName),
    now
  );

  createSession(res, id);
  const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  const response = { user: sanitizeUser(userRow) };
  if (!IS_PROD) {
    response.devVerificationToken = verification.raw;
  }
  res.status(201).json(response);
});

app.post('/api/auth/verify-email', rateLimit(20, 60_000), (req, res) => {
  const { token } = req.body || {};
  if (!token || typeof token !== 'string' || token.trim().length < 16) {
    return res.status(400).json({ error: 'A valid verification token is required.' });
  }
  const hash = hashVerificationToken(token.trim());
  const userRow = db
    .prepare('SELECT * FROM users WHERE verification_token_hash = ?')
    .get(hash);
  if (!userRow) {
    return res.status(400).json({ error: 'Invalid or already used verification token.' });
  }
  if (!userRow.verification_expires_at || new Date(userRow.verification_expires_at) < new Date()) {
    return res.status(400).json({ error: 'This verification token has expired. Please request a new one.' });
  }
  db.prepare(
    'UPDATE users SET email_verified = 1, verification_token_hash = NULL, verification_expires_at = NULL WHERE id = ?'
  ).run(userRow.id);
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(userRow.id);
  res.json({ ok: true, user: sanitizeUser(updated) });
});

app.post('/api/auth/resend-verification', requireAuth, rateLimit(5, 60_000), (req, res) => {
  if (req.user.emailVerified) {
    return res.json({ ok: true, alreadyVerified: true });
  }
  const verification = createEmailVerificationToken();
  db.prepare(
    'UPDATE users SET verification_token_hash = ?, verification_expires_at = ? WHERE id = ?'
  ).run(verification.hash, verification.expiresAt, req.user.id);
  const response = { ok: true };
  if (!IS_PROD) {
    response.devVerificationToken = verification.raw;
  }
  res.json(response);
});

app.post('/api/auth/forgot-password', rateLimit(10, 60_000, 'forgot-password'), (req, res) => {
  const { email } = req.body || {};
  const genericMessage = 'If an account matches that email, a password reset token has been created.';
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  const normalizedEmail = email.trim().toLowerCase();
  const userRow = findUserByEmail(normalizedEmail);
  const response = { ok: true, message: genericMessage };

  if (userRow && userRow.auth_provider === 'email') {
    const raw = crypto.randomBytes(24).toString('hex');
    const hash = hashVerificationToken(raw);
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60).toISOString(); // 1 hour
    db.prepare('UPDATE users SET reset_token_hash = ?, reset_expires_at = ? WHERE id = ?').run(
      hash,
      expiresAt,
      userRow.id
    );
    if (!IS_PROD) {
      response.devResetToken = raw;
    }
  }
  res.json(response);
});

app.post('/api/auth/reset-password', rateLimit(10, 60_000, 'reset-password'), (req, res) => {
  const { token, newPassword } = req.body || {};
  if (!token || typeof token !== 'string' || token.trim().length < 16) {
    return res.status(400).json({ error: 'A valid reset token is required.' });
  }
  const passwordError = validatePassword(newPassword);
  if (passwordError) {
    return res.status(400).json({ error: passwordError });
  }
  const hash = hashVerificationToken(token.trim());
  const userRow = db.prepare('SELECT * FROM users WHERE reset_token_hash = ?').get(hash);
  if (!userRow) {
    return res.status(400).json({ error: 'Invalid or already used reset token.' });
  }
  if (!userRow.reset_expires_at || new Date(userRow.reset_expires_at) < new Date()) {
    return res.status(400).json({ error: 'This reset token has expired. Please request a new one.' });
  }
  db.exec('BEGIN');
  try {
    db.prepare(
      'UPDATE users SET password_hash = ?, reset_token_hash = NULL, reset_expires_at = NULL WHERE id = ?'
    ).run(hashPassword(newPassword), userRow.id);
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userRow.id);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  res.json({ ok: true });
});

app.post('/api/auth/login', rateLimit(20, 60_000), (req, res) => {
  const { email, password } = req.body || {};
  if (!isValidEmail(email) || typeof password !== 'string' || password.length === 0 || password.length > 128) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const normalizedEmail = email.trim().toLowerCase();
  const userRow = findUserByEmail(normalizedEmail);
  if (!userRow || !verifyPassword(password, userRow.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  createSession(res, userRow.id);
  res.json({ user: sanitizeUser(userRow) });
});

app.get('/api/config', (_req, res) => {
  res.json({
    googleClientId: process.env.GOOGLE_CLIENT_ID || null,
  });
});

app.post('/api/auth/google', rateLimit(15, 60_000), async (req, res) => {
  const { idToken } = req.body || {};
  if (!process.env.GOOGLE_CLIENT_ID) {
    return res.status(403).json({
      error: 'Google Sign-In is not configured on this server yet. Please sign in with email.',
    });
  }
  if (!idToken || typeof idToken !== 'string') {
    return res.status(400).json({ error: 'Missing Google ID token.' });
  }

  let verifiedEmail = '';
  let verifiedName = '';
  try {
    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
    );
    if (!verifyRes.ok) {
      return res.status(401).json({ error: 'Could not verify Google token.' });
    }
    const tokenInfo = await verifyRes.json();
    if (tokenInfo.aud !== process.env.GOOGLE_CLIENT_ID || tokenInfo.email_verified !== 'true') {
      return res.status(401).json({ error: 'Google token audience or email verification failed.' });
    }
    verifiedEmail = String(tokenInfo.email || '').trim().toLowerCase();
    verifiedName = String(tokenInfo.name || '').trim().slice(0, 100);
  } catch {
    return res.status(502).json({ error: 'Google verification service unavailable.' });
  }

  let userRow = findUserByEmail(verifiedEmail);
  if (!userRow) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO users (id, email, email_hash, password_hash, auth_provider, email_verified, name, created_at)
       VALUES (?, ?, ?, NULL, 'google', 1, ?, ?)`
    ).run(id, encryptField(verifiedEmail), hashEmail(verifiedEmail), encryptField(verifiedName), now);
    userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  } else if (userRow.auth_provider === 'email' && !userRow.email_verified) {
    return res.status(409).json({
      error: 'An unverified email account already exists for this address. Please verify your email or sign in with your password first.',
    });
  }
  createSession(res, userRow.id);
  res.json({ user: sanitizeUser(userRow) });
});

app.post('/api/auth/logout', (req, res) => {
  const token = req.cookies?.sm_session;
  if (token) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
  }
  res.clearCookie('sm_session', { path: '/' });
  res.json({ ok: true });
});

app.get('/api/auth/me', (req, res) => {
  if (!req.user) return res.json({ user: null, stats: null });

  const chatsCount = db
    .prepare('SELECT COUNT(*) as c FROM conversations WHERE user_id = ?')
    .get(req.user.id).c;
  const journalCount = db
    .prepare('SELECT COUNT(*) as c FROM journal_entries WHERE user_id = ?')
    .get(req.user.id).c;
  const moodCount = db
    .prepare('SELECT COUNT(*) as c FROM mood_entries WHERE user_id = ?')
    .get(req.user.id).c;
  const postsCount = db
    .prepare('SELECT COUNT(*) as c FROM forum_posts WHERE author_id = ?')
    .get(req.user.id).c;

  res.json({
    user: req.user,
    stats: {
      chats: chatsCount,
      journalEntries: journalCount,
      moods: moodCount,
      posts: postsCount,
    },
  });
});

// --- PROFILE ---
app.put('/api/profile', requireAuth, (req, res) => {
  const {
    name = '',
    pronouns = '',
    bio = '',
    college = '',
    year = '',
    timezone = 'Asia/Kolkata',
    focusAreas = [],
    goals = [],
    preferences = {},
  } = req.body || {};

  db.prepare(
    `UPDATE users SET
      name = ?, pronouns = ?, bio = ?, college = ?, year = ?, timezone = ?,
      focus_areas_json = ?, goals_json = ?,
      pref_anonymous = ?, pref_email_notifications = ?, pref_weekly_checkin = ?
     WHERE id = ?`
  ).run(
    encryptField(String(name).slice(0, 100)),
    String(pronouns).slice(0, 40),
    String(bio).slice(0, 500),
    String(college).slice(0, 150),
    String(year).slice(0, 40),
    String(timezone).slice(0, 60),
    JSON.stringify(Array.isArray(focusAreas) ? focusAreas.slice(0, 12) : []),
    JSON.stringify(Array.isArray(goals) ? goals.slice(0, 12) : []),
    preferences.anonymousByDefault !== false ? 1 : 0,
    preferences.emailNotifications ? 1 : 0,
    preferences.weeklyCheckIn !== false ? 1 : 0,
    req.user.id
  );

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json({ user: sanitizeUser(updated) });
});

// --- SAGE CONVERSATIONS (Signed-in DB storage) ---
app.get('/api/conversations', requireAuth, (req, res) => {
  const rows = db
    .prepare(
      `SELECT c.id, c.title, c.mood, c.created_at as createdAt, c.updated_at as updatedAt,
              (SELECT COUNT(*) FROM messages m WHERE m.conversation_id = c.id) as messageCount
       FROM conversations c
       WHERE c.user_id = ?
       ORDER BY c.updated_at DESC`
    )
    .all(req.user.id);
  res.json({ conversations: rows });
});

app.post('/api/conversations', requireAuth, (req, res) => {
  const { title = 'New conversation', mood = '' } = req.body || {};
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  db.prepare(
    'INSERT INTO conversations (id, user_id, title, mood, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, req.user.id, String(title).slice(0, 100), String(mood).slice(0, 40), now, now);
  res.status(201).json({
    conversation: { id, title, mood, createdAt: now, updatedAt: now, messageCount: 0 },
  });
});

app.post('/api/conversations/import', requireAuth, (req, res) => {
  const { conversations = [] } = req.body || {};
  if (!Array.isArray(conversations) || conversations.length === 0) {
    return res.json({ imported: 0 });
  }
  const insertConv = db.prepare(
    'INSERT INTO conversations (id, user_id, title, mood, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const insertMsg = db.prepare(
    'INSERT INTO messages (id, conversation_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)'
  );

  let imported = 0;
  for (const c of conversations.slice(0, 20)) {
    const msgs = Array.isArray(c.messages)
      ? c.messages.filter((m) => m && m.id !== 'welcome' && (m.role === 'user' || m.role === 'assistant') && m.content)
      : [];
    if (msgs.length === 0) continue;

    const convId = crypto.randomUUID();
    const createdAt = c.createdAt || new Date().toISOString();
    const updatedAt = c.updatedAt || createdAt;
    insertConv.run(convId, req.user.id, String(c.title || 'Imported chat').slice(0, 100), String(c.mood || '').slice(0, 40), createdAt, updatedAt);
    for (const m of msgs.slice(0, 100)) {
      insertMsg.run(crypto.randomUUID(), convId, m.role, encryptField(String(m.content).slice(0, 8000)), m.createdAt || createdAt);
    }
    imported += 1;
  }
  res.json({ imported });
});

app.patch('/api/conversations/:id', requireAuth, (req, res) => {
  const { title } = req.body || {};
  if (!title || !String(title).trim()) {
    return res.status(400).json({ error: 'Title cannot be empty.' });
  }
  const conv = db
    .prepare('SELECT id FROM conversations WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.user.id);
  if (!conv) return res.status(404).json({ error: 'Conversation not found.' });

  const now = new Date().toISOString();
  db.prepare('UPDATE conversations SET title = ?, updated_at = ? WHERE id = ?').run(
    String(title).trim().slice(0, 100),
    now,
    conv.id
  );
  res.json({ ok: true, title: String(title).trim().slice(0, 100) });
});

app.delete('/api/conversations/:id', requireAuth, (req, res) => {
  const result = db
    .prepare('DELETE FROM conversations WHERE id = ? AND user_id = ?')
    .run(req.params.id, req.user.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Conversation not found.' });
  res.json({ ok: true });
});

app.get('/api/conversations/:id/messages', requireAuth, (req, res) => {
  const conv = db
    .prepare('SELECT id, title, mood, created_at as createdAt, updated_at as updatedAt FROM conversations WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.user.id);
  if (!conv) return res.status(404).json({ error: 'Conversation not found.' });

  const messages = db
    .prepare('SELECT id, role, content, created_at as createdAt FROM messages WHERE conversation_id = ? ORDER BY created_at ASC')
    .all(conv.id)
    .map((m) => ({ ...m, content: decryptField(m.content) }));
  res.json({ conversation: conv, messages });
});

// --- SAGE STREAMING CHAT ---
app.post('/api/chat/stream', rateLimit(30, 60_000), async (req, res) => {
  const { message, history = [], conversationId = null, mood = '' } = req.body || {};
  if (!isStringInRange(message, 1, 4000)) {
    return res.status(400).json({ error: 'Message must be between 1 and 4000 characters.' });
  }
  if (!Array.isArray(history) || history.length > 60) {
    return res.status(400).json({ error: 'Invalid conversation history.' });
  }
  const safeMood = optionalString(mood, 40);
  if (safeMood === null || (conversationId !== null && typeof conversationId !== 'string')) {
    return res.status(400).json({ error: 'Invalid chat parameters.' });
  }

  const userText = message.trim();
  let activeConvId = conversationId;
  let autoTitle = null;

  if (req.user) {
    const now = new Date().toISOString();
    if (!activeConvId) {
      activeConvId = crypto.randomUUID();
      autoTitle = generateAutoTitle(userText);
      db.prepare(
        'INSERT INTO conversations (id, user_id, title, mood, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(activeConvId, req.user.id, autoTitle, String(mood || ''), now, now);
    } else {
      const conv = db
        .prepare('SELECT id, title FROM conversations WHERE id = ? AND user_id = ?')
        .get(activeConvId, req.user.id);
      if (!conv) {
        return res.status(404).json({ error: 'Conversation not found.' });
      }
      if (conv.title === 'New conversation' || conv.title === 'Quiet check-in') {
        autoTitle = generateAutoTitle(userText);
        db.prepare('UPDATE conversations SET title = ?, updated_at = ? WHERE id = ?').run(
          autoTitle,
          now,
          activeConvId
        );
      } else {
        db.prepare('UPDATE conversations SET updated_at = ? WHERE id = ?').run(now, activeConvId);
      }
    }

    db.prepare(
      'INSERT INTO messages (id, conversation_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)'
    ).run(crypto.randomUUID(), activeConvId, 'user', encryptField(userText), now);
  } else {
    autoTitle = generateAutoTitle(userText);
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  let aborted = false;
  res.on('close', () => {
    if (!res.writableEnded) {
      aborted = true;
    }
  });

  const fullReply = await generateSageReply({
    userMessage: userText,
    history,
    profile: req.user,
    mood,
  });

  if (activeConvId || autoTitle) {
    res.write(
      `data: ${JSON.stringify({ type: 'meta', conversationId: activeConvId, title: autoTitle })}\n\n`
    );
  }

  // Stream word by word cleanly preserving spaces/newlines
  const tokens = fullReply.match(/\S+\s*/g) || [fullReply];
  let streamedSoFar = '';

  for (const token of tokens) {
    if (aborted) break;
    streamedSoFar += token;
    res.write(`data: ${JSON.stringify({ type: 'token', token })}\n\n`);
    await new Promise((r) => setTimeout(r, 24));
  }

  if (req.user && activeConvId && streamedSoFar.trim()) {
    const now = new Date().toISOString();
    db.prepare(
      'INSERT INTO messages (id, conversation_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)'
    ).run(crypto.randomUUID(), activeConvId, 'assistant', encryptField(streamedSoFar.trim()), now);
    db.prepare('UPDATE conversations SET updated_at = ? WHERE id = ?').run(now, activeConvId);
  }

  if (!aborted) {
    res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
    res.end();
  }
});

// --- THERAPY INTAKE ---
app.post('/api/therapy-intake', rateLimit(10, 60_000), (req, res) => {
  const { name, email, concerns, preferredSpecialisation, availability, urgency } = req.body || {};
  if (!isStringInRange(name, 1, 100) || !isValidEmail(email)) {
    return res.status(400).json({ error: 'Please provide a valid name and email address.' });
  }
  if (!isStringInRange(concerns, 10, 2000)) {
    return res.status(400).json({ error: 'Please share between 10 and 2000 characters about what you are going through.' });
  }
  if (!isStringInRange(preferredSpecialisation, 1, 100) || !isStringInRange(availability, 1, 100) || !isStringInRange(urgency, 1, 50)) {
    return res.status(400).json({ error: 'Please select specialisation, availability, and urgency.' });
  }

  const id = crypto.randomUUID();
  db.prepare(
    `INSERT INTO therapy_intakes (id, user_id, name, email, concerns, preferred_specialisation, availability, urgency, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    req.user?.id || null,
    encryptField(name.trim().slice(0, 100)),
    encryptField(email.trim().toLowerCase()),
    encryptField(concerns.trim().slice(0, 2000)),
    String(preferredSpecialisation).slice(0, 100),
    String(availability).slice(0, 100),
    String(urgency).slice(0, 50),
    new Date().toISOString()
  );

  res.status(201).json({ ok: true, id });
});

// --- ANONYMOUS COMMUNITY FORUM ---
app.get('/api/forum', (req, res) => {
  const guestToken = req.cookies?.sm_guest || '';
  const userId = req.user?.id || '';

  const posts = db
    .prepare('SELECT id, author_id, guest_token, title, category, body, is_example as isExample, created_at as createdAt FROM forum_posts ORDER BY created_at DESC')
    .all();

  const replies = db
    .prepare('SELECT id, post_id as postId, author_id, guest_token, body, created_at as createdAt FROM forum_replies ORDER BY created_at ASC')
    .all();

  const repliesByPost = new Map();
  for (const r of replies) {
    const isMine = Boolean((userId && r.author_id === userId) || (guestToken && r.guest_token === guestToken));
    const safeReply = {
      id: r.id,
      postId: r.postId,
      body: r.body,
      createdAt: r.createdAt,
      isMine,
    };
    if (!repliesByPost.has(r.postId)) repliesByPost.set(r.postId, []);
    repliesByPost.get(r.postId).push(safeReply);
  }

  const safePosts = posts.map((p) => ({
    id: p.id,
    title: p.title,
    category: p.category,
    body: p.body,
    isExample: Boolean(p.isExample),
    createdAt: p.createdAt,
    isMine: Boolean((userId && p.author_id === userId) || (guestToken && p.guest_token === guestToken)),
    replies: repliesByPost.get(p.id) || [],
  }));

  res.json({ posts: safePosts });
});

app.post('/api/forum', rateLimit(15, 60_000), (req, res) => {
  const { title, category = 'General', body } = req.body || {};
  if (!isStringInRange(title, 4, 160)) {
    return res.status(400).json({ error: 'Please write a topic title between 4 and 160 characters.' });
  }
  if (!isStringInRange(body, 8, 3000)) {
    return res.status(400).json({ error: 'Please share between 8 and 3000 characters in your post.' });
  }
  const safeCategoryRaw = optionalString(category, 40);
  if (safeCategoryRaw === null) {
    return res.status(400).json({ error: 'Category must be a text string.' });
  }
  const safeCategory = safeCategoryRaw || 'General';
  const guestToken = getOrCreateGuestToken(req, res);
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const crisisDetected = detectCrisis(`${title} ${body}`);

  db.prepare(
    'INSERT INTO forum_posts (id, author_id, guest_token, title, category, body, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(
    id,
    req.user?.id || null,
    guestToken,
    title.trim().slice(0, 160),
    safeCategory,
    body.trim().slice(0, 3000),
    now
  );

  res.status(201).json({
    crisisDetected,
    post: {
      id,
      title: title.trim().slice(0, 160),
      category: safeCategory,
      body: body.trim().slice(0, 3000),
      isExample: false,
      createdAt: now,
      isMine: true,
      replies: [],
    },
  });
});

app.post('/api/forum/:id/report', rateLimit(10, 60_000, 'forum-report'), (req, res) => {
  const { reason = 'Needs moderator check' } = req.body || {};
  const post = db.prepare('SELECT id FROM forum_posts WHERE id = ?').get(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found.' });

  db.prepare('INSERT INTO forum_reports (id, post_id, reason, created_at) VALUES (?, ?, ?, ?)').run(
    crypto.randomUUID(),
    post.id,
    String(reason).slice(0, 300),
    new Date().toISOString()
  );
  res.status(201).json({ ok: true });
});

app.delete('/api/forum/:id', (req, res) => {
  const guestToken = req.cookies?.sm_guest || '';
  const userId = req.user?.id || '';
  const post = db.prepare('SELECT author_id, guest_token FROM forum_posts WHERE id = ?').get(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found.' });

  const isOwner = Boolean((userId && post.author_id === userId) || (guestToken && post.guest_token === guestToken));
  if (!isOwner) return res.status(403).json({ error: 'You can only delete your own posts.' });

  db.prepare('DELETE FROM forum_posts WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

app.post('/api/forum/:id/replies', rateLimit(20, 60_000, 'forum-replies'), (req, res) => {
  const { body } = req.body || {};
  if (!isStringInRange(body, 2, 2000)) {
    return res.status(400).json({ error: 'Please write a reply between 2 and 2000 characters.' });
  }
  const post = db.prepare('SELECT id FROM forum_posts WHERE id = ?').get(req.params.id);
  if (!post) return res.status(404).json({ error: 'Topic not found.' });

  const guestToken = getOrCreateGuestToken(req, res);
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  db.prepare(
    'INSERT INTO forum_replies (id, post_id, author_id, guest_token, body, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, post.id, req.user?.id || null, guestToken, body.trim().slice(0, 2000), now);

  res.status(201).json({
    reply: {
      id,
      postId: post.id,
      body: body.trim().slice(0, 2000),
      createdAt: now,
      isMine: true,
    },
  });
});

app.delete('/api/forum/replies/:replyId', (req, res) => {
  const guestToken = req.cookies?.sm_guest || '';
  const userId = req.user?.id || '';
  const reply = db
    .prepare('SELECT author_id, guest_token FROM forum_replies WHERE id = ?')
    .get(req.params.replyId);
  if (!reply) return res.status(404).json({ error: 'Reply not found.' });

  const isOwner = Boolean((userId && reply.author_id === userId) || (guestToken && reply.guest_token === guestToken));
  if (!isOwner) return res.status(403).json({ error: 'You can only delete your own replies.' });

  db.prepare('DELETE FROM forum_replies WHERE id = ?').run(req.params.replyId);
  res.json({ ok: true });
});

// --- VOLUNTEER ---
app.post('/api/volunteer', rateLimit(10, 60_000), (req, res) => {
  const { roleType, name, email, college, experience = '', availability = '', motivation } = req.body || {};
  if (!isStringInRange(roleType, 1, 80) || !isStringInRange(name, 1, 100) || !isValidEmail(email)) {
    return res.status(400).json({ error: 'Please provide your role, name, and a valid email.' });
  }
  if (!isStringInRange(college, 1, 150) || !isStringInRange(motivation, 1, 2000)) {
    return res.status(400).json({ error: 'Please include your college and why you want to volunteer.' });
  }
  const safeExperience = optionalString(experience, 1000);
  const safeAvailability = optionalString(availability, 200);
  if (safeExperience === null || safeAvailability === null) {
    return res.status(400).json({ error: 'Experience and availability must be text strings.' });
  }

  const id = crypto.randomUUID();
  db.prepare(
    `INSERT INTO volunteer_applications (id, role_type, name, email, college, experience, availability, motivation, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    String(roleType).slice(0, 80),
    encryptField(name.trim().slice(0, 100)),
    encryptField(email.trim().toLowerCase()),
    college.trim().slice(0, 150),
    safeExperience,
    safeAvailability,
    motivation.trim().slice(0, 2000),
    new Date().toISOString()
  );
  res.status(201).json({ ok: true, id });
});

// --- JOURNAL (Private per user) ---
app.get('/api/journal', requireAuth, (req, res) => {
  const entries = db
    .prepare(
      'SELECT id, title, prompt_used as promptUsed, content, created_at as createdAt, updated_at as updatedAt FROM journal_entries WHERE user_id = ? ORDER BY created_at DESC'
    )
    .all(req.user.id)
    .map((e) => ({ ...e, content: decryptField(e.content) }));
  res.json({ entries });
});

app.post('/api/journal', requireAuth, (req, res) => {
  const { title = '', promptUsed = '', content } = req.body || {};
  if (!isStringInRange(content, 1, 10000)) {
    return res.status(400).json({ error: 'Journal entry must be between 1 and 10000 characters.' });
  }
  const rawTitle = optionalString(title, 140);
  const safePrompt = optionalString(promptUsed, 200);
  if (rawTitle === null || safePrompt === null) {
    return res.status(400).json({ error: 'Title and prompt must be text strings.' });
  }
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const safeTitle = rawTitle || 'Untitled reflection';
  db.prepare(
    'INSERT INTO journal_entries (id, user_id, title, prompt_used, content, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(id, req.user.id, safeTitle, safePrompt, encryptField(content.trim()), now, now);

  res.status(201).json({
    entry: { id, title: safeTitle, promptUsed: safePrompt, content: content.trim(), createdAt: now, updatedAt: now },
  });
});

app.delete('/api/journal/:id', requireAuth, (req, res) => {
  const result = db
    .prepare('DELETE FROM journal_entries WHERE id = ? AND user_id = ?')
    .run(req.params.id, req.user.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Journal entry not found.' });
  res.json({ ok: true });
});

// --- MOOD TRACKER (Private per user) ---
app.get('/api/mood', requireAuth, (req, res) => {
  const entries = db
    .prepare(
      'SELECT id, mood_score as moodScore, mood_label as moodLabel, note, created_at as createdAt FROM mood_entries WHERE user_id = ? ORDER BY created_at DESC'
    )
    .all(req.user.id)
    .map((m) => ({ ...m, note: decryptField(m.note) }));
  res.json({ entries });
});

app.post('/api/mood', requireAuth, (req, res) => {
  const { moodScore, moodLabel, note = '' } = req.body || {};
  const score = Number(moodScore);
  const safeNote = optionalString(note, 500);
  if (!Number.isInteger(score) || score < 1 || score > 5 || !isStringInRange(moodLabel, 1, 40) || safeNote === null) {
    return res.status(400).json({ error: 'Please select a valid mood (1–5) and note up to 500 characters.' });
  }
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  db.prepare(
    'INSERT INTO mood_entries (id, user_id, mood_score, mood_label, note, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, req.user.id, score, moodLabel.trim(), encryptField(safeNote), now);

  res.status(201).json({
    entry: { id, moodScore: score, moodLabel: moodLabel.trim(), note: safeNote, createdAt: now },
  });
});

app.delete('/api/mood/:id', requireAuth, (req, res) => {
  const result = db
    .prepare('DELETE FROM mood_entries WHERE id = ? AND user_id = ?')
    .run(req.params.id, req.user.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Mood entry not found.' });
  res.json({ ok: true });
});

// --- SAVED RESOURCES (Private per user) ---
app.get('/api/saved-resources', requireAuth, (req, res) => {
  const rows = db
    .prepare('SELECT resource_id as resourceId FROM saved_resources WHERE user_id = ?')
    .all(req.user.id);
  res.json({ savedIds: rows.map((r) => r.resourceId) });
});

app.post('/api/saved-resources/toggle', requireAuth, (req, res) => {
  const { resourceId } = req.body || {};
  if (!resourceId) return res.status(400).json({ error: 'Resource ID required.' });
  const existing = db
    .prepare('SELECT id FROM saved_resources WHERE user_id = ? AND resource_id = ?')
    .get(req.user.id, String(resourceId));

  if (existing) {
    db.prepare('DELETE FROM saved_resources WHERE id = ?').run(existing.id);
    return res.json({ saved: false });
  }
  db.prepare('INSERT INTO saved_resources (id, user_id, resource_id, created_at) VALUES (?, ?, ?, ?)').run(
    crypto.randomUUID(),
    req.user.id,
    String(resourceId),
    new Date().toISOString()
  );
  res.json({ saved: true });
});

// --- FEEDBACK & SUPPORT FORM ---
const ALLOWED_FEEDBACK_CATEGORIES = new Set(['feedback', 'problem', 'support']);
const ALLOWED_FEEDBACK_STATUSES = new Set(['new', 'read', 'resolved']);

app.post('/api/feedback', rateLimit(8, 60_000, 'feedback-submit'), (req, res) => {
  const { name = '', email = '', college = '', category, message, website = '' } = req.body || {};

  // Honeypot spam protection: real users never fill this hidden field
  if (typeof website === 'string' && website.trim().length > 0) {
    return res.status(201).json({ ok: true, id: null, crisisDetected: false });
  }

  const safeName = optionalString(name, 100);
  const safeEmail = optionalString(email, 254);
  const safeCollege = optionalString(college, 150);

  if (safeName === null || safeEmail === null || safeCollege === null) {
    return res.status(400).json({ error: 'Name, email, and college must be text strings.' });
  }
  if (safeEmail && !isValidEmail(safeEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address or leave it blank.' });
  }
  if (typeof category !== 'string' || !ALLOWED_FEEDBACK_CATEGORIES.has(category)) {
    return res.status(400).json({ error: 'Please choose feedback, problem, or support.' });
  }
  if (!isStringInRange(message, 10, 4000)) {
    return res.status(400).json({ error: 'Please write a message between 10 and 4000 characters.' });
  }

  const cleanMessage = message.trim();
  const crisisDetected = detectCrisis(cleanMessage);
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO feedback_submissions (id, name, email, college, category, message, crisis_flag, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'new', ?)`
  ).run(
    id,
    encryptField(safeName),
    encryptField(safeEmail.toLowerCase()),
    encryptField(safeCollege),
    category,
    encryptField(cleanMessage),
    crisisDetected ? 1 : 0,
    now
  );

  res.status(201).json({
    ok: true,
    id,
    crisisDetected,
    helplines: crisisDetected
      ? [
          { name: 'Tele-MANAS (Govt. of India)', number: '14416 or 1800-891-4416', hours: '24/7 • Toll-free' },
          { name: 'Emergency', number: '112', hours: '24/7' },
          { name: 'Vandrevala Foundation', number: '9999 666 555', hours: '24/7' },
          { name: 'AASRA', number: '+91 98204 66726', hours: '24/7' },
          { name: 'iCALL', number: '9152987821', hours: 'Mon–Sat, 8 AM – 10 PM' },
        ]
      : undefined,
  });
});

// --- ADMIN DASHBOARD (Protected) ---
app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const therapyIntakes = db
    .prepare(
      'SELECT id, name, email, concerns, preferred_specialisation as preferredSpecialisation, availability, urgency, created_at as createdAt FROM therapy_intakes ORDER BY created_at DESC LIMIT 200'
    )
    .all()
    .map((t) => ({
      ...t,
      name: decryptField(t.name),
      email: decryptField(t.email),
      concerns: decryptField(t.concerns),
    }));

  const volunteerApplications = db
    .prepare(
      'SELECT id, role_type as roleType, name, email, college, experience, availability, motivation, created_at as createdAt FROM volunteer_applications ORDER BY created_at DESC LIMIT 200'
    )
    .all()
    .map((v) => ({
      ...v,
      name: decryptField(v.name),
      email: decryptField(v.email),
    }));

  const forumReports = db
    .prepare(
      `SELECT r.id, r.post_id as postId, r.reason, r.created_at as createdAt,
              p.title as postTitle, p.category as postCategory
       FROM forum_reports r
       LEFT JOIN forum_posts p ON p.id = r.post_id
       ORDER BY r.created_at DESC LIMIT 200`
    )
    .all();

  const feedbackSubmissions = db
    .prepare(
      'SELECT id, name, email, college, category, message, crisis_flag as crisisFlag, status, created_at as createdAt FROM feedback_submissions ORDER BY created_at DESC LIMIT 200'
    )
    .all()
    .map((f) => ({
      ...f,
      name: decryptField(f.name),
      email: decryptField(f.email),
      college: decryptField(f.college),
      message: decryptField(f.message),
      crisisFlag: Boolean(f.crisisFlag),
    }));

  const totals = {
    users: db.prepare('SELECT COUNT(*) as c FROM users').get().c,
    therapyIntakes: db.prepare('SELECT COUNT(*) as c FROM therapy_intakes').get().c,
    volunteerApplications: db.prepare('SELECT COUNT(*) as c FROM volunteer_applications').get().c,
    forumReports: db.prepare('SELECT COUNT(*) as c FROM forum_reports').get().c,
    feedbackSubmissions: db.prepare('SELECT COUNT(*) as c FROM feedback_submissions').get().c,
  };

  res.json({ totals, therapyIntakes, volunteerApplications, forumReports, feedbackSubmissions });
});

app.patch('/api/admin/feedback/:id', requireAdmin, (req, res) => {
  const { status } = req.body || {};
  if (typeof status !== 'string' || !ALLOWED_FEEDBACK_STATUSES.has(status)) {
    return res.status(400).json({ error: 'Status must be new, read, or resolved.' });
  }
  const result = db
    .prepare('UPDATE feedback_submissions SET status = ? WHERE id = ?')
    .run(status, req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Feedback submission not found.' });
  res.json({ ok: true, status });
});

app.delete('/api/admin/feedback/:id', requireAdmin, (req, res) => {
  const result = db.prepare('DELETE FROM feedback_submissions WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Feedback submission not found.' });
  res.json({ ok: true });
});

app.delete('/api/admin/reports/:id', requireAdmin, (req, res) => {
  const result = db.prepare('DELETE FROM forum_reports WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Report not found.' });
  res.json({ ok: true });
});

app.delete('/api/admin/forum/:id', requireAdmin, (req, res) => {
  const result = db.prepare('DELETE FROM forum_posts WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Forum post not found.' });
  res.json({ ok: true });
});

// --- HEALTHCHECK & DPDP ACCOUNT CONTROLS ---
app.get('/api/health', (_req, res) => {
  try {
    db.prepare('SELECT 1').get();
    res.json({
      ok: true,
      status: 'healthy',
      encryptionAtRest: isEncryptionEnabled(),
      storage: {
        driver: 'sqlite',
        customPathConfigured: Boolean(process.env.DATABASE_PATH),
        path: process.env.DATABASE_PATH ? DB_PATH : 'local-default',
      },
      timestamp: new Date().toISOString(),
    });
  } catch {
    res.status(503).json({ ok: false, status: 'unhealthy' });
  }
});

app.get('/api/account/export', requireAuth, rateLimit(10, 60_000), (req, res) => {
  const conversations = db
    .prepare('SELECT id, title, mood, created_at as createdAt, updated_at as updatedAt FROM conversations WHERE user_id = ?')
    .all(req.user.id)
    .map((c) => ({
      ...c,
      messages: db
        .prepare('SELECT role, content, created_at as createdAt FROM messages WHERE conversation_id = ? ORDER BY created_at ASC')
        .all(c.id)
        .map((m) => ({ ...m, content: decryptField(m.content) })),
    }));

  const journalEntries = db
    .prepare('SELECT id, title, prompt_used as promptUsed, content, created_at as createdAt FROM journal_entries WHERE user_id = ?')
    .all(req.user.id)
    .map((e) => ({ ...e, content: decryptField(e.content) }));
  const moodEntries = db
    .prepare('SELECT id, mood_score as moodScore, mood_label as moodLabel, note, created_at as createdAt FROM mood_entries WHERE user_id = ?')
    .all(req.user.id)
    .map((m) => ({ ...m, note: decryptField(m.note) }));
  const savedResources = db
    .prepare('SELECT resource_id as resourceId, created_at as createdAt FROM saved_resources WHERE user_id = ?')
    .all(req.user.id);
  const therapyRequests = db
    .prepare(
      'SELECT id, name, email, concerns, preferred_specialisation as preferredSpecialisation, availability, urgency, created_at as createdAt FROM therapy_intakes WHERE user_id = ? ORDER BY created_at DESC'
    )
    .all(req.user.id)
    .map((t) => ({ ...t, name: decryptField(t.name), email: decryptField(t.email), concerns: decryptField(t.concerns) }));
  const forumPosts = db
    .prepare('SELECT id, title, category, body, created_at as createdAt FROM forum_posts WHERE author_id = ? ORDER BY created_at DESC')
    .all(req.user.id);
  const forumReplies = db
    .prepare('SELECT id, post_id as postId, body, created_at as createdAt FROM forum_replies WHERE author_id = ? ORDER BY created_at DESC')
    .all(req.user.id);

  res.setHeader('Content-Disposition', 'attachment; filename="safemind-my-data.json"');
  res.json({
    exportedAt: new Date().toISOString(),
    profile: req.user,
    conversations,
    journalEntries,
    moodEntries,
    savedResources,
    therapyRequests,
    forumPosts,
    forumReplies,
  });
});

app.delete('/api/account', requireAuth, rateLimit(5, 60_000), (req, res) => {
  const { password } = req.body || {};
  const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!userRow) return res.status(404).json({ error: 'Account not found.' });

  if (userRow.auth_provider === 'email') {
    if (!password || !verifyPassword(password, userRow.password_hash)) {
      return res.status(401).json({ error: 'Please enter your current password to confirm account deletion.' });
    }
  }

  db.exec('BEGIN');
  try {
    db.prepare('DELETE FROM therapy_intakes WHERE user_id = ?').run(req.user.id);
    db.prepare('DELETE FROM forum_replies WHERE author_id = ?').run(req.user.id);
    db.prepare('DELETE FROM forum_posts WHERE author_id = ?').run(req.user.id);
    db.prepare('DELETE FROM users WHERE id = ?').run(req.user.id);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  res.clearCookie('sm_session', { path: '/' });
  res.json({ ok: true });
});

// Serve production build if present
const distDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile('index.html', { root: distDir });
  });
}

app.listen(PORT, () => {
  console.log(`SafeMind Campus server running on http://localhost:${PORT}`);
});
