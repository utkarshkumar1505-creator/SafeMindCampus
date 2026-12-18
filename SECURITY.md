# Security Policy

SafeMind Campus handles sensitive student mental health reflections and anonymous peer discussions. Security and privacy are treated as core product requirements.

## Built-In Protections

- **Authentication & Sessions:** Passwords salted with 16 random bytes and hashed using `crypto.scryptSync` (`crypto.timingSafeEqual` verification). Session tokens are 32-byte random strings stored server-side in SQLite and sent via `HttpOnly`, `SameSite=Lax` cookies (`Secure` when `NODE_ENV=production`).
- **Strict Data Isolation:** Private routes (`/api/profile`, `/api/conversations`, `/api/journal`, `/api/mood`, `/api/saved-resources`, `/api/account/export`) require authentication and scope all SQL queries by `user_id`.
- **Anonymous Community:** Forum API responses never expose `author_id`, `guest_token`, emails, or names—only a computed `isMine` boolean.
- **Encryption at Rest:** Setting `DATA_ENCRYPTION_KEY` enables AES-256-GCM encryption for journal entries, Sage chat messages, and therapy intake concerns in SQLite.
- **Web Hardening:** Parameterized SQL queries, XSS-safe React markdown rendering (no `dangerouslySetInnerHTML`), `Content-Security-Policy`, `Permissions-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and per-IP rate limiting with periodic cleanup.

## Reporting a Vulnerability

If you discover a security vulnerability, please **do not** open a public issue. Instead, report it privately via GitHub Security Advisories on this repository so it can be investigated and patched before public disclosure.
