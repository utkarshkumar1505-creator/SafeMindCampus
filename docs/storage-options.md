# Persistent Storage Options & Costs

SafeMind Campus currently uses Node.js built-in `node:sqlite` (`WAL` mode). By default, the database file lives at `./safemind.db`.

> **Important:** On **Render's free web service**, the filesystem is ephemeral — data stored in `./safemind.db` is wiped on redeploys or container restarts.

## Supported Today (Zero Code Changes)

Set `DATABASE_PATH` to a persistent mount point (for example `/var/data/safemind.db` when using a Docker volume or Render Persistent Disk):

```env
DATABASE_PATH=/var/data/safemind.db
```

`GET /api/health` reports `storage.customPathConfigured: true` when `DATABASE_PATH` is set.

## Options Comparison

| Option | Free Tier | Monthly Cost | Notes |
| --- | --- | --- | --- |
| **Turso (libSQL / SQLite)** | 9 GB storage, 500M row reads/mo | \$0/mo | Closest match to existing SQLite schema; requires migrating DB calls to `@libsql/client`. |
| **Neon (Postgres)** | 0.5 GB storage, autosuspend | \$0/mo | Standard Postgres; requires converting SQLite queries to Postgres. |
| **Supabase (Postgres)** | 500 MB storage (pauses after 7 days idle) | \$0/mo | Includes Auth & Storage; pauses on inactivity on the free tier. |
| **Render Persistent Disk** | None | ~\$0.25/GB/mo (paid) | Keeps `node:sqlite` unchanged by setting `DATABASE_PATH=/var/data/safemind.db`. |
| **Local / Self-hosted Docker volume** | Host disk | \$0 (existing host) | Mount a persistent volume and point `DATABASE_PATH` at it. |
