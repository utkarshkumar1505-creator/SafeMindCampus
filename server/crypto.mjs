import crypto from 'node:crypto';

const ALGO = 'aes-256-gcm';
const PREFIX = 'enc:v1:';

function getKey() {
  const raw = process.env.DATA_ENCRYPTION_KEY;
  if (!raw || !raw.trim()) return null;
  // Derive a 32-byte key deterministically from any strong passphrase or hex string
  return crypto.createHash('sha256').update(raw.trim()).digest();
}

export function isEncryptionEnabled() {
  return Boolean(getKey());
}

export function hashEmail(email) {
  const normalized = String(email || '').trim().toLowerCase();
  if (!normalized) return '';
  const key = getKey();
  if (key) {
    return crypto.createHmac('sha256', key).update(normalized).digest('hex');
  }
  return crypto.createHash('sha256').update(normalized).digest('hex');
}

export function encryptField(plaintext) {
  if (plaintext === null || plaintext === undefined) return '';
  const text = String(plaintext);
  const key = getKey();
  if (!key || !text || text.startsWith(PREFIX)) return text;

  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, key, iv);
  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${PREFIX}${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
}

export function decryptField(stored) {
  if (stored === null || stored === undefined) return '';
  const text = String(stored);
  if (!text.startsWith(PREFIX)) return text;

  const key = getKey();
  if (!key) return text;

  try {
    const parts = text.slice(PREFIX.length).split(':');
    if (parts.length !== 3) return text;
    const [ivHex, tagHex, dataHex] = parts;
    const decipher = crypto.createDecipheriv(ALGO, key, Buffer.from(ivHex, 'hex'));
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataHex, 'hex')),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  } catch {
    return '[Unable to decrypt — check DATA_ENCRYPTION_KEY]';
  }
}
