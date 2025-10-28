# Hospital Management System — Complete Functional Package (Node + React)

This package contains a runnable Hospital Management System MVP:
- Backend: Node.js + Express + MongoDB
- Frontend: React + Vite
- Seed endpoint included to populate example data: POST /api/seed
- Run with Docker or manually (instructions below)

## Quick start (manual)
1. Start MongoDB locally (mongod)
2. Backend:
   cd backend
   npm install
   cp .env.example .env
   npm run dev
   # then, in another terminal:
   curl -X POST http://localhost:4000/api/seed

3. Frontend:
   cd frontend
   npm install
   npm run dev
   Open http://localhost:5173 and login with admin@local / admin

