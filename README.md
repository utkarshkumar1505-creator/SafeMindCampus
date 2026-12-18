# SafeMind Campus

[![Live Demo](https://img.shields.io/badge/Live%20Demo-safemindcampus.onrender.com-3b7a68.svg)](https://safemindcampus.onrender.com)
[![CI](https://github.com/utkarshkumar1505-creator/SafeMindCampus/actions/workflows/ci.yml/badge.svg)](https://github.com/utkarshkumar1505-creator/SafeMindCampus/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-3b7a68.svg)](./LICENSE)
[![Node](https://img.shields.io/badge/Node.js-24%2B-339933.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-61dafb.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6.svg)](https://www.typescriptlang.org/)

> **Live Demo:** [https://safemindcampus.onrender.com](https://safemindcampus.onrender.com)
>
> **You don’t have to carry it alone.**
> A free, private, 24/7 mental health support platform designed for college students in India.

---

## Architecture

```mermaid
flowchart LR
  U["Student Browser<br/>(React + Vite + 3D Canvas)"] -->|HTTPS / HttpOnly Cookies| API["Express API Server<br/>(CSP, Rate Limit, Auth)"]
  API --> SAGE["Sage Peer Listener<br/>(Gemini 2.5 Flash / Local Engine)"]
  API --> CRYPTO["AES-256-GCM<br/>(DATA_ENCRYPTION_KEY)"]
  CRYPTO --> DB[("SQLite WAL<br/>(node:sqlite)")]
```

---

## Features

- **24/7 Chat with Sage (AI Peer Listener):** Word-by-word SSE streaming, markdown formatting, auto-titled conversations, rename/delete, starter prompts, mood chips, Hinglish & Indian-campus awareness, strict 4-step peer-listening flow, and a built-in crisis safety net.
- **Urgent Help & Grounding:** Permanent urgent-help button, collapsible Indian helpline strip, Box Breathing (4-4-4-4) guide, and safe-space tips.
- **Therapy Matching:** Confidential intake form validated and saved to SQLite, plus FAQs.
- **Full Indian Resources:** 8 self-paced guides with search, category filters, and bookmarking, daily wellness tips, searchable Indian campus wellness cells (IITs, NITs, DU, BITS, UGC Manodarpan), apps, books, podcasts, and financial-aid pointers.
- **Anonymous Community Forum:** 100% identity-free discussions with starter posts on exams, homesickness, and burnout, crisis detection on new posts, and anonymous safety reporting.
- **Volunteer Applications:** Peer Listener, Crisis Support, and Wellness Workshop roles with detail popups and application forms.
- **Private Student Workspace (`/profile`, `/journal`, `/mood`, `/exercises`, `/resources`, `/chats`, `/privacy`):**
  - Profile completeness meter, activity dashboard, and DPDP-aligned **Export my data (JSON)** & **Delete my account** controls.
  - Private searchable journal with writing prompts.
  - Daily mood tracker with an animated SVG trend chart.
  - Guided grounding, breathing, and sleep-prep exercises with a **live 3D breath pacer**.
- **Design & Accessibility:** Warm sage-and-sand theme with light/dark mode, frosted glass, zero-dependency 3D liquid-lotus geodesic orb, 3D perspective card tilt, aurora ambient flow, spring modals, page transitions, and full `prefers-reduced-motion` support. Zero gamification.

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, React Router, Lucide Icons, custom CSS design system & Canvas 3D engine
- **Backend:** Node.js (v24+), Express, built-in `node:sqlite` (WAL mode)
- **Security:** `scrypt` password hashing with `timingSafeEqual`, `HttpOnly` `SameSite=Lax` sessions (`Secure` in production), per-user SQL scoping, anonymous forum ownership tokens, CSP & security headers, rate limiting, and optional **AES-256-GCM encryption at rest** (`DATA_ENCRYPTION_KEY`)

---

## Getting Started

```bash
# Install dependencies
npm install

# Build production bundle
npm run build

# Start server on http://localhost:3001
npm start
```

### Development mode (hot reload)

```bash
npm run dev
```

### Environment Variables

Copy `.env.example` to `.env` and configure as needed:

```env
PORT=3001
NODE_ENV=production
DATA_ENCRYPTION_KEY=   # Optional: 32+ char secret for AES-256-GCM encryption at rest
GEMINI_API_KEY=        # Optional: Gemini 2.5 Flash API key for live Sage responses
GOOGLE_CLIENT_ID=      # Required in production if Google Sign-In is enabled
```

Run with `.env` loaded:

```bash
npm run start:env
```

---

## Testing & Backups

```bash
# Run Sage listener evaluation & production API security/isolation tests
npm test

# Create a timestamped SQLite WAL backup in ./backups/
npm run backup
```

---

## Indian Crisis Helplines

- **Tele-MANAS (Govt. of India):** `14416` or `1800-891-4416` (24/7, toll-free)
- **KIRAN:** `1800-599-0019` (24/7, toll-free)
- **Vandrevala Foundation:** `9999 666 555` (24/7)
- **AASRA:** `+91 98204 66726` (24/7)
- **iCALL:** `9152987821` (Mon–Sat, 8 AM – 10 PM)
- **Emergency:** `112`

> **Disclaimer:** SafeMind Campus is a peer-support and wellness platform. **Not a replacement for professional care.**
