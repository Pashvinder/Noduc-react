<p align="left">
  <img src="src/assets/logo_main.png" alt="Nodus logo" width="44" height="44" />
</p>

# Nodus — Student Profile Management System

React SPA built for Front End Engineering-II (25CSE0203) using Vite, React Router, Context API, Supabase, and the Groq API.

## Roles & Features

- **Public Notebook Home (`/`):** Floating pill navbar, interactive draggable node board, doodle accents, and role-aware Dashboard link (`/me` for students, `/dashboard` for staff).
- **Authentication (`/login`, `/signup`, `/forgot-password`, `/reset-password`):** Supabase Auth email + password with salted SHA-256 `localStorage` fallback when Supabase keys are absent, live password strength validator, 5-attempt client lockout (30s), cross-tab sign-out sync, and 30-minute idle sign-out.
- **Admin (`/dashboard`, `/students`, `/students/:id`, `/admin/users`):** Full student CRUD, CSV import, semester marks/attendance editor with automatic CGPA recalculation, At-Risk student alerts, Department average CGPA SVG chart, and Users page (change roles, link/unlink students, last-admin protection).
- **User / Viewer (`/dashboard`, `/students`, `/students/:id`, `/battle`, `/career`, `/teammates`, `/wrapped/:id`):** Read-only access across cohort directory, profiles, read-only Semesters tab, Battle Mode, and Groq AI tools.
- **Student Portal (`/me`, `/me/semester/:sem`, `/me/reports`, `/me/career`, `/me/profile`):** Strictly own-data view with semester tabs up to current semester, rule-based alerts, hand-written SVG charts (SGPA trend, credits, grade distribution, marks with anonymous class averages, internal vs external, attendance with 75% line), goal CGPA planner, Groq study tips, printable reports (`@media print`), CSV export, and self-service editing for photo, skills, timeline, and password.

## Demo Accounts (Local Fallback Mode)

**Demo only, not secure** — used automatically only when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are omitted:

| Role | Email | Password | Notes |
|---|---|---|---|
| Admin | `admin@nodus.local` | `Admin@Nodus2026` | Full access + Users + Semester editor |
| User (Viewer) | `viewer@nodus.local` | `Viewer@Nodus2026` | Read-only cohort & AI tools |
| Student | `aarav.sharma@chitkara.edu.in` | `Student@Nodus2026` | Linked to sample student Aarav Sharma (`2510990101`) |

## Security Notes

- Client-side role checks hide UI. **RLS in Supabase enforces access.**
- Passwords are never stored by the app. Supabase hashes them. Fallback mode is demo only.
- Anon key is public by design; the service role key is never used in the frontend.
- Groq key is visible in the browser (coursework only); real fix is a server proxy.
- Reset and confirmation emails depend on Supabase email settings.

## Setup & Supabase Migration

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_GROQ_KEY` (optional for local demo fallback).
3. Run `supabase-setup.sql` in the Supabase SQL Editor to create `students`, `profiles`, `semester_records`, `claim_student`, `class_stats`, `subject_averages`, RLS policies, and update triggers.
4. In Supabase Auth settings, enable Email provider and add `/reset-password` to Redirect URLs.
5. Create an Admin account directly on `/signup` (selecting **Admin**) or promote an existing user in SQL / `/admin/users`:
   ```sql
   UPDATE profiles SET role = 'admin' WHERE email = 'your-email@example.com';
   ```
6. Run locally: `npm run dev`, `npm test`, `npm run lint`, `npm run build`.
