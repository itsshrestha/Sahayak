# StuHelper

Local service marketplace focused on Nepal — discover providers, compare, check availability, and book.

**Stack:** React (Vite) · Express · Prisma · PostgreSQL · JWT

---

## Current status

**Phases 1–3 are done:** foundation, authentication, and marketplace.

### Marketplace (Phase 3)
- Categories, provider profiles, services
- Search + filters (city, category, price, rating, verified, schedule)
- Explainable match scores (`matchingService.js`)
- Seed data: 17 categories, 7 fictional Nepal providers

### Demo accounts (password `password123`)
| Role | Email |
|------|--------|
| Admin | `admin@stuhelper.np` |
| Customer | `anita@example.com` |
| Provider | `rajesh.electric@example.com` |

```bash
cd server && npm run seed
```

### Local PostgreSQL (dev)

A Docker Postgres on port **5433** is used when system Postgres is unavailable:

```bash
docker start stuhelper-pg
# or first time:
docker run -d --name stuhelper-pg \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=stuhelper \
  -p 5433:5432 postgres:16-alpine
```

---

## Prerequisites

- Node.js 20+
- PostgreSQL 14+
- npm 10+

Create a database:

```bash
createdb stuhelper
# or via psql:
# CREATE DATABASE stuhelper;
```

---

## Setup

### 1. Server

```bash
cd server
cp .env.example .env
# Edit DATABASE_URL and JWT_SECRET
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

API: `http://localhost:5000`  
Health: `http://localhost:5000/api/health`

### 2. Client

```bash
cd client
cp .env.example .env   # if present; or use existing .env
npm install
npm run dev
```

App: `http://localhost:5173`

---

## Environment

| Variable | Where | Purpose |
|----------|--------|---------|
| `DATABASE_URL` | server | PostgreSQL connection string |
| `JWT_SECRET` | server | JWT signing secret |
| `PORT` | server | API port (default `5000`) |
| `CLIENT_URL` | server | CORS origin |
| `VITE_API_URL` | client | Axios base URL |

Never commit `.env` files.

---

## Project layout

```text
StuHelper/
├── client/                 # React + Vite frontend
│   └── src/
│       ├── api/            # Axios modules
│       ├── components/
│       ├── contexts/
│       ├── hooks/
│       ├── layouts/
│       ├── pages/
│       └── utils/
└── server/                 # Express API
    ├── prisma/
    │   ├── schema.prisma
    │   └── seed.js
    └── src/
        ├── config/
        ├── controllers/
        ├── middleware/
        ├── routes/
        ├── services/
        ├── utils/
        ├── validators/
        ├── app.js
        └── server.js
```

---

## Development order

1. **Foundation** ← current  
2. Authentication  
3. Marketplace (categories, providers, search)  
4. Availability  
5. Booking + conflict protection  
6. Reviews & favorites  
7. Dashboards  
8. Provider verification  
9. Notifications & messaging  
10. Polish  

---

## Architecture notes

See chat / project docs for the full Prisma model map, matching weights, and booking conflict flow. Controllers stay thin; business logic lives in `server/src/services/`.
