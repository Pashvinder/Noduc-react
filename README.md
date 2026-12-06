<p align="left">
  <img src="src/assets/logo_main.png" alt="Nodus logo" width="44" height="44" />
</p>

# Nodus — Student Profile Management System

React SPA built for Front End Engineering-II (25CSE0203) using Vite, React Router, Context API, Supabase, and the Groq API.

## Features

- **Public Notebook Home (`/`):** Floating pill navbar, interactive draggable node board, doodle accents, draggable sticky note, and live cohort counts.
- **Role-Based Access (`/login`):** Admin (add, edit, delete, CSV import) and Viewer (read-only browse, compare, AI tools), with `ProtectedRoute` remembering the requested URL.
- **Dashboard (`/dashboard`):** Computed stats (total students, average CGPA, top performer, branches), branch breakdown, and recent students with avatars.
- **Students Directory (`/students`):** Semantic 8-column table with circular avatars, debounced search (300ms), branch/semester/CGPA filters, sorting, pagination (9 per page), photo upload, and CSV import.
- **Student Profile (`/students/:id`):** Circular photo avatar, CGPA/Projects/Internships stats, skill progress bars, achievement badges, journey timeline, and Semester Wrapped (`/wrapped/:id`).
- **Battle Mode (`/battle`):** Narrower student selectors with synced roll-number search, 64px avatars, weighted score out of 10 (`CGPA 4, Skills 2, Projects 2, Internships 1.5, Semesters 0.5`), and Winner banner.
- **AI Tools (Groq):** Career Path Predictor (`/career`) and Teammate Finder (`/teammates`) with loading, error, and retry states.
- **Navigation & Footer:** Sticky top bar with slide-out hamburger drawer, profile menu (`Switch profile` / `Sign out`), and light/dark theme toggle persisted in `localStorage`.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Optional: place your avatar at `src/assets/pashvinder.jpg` (falls back to `PD` initials if omitted).
3. Copy `.env.example` to `.env` and fill in your keys (optional — the app falls back to `localStorage` sample data and canvas-resized local photo data URLs if Supabase keys are omitted):
   ```env
   VITE_SUPABASE_URL=
   VITE_SUPABASE_ANON_KEY=
   VITE_GROQ_KEY=
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```
5. Run tests and production build:
   ```bash
   npm test
   npm run build
   ```

## Supabase Setup

Run `supabase-setup.sql` in the Supabase SQL Editor to create/migrate the `students` table (`photo`, `internships`), create the public `student-photos` storage bucket, and seed sample rows.

## Deployment (Vercel)

`vercel.json` includes a rewrite rule so refreshing nested routes like `/students/1` or `/dashboard` serves `index.html` instead of a 404.
