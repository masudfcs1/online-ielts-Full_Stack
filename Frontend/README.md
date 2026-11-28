# LexisBand IELTS — Enterprise Online IELTS Practice & Learning Frontend

React + TypeScript + Vite + Tailwind CSS + Redux Toolkit / RTK Query frontend designed for direct REST API integration with `/Backend`.

## Prerequisites

- Node.js 20+
- npm 9+
- Running PostgreSQL + Express backend from `../Backend` (defaults to `http://localhost:3000`)

## Configuration

Copy `.env.example` to `.env.local` if you need to override defaults:

```bash
cp .env.example .env.local
```

Key variables:
- `VITE_BACKEND_ORIGIN=http://localhost:3000` — Vite dev proxy target for `/api`, `/uploads`, `/health`, `/ready`
- `VITE_API_BASE_URL=/api/v1` — RTK Query base URL (keep `/api/v1` for same-origin cookie auth in dev)
- `VITE_ASSET_BASE_URL=` — Optional CDN/API origin for uploaded assets

## Running Locally

1. Start PostgreSQL and the Backend server in `../Backend`:
   ```bash
   cd ../Backend
   npm ci
   npm run prisma:generate
   npm run prisma:migrate
   npm run dev
   ```
2. Start the Frontend dev server in `./Frontend`:
   ```bash
   cd ../Frontend
   npm install
   npm run dev
   ```
   Open `http://localhost:5173`.

## Verification Commands

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## API Integration & Contracts

See [docs/API_CONTRACTS.md](./docs/API_CONTRACTS.md) for the complete mapping of live endpoints in `/Backend` (`/auth/*`, `/users/*`, `/roles`, `/health`, `/ready`) and the typed REST contracts ready for the IELTS domain modules.
