# Contributing to SafeMind Campus

Thank you for helping improve free, private mental health support for college students in India.

## Local Setup

```bash
git clone https://github.com/utkarshkumar1505-creator/SafeMindCampus.git
cd SafeMindCampus
npm install
npm run dev
```

## Before Opening a Pull Request

Please make sure all automated checks pass:

```bash
npx tsc --noEmit
npm run build
npm test
```

*(For `npm test`, ensure the server is running on `http://localhost:3001` or pass `TEST_BASE_URL`.)*

## Guidelines

- Keep all user-facing changes accessible (proper heading order, keyboard navigation, ARIA labels, and `prefers-reduced-motion` support).
- Never introduce gamification (no streaks, badges, points, or ratings).
- Never commit `.env` files, API keys, or local SQLite databases (`safemind.db*`).
- Keep changes focused, clean, and consistent with existing TypeScript and Express patterns.
