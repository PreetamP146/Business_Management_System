# Business Management System

Full-stack Business Management System built with **React + TypeScript + Vite** on the frontend and **Golang + Fiber + GORM + PostgreSQL** on the backend.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, React Router, Lucide Icons
- **Backend**: Go, Fiber v2, GORM, PostgreSQL, JWT (60-minute access token)
- **Database**: PostgreSQL 16 (Docker)

## Project Structure

```text
Business_Management_System/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── public/
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
│
├── backend/
│   ├── config/
│   ├── models/
│   ├── handlers/
│   ├── services/
│   ├── routes/
│   ├── middleware/
│   ├── .env
│   ├── .env.example
│   ├── main.go
│   └── go.mod
│
├── docs/
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Getting Started

### 1. Start PostgreSQL (Docker)

```bash
docker compose up -d
```

### 2. Backend Setup (`backend/`)

Configure `backend/.env` (see `backend/.env.example`), then run:

```bash
cd backend
go mod tidy
go run main.go
```

The API server runs on `http://localhost:8080`.

### 3. Frontend Setup (`frontend/`)

Configure `frontend/.env` (see `frontend/.env.example`), then run:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`.

## Authentication

- **JWT**: 60-minute access token (`JWT_EXPIRY_MINUTES=60`).
- **Endpoints**:
  - `POST /api/auth/register`
  - `POST /api/auth/login`
  - `GET /api/auth/me` (protected, requires `Authorization: Bearer <token>`)
- **Default Seeded User**:
  - Email: `preetam@fishfarm.com`
  - Password: `password123`
