# TCS Hackathon Full-Stack Starter

Reusable, production-quality full-stack starter template for hackathons.

## Stack
- **Client (`client/`)**: React + Vite (JavaScript), Tailwind CSS, React Router, Axios, configured for shadcn/ui.
- **Server (`server/`)**: Node.js + Express (ES modules), Zod, CORS, Dotenv, Supabase (`@supabase/supabase-js`), native `node --watch`.

---

## Folder Structure

```text
.
├── .gitignore
├── AGENTS.md
├── README.md
├── client/
│   ├── .env.example
│   ├── index.html
│   ├── jsconfig.json
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── hooks/
│       ├── pages/
│       ├── services/
│       │   └── api.js
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
└── server/
    ├── .env.example
    ├── package.json
    └── src/
        ├── app.js
        ├── index.js
        ├── config/
        │   ├── env.js
        │   └── supabase.js
        ├── controllers/
        │   ├── health.controller.js
        │   └── items.controller.js
        ├── middleware/
        │   ├── errorHandler.js
        │   └── notFoundHandler.js
        ├── routes/
        │   ├── health.routes.js
        │   ├── items.routes.js
        │   └── index.js
        ├── services/
        │   ├── health.service.js
        │   └── items.service.js
        └── utils/
            ├── asyncHandler.js
            └── response.js
```

---

## Setup & Running

### 1. Backend (`server/`)

1. Open a terminal and navigate to `server/`:
   ```bash
   cd server
   ```
2. Create your `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   *Make sure `SUPABASE_URL` and `SUPABASE_SECRET_KEY` are populated.*
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run dev server:
   ```bash
   npm run dev
   ```
   Server starts at `http://localhost:5000` with watch mode enabled (`node --watch`).

---

### 2. Frontend (`client/`)

1. Open another terminal and navigate to `client/`:
   ```bash
   cd client
   ```
2. Create your `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run dev server:
   ```bash
   npm run dev
   ```
   Client will run at `http://localhost:5173`.

---

## API Reference

All responses follow the standard JSON envelope: `{ success: boolean, data: any, error: string | null }`.

### Health
- `GET /api/health`: System health and uptime.

### Items (`/api/items`)
Operating on table `items` (`id`, `title`, `description`, `status`, `created_at`):

| Method | Endpoint | Query / Body | Description |
|---|---|---|---|
| `GET` | `/api/items` | `?search=<title>` (optional) | List items (ordered by `created_at` desc, optional title filter) |
| `GET` | `/api/items/:id` | Params: `id` | Get single item by ID (404 if not found) |
| `POST` | `/api/items` | `{ title, description?, status? }` | Create item (`status` must be `active` or `done`, defaults to `active`) |
| `PUT` | `/api/items/:id` | `{ title?, description?, status? }` | Update item by ID (at least one field required, 404 if not found) |
| `DELETE` | `/api/items/:id` | Params: `id` | Delete item by ID (404 if not found) |

---

## Manual Steps for shadcn/ui

The path aliases (`@/*`) and Tailwind setup are pre-configured. To initialize shadcn/ui in the frontend:

1. Navigate to the client directory:
   ```bash
   cd client
   ```
2. Run the shadcn CLI initialization:
   ```bash
   npx shadcn@latest init
   ```
3. Add any components as needed for your application:
   ```bash
   npx shadcn@latest add button card
   ```
