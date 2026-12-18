import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from '../server/db.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');
const dbPath = path.join(rootDir, 'safemind.db');
const backupDir = path.join(rootDir, 'backups');

if (!fs.existsSync(dbPath)) {
  console.error('No safemind.db file found to back up.');
  process.exit(1);
}

fs.mkdirSync(backupDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const targetPath = path.join(backupDir, `safemind-${stamp}.db`);

// Flush WAL pages cleanly before copying
db.exec('PRAGMA wal_checkpoint(FULL);');
fs.copyFileSync(dbPath, targetPath);
console.log(`Backup created: ${targetPath}`);
