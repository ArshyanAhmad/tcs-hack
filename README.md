# TCS Hackathon Full-Stack Starter

A production-quality, reusable full-stack starter template optimized for 3-hour hackathons. The problem statement arrives at the event; this starter provides the complete foundation so you can focus on building features immediately.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 19 + Vite (JavaScript), Tailwind CSS v4, React Router v7, Axios |
| **UI Components** | shadcn/ui compatible (Button, Card, Input, Table, Dialog, Toast) |
| **Backend** | Node.js 22+ + Express (ES Modules), Zod validation |
| **Database** | Supabase (PostgreSQL) |
| **Dev Tooling** | `node --watch` (no nodemon), Oxlint, path aliases (`@/`) |
| **Deploy** | Vercel (client), Render (server) |

---

## Architecture

```mermaid
flowchart LR
    subgraph Client["🌐 Client (Vercel)"]
        UI[React + Vite]
        API_CLIENT[src/services/api.js]
    end

    subgraph Server["🖥️ Server (Render)"]
        EXPRESS[Express API]
        ROUTES[Routes]
        CTRL[Controllers]
        SVC[Services]
        CONFIG[Config]
        MIDDLEWARE[Middleware]
    end

    subgraph DB["🗄️ Supabase (PostgreSQL)"]
        TABLES[(items table)]
    end

    UI --> API_CLIENT
    API_CLIENT -->|HTTPS /api/*| EXPRESS
    EXPRESS --> ROUTES
    ROUTES --> CTRL
    CTRL --> SVC
    SVC --> CONFIG
    CONFIG -->|SUPABASE_URL<br/>SUPABASE_SECRET_KEY| DB
    SVC -->|@supabase/supabase-js| TABLES
    MIDDLEWARE -.-> EXPRESS
```

**Key Principles**
- Frontend **never** talks to Supabase directly — all data flows through the Express API.
- Secrets (`SUPABASE_SECRET_KEY`, etc.) live only in server `.env`; never exposed to client.
- Standardized response envelope: `{ success: boolean, data: any, error: string | null }`.
- Layered backend: **routes → controllers → services → config** (business logic only in services).

---

## Folder Structure

```text
.
├── .gitignore
├── AGENTS.md
├── README.md
├── client/
│   ├── .env.example
│   ├── .gitignore
│   ├── index.html
│   ├── jsconfig.json
│   ├── package.json
│   ├── vite.config.js
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   └── src/
│       ├── App.jsx                 # Router + layout
│       ├── main.jsx                # Entry point
│       ├── index.css               # Tailwind v4 import
│       ├── assets/
│       ├── components/
│       │   ├── ui/                 # Button, Card, Input, Table, Dialog, Sonner
│       │   ├── layout/
│       │   │   └── AppLayout.jsx   # Sidebar + Navbar + Toaster
│       │   ├── PageHeader.jsx
│       │   ├── EmptyState.jsx
│       │   ├── ErrorState.jsx
│       │   ├── ConfirmDialog.jsx
│       │   ├── ChartCard.jsx       # Recharts wrapper (Bar/Line)
│       │   └── DataTable.jsx       # Generic table (search, sort, paginate)
│       ├── hooks/
│       │   └── useItems.js         # Data fetching + mutations hook
│       ├── lib/
│       │   └── utils.js            # cn() class helper
│       ├── pages/
│       │   ├── DashboardPage.jsx   # Metrics + ChartCard
│       │   ├── ItemsPage.jsx       # DataTable + CRUD dialogs
│       │   └── NotFoundPage.jsx
│       └── services/
│           ├── api.js              # Axios instance (baseURL = VITE_API_URL)
│           └── items.js            # Item API calls
└── server/
    ├── .env.example
    ├── package.json
    ├── src/
    │   ├── index.js                # Entry: starts server on PORT
    │   ├── app.js                  # Express app: CORS, JSON, routes, error handlers
    │   ├── config/
    │   │   ├── env.js              # Validated env config
    │   │   └── supabase.js         # Lazy Supabase client (throws if creds missing)
    │   ├── controllers/
    │   │   ├── health.controller.js
    │   │   └── items.controller.js # Zod validation, {success,data,error}
    │   ├── middleware/
    │   │   ├── errorHandler.js     # ZodError → 400, generic → 500
    │   │   └── notFoundHandler.js  # 404
    │   ├── routes/
    │   │   ├── health.routes.js    # GET /health
    │   │   ├── items.routes.js     # CRUD /items
    │   │   └── index.js            # Mounts /health, /items
    │   ├── services/
    │   │   ├── health.service.js
    │   │   └── items.service.js    # Supabase queries (items table)
    │   └── utils/
    │       ├── asyncHandler.js     # try/catch wrapper for async routes
    │       └── response.js         # sendResponse(res, status, {data,error})
```

---

## Setup & Run

### Prerequisites
- Node.js **≥ 20** (tested on 22.23.2)
- A Supabase project (for the `items` table)

### 1. Backend (`server/`)

```bash
cd server
cp .env.example .env
# Edit .env with your Supabase credentials
npm install
npm run dev          # Runs on http://localhost:5000 with node --watch
```

**Health check:** `GET http://localhost:5000/api/health`

### 2. Frontend (`client/`)

```bash
cd client
cp .env.example .env
npm install
npm run dev          # Runs on http://localhost:5173
```

The client proxies API calls to `VITE_API_URL` (default `http://localhost:5000/api`).

---

## Environment Variables

### Server (`server/.env`)

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default: 5000) |
| `CLIENT_URL` | Frontend origin for CORS (default: http://localhost:5173) |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SECRET_KEY` | Supabase **service_role** key (never expose to client) |

### Client (`client/.env`)

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API base URL (default: http://localhost:5000/api) |

---

## API Reference

All endpoints return the standard envelope:
```json
{ "success": true, "data": ..., "error": null }
```
Errors:
```json
{ "success": false, "data": null, "error": "Message" }
```
Validation errors (400):
```json
{ "success": false, "data": [...zod issues...], "error": "field: message" }
```

### Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | System health & uptime |

**Response (200)**
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "uptime": 123,
    "timestamp": "2026-12-12T10:30:00.000Z"
  },
  "error": null
}
```

### Items (`/api/items`)

Operates on the existing `items` table:
```sql
id uuid pk, title text, description text, status text ('active'|'done'), created_at timestamptz
```

| Method | Endpoint | Query / Body | Description |
|--------|----------|--------------|-------------|
| `GET` | `/api/items` | `?search=title` (optional) | List items, newest first, filtered by title ILIKE |
| `GET` | `/api/items/:id` | — | Get single item (404 if not found) |
| `POST` | `/api/items` | `{ title, description?, status? }` | Create item (`status` defaults to `active`) |
| `PUT` | `/api/items/:id` | `{ title?, description?, status? }` | Update item (at least one field required) |
| `DELETE` | `/api/items/:id` | — | Delete item (404 if not found) |

**Validation Rules**
- `title`: required, non-empty string
- `status`: must be `active` or `done`

#### Examples

**Create Item**
```bash
curl -X POST http://localhost:5000/api/items \
  -H "Content-Type: application/json" \
  -d '{"title":"Build MVP","description":"Core features","status":"active"}'
```
**Response (201)**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "Build MVP",
    "description": "Core features",
    "status": "active",
    "created_at": "2026-12-12T10:30:00.000Z"
  },
  "error": null
}
```

**List with Search**
```bash
curl "http://localhost:5000/api/items?search=MVP"
```
**Response (200)**
```json
{
  "success": true,
  "data": [
    { "id": "uuid", "title": "Build MVP", "description": "Core features", "status": "active", "created_at": "..." }
  ],
  "error": null
}
```

**Update Status**
```bash
curl -X PUT http://localhost:5000/api/items/<id> \
  -H "Content-Type: application/json" \
  -d '{"status":"done"}'
```
**Response (200)**
```json
{
  "success": true,
  "data": { "id": "uuid", "title": "Build MVP", "status": "done", ... },
  "error": null
}
```

**Delete**
```bash
curl -X DELETE http://localhost:5000/api/items/<id>
```
**Response (200)**
```json
{
  "success": true,
  "data": { "message": "Item deleted successfully", "id": "uuid" },
  "error": null
}
```

---

## Live Links (Post-Deploy)

| Environment | URL |
|-------------|-----|
| **Frontend (Vercel)** | `https://your-project.vercel.app` |
| **Backend (Render)** | `https://your-api.onrender.com` |

> Replace placeholders after deploying. Update `CLIENT_URL` in server env and `VITE_API_URL` in client env accordingly.

---

## Future Scalability (Not Implemented)

| Area | Recommended Approach |
|------|---------------------|
| **Caching** | Add Redis (Upstash/Render Redis) for `GET /api/items` with short TTL; invalidate on mutations. |
| **Queues** | Use BullMQ or Supabase pg_cron for background jobs (emails, webhooks, heavy computations). |
| **Rate Limiting** | `express-rate-limit` on `/api/*`; stricter limits on auth endpoints when added. |
| **Authentication** | Add Supabase Auth (JWT) → verify in Express middleware → attach `req.user` → row-level security in Supabase. |
| **Observability** | Structured logging (pino), request IDs, error tracking (Sentry), health checks for load balancers. |
| **Database** | Migrations via Supabase CLI; connection pooling (PgBouncer) for serverless. |

---

## License

MIT — Free to use, modify, and ship for hackathons or production.