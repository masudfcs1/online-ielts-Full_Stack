# Online IELTS — Monorepo

Full-stack IELTS Online Practice, Learning, and Examination platform composed of:

- **Backend (`/Backend`)**: Express + TypeScript + Prisma + PostgreSQL REST API (`http://localhost:3000`, base `/api/v1`)
- **Frontend (`/Frontend`)**: React + Vite + TypeScript + Tailwind CSS + Redux Toolkit / RTK Query (`http://localhost:5173`, proxying `/api`, `/uploads`, `/health`, `/ready` to `http://localhost:3000`)

## Quick Start

```bash
# 1. Install dependencies (root, Backend, Frontend) and generate Prisma client
npm install
npm run setup

# 2. Apply Prisma migrations to your PostgreSQL database
npm run db:migrate

# 3. Run both Backend and Frontend together
npm run dev
```

## Verification

```bash
npm run check
```
