# Maharana Group — Business Management System

One system for **Sarada Fish Farm, Sarada Chicken Farm, Raghunath Rice Mill and Raghunath Tractors**.
Monolith: **Go + Fiber + GORM + PostgreSQL** backend, **React + TypeScript + Vite** frontend.

## Modules

| Module | What it does |
|---|---|
| Public website (`/`) | Landing page with the Maharana Group logo and the four businesses |
| Dashboard | Profit, investment, loans, scheme money, cash position, expiring documents |
| Profit & Loss | **Derived from invoices** — sales = revenue, purchases = expenses (GST excluded); per business, category and month |
| Invoices | Sales/purchase invoices, line items, GST, auto numbering (`SFF/S/2026/0001`), mark paid |
| Investments | Capital entered **manually** per business |
| Loans | Lender, rate, repayments (principal/interest split), outstanding balance |
| Govt. Schemes | Sanctioned vs received money, receipts per scheme |
| Documents | Upload/download licences, agreements, bills; optional expiry date |

The business chips at the top filter every page. The logo is `frontend/src/components/Logo.tsx` (+ `public/favicon.svg`).

## Getting Started

```bash
docker compose up -d                 # PostgreSQL
cd backend && go run .               # API on :8080 (migrates + seeds automatically)
cd frontend && npm install && npm run dev   # site on :5173
```

`backend/.env`: set `SEED_SAMPLE_DATA=false` for real use (default `true` fills an empty DB with demo invoices, loans, etc.). Uploaded files live in `backend/uploads/` (`UPLOAD_DIR`).
Change `JWT_SECRET` and the seeded user's password before deploying.

## Authentication

- **JWT**: 60-minute access token (`JWT_EXPIRY_MINUTES=60`).
- **Endpoints**:
  - `POST /api/auth/register` (requires a signed-in user)
  - `POST /api/auth/login`
  - `GET /api/auth/me` (protected, requires `Authorization: Bearer <token>`)
- **Default Seeded User**:
  - Email: `preetam@fishfarm.com`
  - Password: `password123`
