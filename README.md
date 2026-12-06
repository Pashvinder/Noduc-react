<p align="left">
  <img src="public/favicon.svg" alt="Nodus logo" width="36" height="36" />
</p>

# Nodus — Student Profile Management System

React SPA built for Front End Engineering-II (25CSE0203) using Vite, React Router, Context API, Supabase, and the Groq API.

## Features

- **Role-Based Access:** Admin (add, edit, delete, CSV import) and Viewer (read-only browse, compare, AI tools).
- **Dashboard:** Computed stats (total students, average CGPA, top performer, branch count) and recent students.
- **Students Directory:** Debounced search (300ms), branch/semester/CGPA filters, sorting, pagination (9 per page), and CSV import.
- **Student Profile:** Skill progress bars, auto-computed badges, journey timeline, mood tag, and Semester Wrapped view.
- **Battle Mode:** Side-by-side comparison of two students with per-row winner highlights.
- **AI Tools (Groq):** Career Path Predictor and Teammate Finder with loading, error, and retry states.
- **Theme Toggle:** Light and dark mode persisted in `localStorage`.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your keys (optional — the app falls back to `localStorage` sample data if Supabase keys are omitted):
   ```env
   VITE_SUPABASE_URL=
   VITE_SUPABASE_ANON_KEY=
   VITE_GROQ_KEY=
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Run tests and production build:
   ```bash
   npm test
   npm run build
   ```

## Supabase Setup

Run `supabase-setup.sql` in the Supabase SQL Editor to create the `students` table and seed sample rows.

## Deployment (Vercel)

`vercel.json` includes a rewrite rule so refreshing nested routes like `/students/1` serves `index.html` instead of a 404.
