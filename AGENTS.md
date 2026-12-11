# TCS Hackathon Starter

## Goal
Reusable full-stack starter for a 3-hour hackathon. The problem statement comes later. Do not invent hackathon-specific features before it arrives.

## Stack
- client/: React + Vite (JavaScript), Tailwind CSS, shadcn/ui, React Router, axios
- server/: Node.js + Express (ES modules), zod, Supabase Postgres
- Deploy: Vercel (client), Render (server)

## Architecture
- React -> Express API -> Supabase. The frontend never talks to Supabase directly.
- Secrets only in env vars (e.g. SUPABASE_SECRET_KEY). Never expose them in client code. Never commit .env files.

## Backend rules
- Layers: routes -> controllers -> services -> config. Business logic only in services.
- Validate all input with zod. Use an async wrapper and a global error handler.
- Always respond with JSON: { success, data, error }.

## Frontend rules
- API calls only through src/services/api.js (base URL from VITE_API_URL).
- Every page has loading, empty and error states.
- Responsive, clean, professional UI using shadcn/ui components. Reuse components.

## Code style
- Simple, readable, modular, production-quality. No unnecessary dependencies or overengineering.

## Workflow
- One feature at a time. Do not refactor unrelated files.
- Check existing files before changing them. Never overwrite working code without saying so.
- Briefly explain important changes and give the commands to run anything new.