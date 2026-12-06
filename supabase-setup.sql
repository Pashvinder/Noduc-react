-- Supabase setup SQL for Nodus students table and sample rows.
CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  "rollNo" text NOT NULL UNIQUE,
  email text NOT NULL,
  branch text NOT NULL,
  semester integer NOT NULL CHECK (semester BETWEEN 1 AND 8),
  cgpa numeric NOT NULL CHECK (cgpa BETWEEN 0 AND 10),
  photo text,
  skills jsonb NOT NULL DEFAULT '[]'::jsonb,
  timeline jsonb NOT NULL DEFAULT '[]'::jsonb,
  projects integer DEFAULT 0,
  internships integer DEFAULT 0,
  "createdAt" timestamptz NOT NULL DEFAULT now()
);

-- Migration for existing databases
ALTER TABLE students DROP COLUMN IF EXISTS mood;
ALTER TABLE students ADD COLUMN IF NOT EXISTS photo text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS internships integer DEFAULT 0;

-- Storage setup for student profile photos:
-- 1. In Supabase Dashboard -> Storage -> New bucket -> name: "student-photos", toggle Public ON.
-- 2. Or run the SQL below and add public read/upload storage policies for bucket_id = 'student-photos'.
INSERT INTO storage.buckets (id, name, public)
VALUES ('student-photos', 'student-photos', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO students (name, "rollNo", email, branch, semester, cgpa, projects, internships, skills, timeline)
VALUES
  (
    'Aarav Sharma',
    '2510990101',
    'aarav.sharma@chitkara.edu.in',
    'CSE',
    3,
    9.2,
    6,
    2,
    '[{"name":"React","level":88},{"name":"JavaScript","level":92}]'::jsonb,
    '[{"date":"2026-09-12","title":"SIH Internal Hackathon Winner","description":"Built campus attendance tracker."}]'::jsonb
  ),
  (
    'Diya Verma',
    '2510990102',
    'diya.verma@chitkara.edu.in',
    'CSE-AIML',
    3,
    9.4,
    5,
    1,
    '[{"name":"Python","level":94},{"name":"Machine Learning","level":86}]'::jsonb,
    '[{"date":"2026-09-20","title":"ML Study Jam Lead","description":"Mentored 40 first-year students."}]'::jsonb
  )
ON CONFLICT ("rollNo") DO NOTHING;
