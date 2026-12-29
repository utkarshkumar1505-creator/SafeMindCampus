import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DB_PATH = process.env.DATABASE_PATH
  ? path.resolve(process.env.DATABASE_PATH)
  : path.join(__dirname, '..', 'safemind.db');

export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT,
    auth_provider TEXT NOT NULL DEFAULT 'email',
    name TEXT NOT NULL DEFAULT '',
    pronouns TEXT NOT NULL DEFAULT '',
    bio TEXT NOT NULL DEFAULT '',
    college TEXT NOT NULL DEFAULT '',
    year TEXT NOT NULL DEFAULT '',
    timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    focus_areas_json TEXT NOT NULL DEFAULT '[]',
    goals_json TEXT NOT NULL DEFAULT '[]',
    pref_anonymous INTEGER NOT NULL DEFAULT 1,
    pref_email_notifications INTEGER NOT NULL DEFAULT 0,
    pref_weekly_checkin INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS conversations (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    mood TEXT DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    conversation_id TEXT NOT NULL,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS therapy_intakes (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    concerns TEXT NOT NULL,
    preferred_specialisation TEXT NOT NULL,
    availability TEXT NOT NULL,
    urgency TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS forum_posts (
    id TEXT PRIMARY KEY,
    author_id TEXT,
    guest_token TEXT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    body TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS forum_replies (
    id TEXT PRIMARY KEY,
    post_id TEXT NOT NULL,
    author_id TEXT,
    guest_token TEXT,
    body TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (post_id) REFERENCES forum_posts(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS volunteer_applications (
    id TEXT PRIMARY KEY,
    role_type TEXT NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    college TEXT NOT NULL,
    experience TEXT NOT NULL,
    availability TEXT NOT NULL,
    motivation TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS journal_entries (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    prompt_used TEXT NOT NULL DEFAULT '',
    content TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS mood_entries (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    mood_score INTEGER NOT NULL,
    mood_label TEXT NOT NULL,
    note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS saved_resources (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    resource_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    UNIQUE(user_id, resource_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS forum_reports (
    id TEXT PRIMARY KEY,
    post_id TEXT NOT NULL,
    reason TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (post_id) REFERENCES forum_posts(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS feedback_submissions (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    college TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL,
    message TEXT NOT NULL,
    crisis_flag INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'new',
    created_at TEXT NOT NULL
  );
`);

// Safe incremental schema migrations for existing databases
const userCols = new Set(db.prepare('PRAGMA table_info(users)').all().map((c) => c.name));
if (!userCols.has('email_verified')) {
  db.exec('ALTER TABLE users ADD COLUMN email_verified INTEGER NOT NULL DEFAULT 0');
}
if (!userCols.has('verification_token_hash')) {
  db.exec('ALTER TABLE users ADD COLUMN verification_token_hash TEXT');
}
if (!userCols.has('verification_expires_at')) {
  db.exec('ALTER TABLE users ADD COLUMN verification_expires_at TEXT');
}
if (!userCols.has('email_hash')) {
  db.exec('ALTER TABLE users ADD COLUMN email_hash TEXT');
}
if (!userCols.has('role')) {
  db.exec("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'student'");
}
if (!userCols.has('reset_token_hash')) {
  db.exec('ALTER TABLE users ADD COLUMN reset_token_hash TEXT');
}
if (!userCols.has('reset_expires_at')) {
  db.exec('ALTER TABLE users ADD COLUMN reset_expires_at TEXT');
}
db.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_hash ON users(email_hash)');

const forumCols = new Set(db.prepare('PRAGMA table_info(forum_posts)').all().map((c) => c.name));
if (!forumCols.has('is_example')) {
  db.exec('ALTER TABLE forum_posts ADD COLUMN is_example INTEGER NOT NULL DEFAULT 0');
}

// Mark known built-in starter posts as examples in existing databases
const EXAMPLE_TITLES = [
  'End-sem exams are 10 days away and my brain just freezes when I open the syllabus',
  'Moved 1,500 km away for college and the homesickness hits hardest on Sunday evenings',
  'Constant burnout from juggling classes, placement prep, and society work',
];
const markExampleStmt = db.prepare('UPDATE forum_posts SET is_example = 1 WHERE title = ? AND author_id IS NULL AND guest_token IS NULL');
for (const t of EXAMPLE_TITLES) {
  markExampleStmt.run(t);
}

// Seed starter anonymous forum posts if empty
const postCount = db.prepare('SELECT COUNT(*) as count FROM forum_posts').get().count;
if (postCount === 0) {
  const now = Date.now();
  const seedPosts = [
    {
      id: crypto.randomUUID(),
      title: 'End-sem exams are 10 days away and my brain just freezes when I open the syllabus',
      category: 'Exams',
      body: 'I keep making timetables and then staring at the first chapter for two hours without absorbing a single line. Everyone in the hostel seems to be pulling all-nighters effortlessly and I feel like I am falling behind before I even start. How do you break the freeze without panicking?',
      created_at: new Date(now - 1000 * 60 * 60 * 18).toISOString(),
      replies: [
        'You are definitely not the only one — half the people pulling all-nighters are just scrolling or panicking too. What helped me was shrinking the goal to literally 15 minutes on one past-year question, then taking a walk.',
        'Same boat right now. Switching from "finish 3 units today" to "write down 5 key terms from unit 1" took the pressure off enough for me to actually begin.'
      ]
    },
    {
      id: crypto.randomUUID(),
      title: 'Moved 1,500 km away for college and the homesickness hits hardest on Sunday evenings',
      category: 'Homesickness',
      body: 'During the week classes keep me busy, but on Sunday nights when the mess is quiet and my parents call, I end up crying after hanging up. I feel guilty because I worked so hard to get into this college, yet I miss home terribly.',
      created_at: new Date(now - 1000 * 60 * 60 * 40).toISOString(),
      replies: [
        'Missing home does not mean you made the wrong choice. Two things can be true at once: you are grateful to be here, and you miss the comfort of being known effortlessly at home.',
        'Sunday evenings are the hardest in hostel. I started keeping a small comfort ritual — making chai or Maggi and calling a friend from school while walking around campus.'
      ]
    },
    {
      id: crypto.randomUUID(),
      title: 'Constant burnout from juggling classes, placement prep, and society work',
      category: 'Burnout',
      body: 'I haven’t had a single guilt-free rest day in two months. Even when I lie down to sleep, my mind runs through LeetCode problems and pending assignments. I feel exhausted all the time, yet I feel lazy if I stop.',
      created_at: new Date(now - 1000 * 60 * 60 * 65).toISOString(),
      replies: [
        'Rest is not something you have to earn after finishing everything — because in college the list never actually ends. Taking one evening off might feel uncomfortable at first, but your brain needs recovery to retain anything.',
        'I had to step back from one club responsibility last semester. It felt scary, but my sleep and focus improved within a week.'
      ]
    }
  ];

  const insertPost = db.prepare(
    'INSERT INTO forum_posts (id, author_id, guest_token, title, category, body, is_example, created_at) VALUES (?, NULL, NULL, ?, ?, ?, 1, ?)'
  );
  const insertReply = db.prepare(
    'INSERT INTO forum_replies (id, post_id, author_id, guest_token, body, created_at) VALUES (?, ?, NULL, NULL, ?, ?)'
  );

  for (const p of seedPosts) {
    insertPost.run(p.id, p.title, p.category, p.body, p.created_at);
    p.replies.forEach((replyText, idx) => {
      insertReply.run(
        crypto.randomUUID(),
        p.id,
        replyText,
        new Date(new Date(p.created_at).getTime() + (idx + 1) * 1000 * 60 * 45).toISOString()
      );
    });
  }
}
