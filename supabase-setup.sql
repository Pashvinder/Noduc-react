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

-- ============================================================================
-- AMENDMENT 2 MIGRATION: PROFILES, SEMESTER RECORDS, TRIGGERS, AND RPCS
-- ============================================================================

-- profiles: one row per auth user (students.id is uuid)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  email text,
  role text NOT NULL DEFAULT 'viewer' CHECK (role IN ('admin', 'viewer', 'student')),
  student_id uuid REFERENCES students(id) ON DELETE SET NULL,
  avatar_url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS email text;

-- Helper functions used by RLS policies and RPCs
CREATE OR REPLACE FUNCTION is_admin() RETURNS boolean
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION my_student_id() RETURNS uuid
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  SELECT student_id FROM profiles WHERE id = auth.uid();
$$;

-- Create a profile automatically when a new auth user signs up (never admin)
CREATE OR REPLACE FUNCTION handle_new_user() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO profiles (id, full_name, email, role)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.email,
    CASE
      WHEN new.raw_user_meta_data->>'account_type' = 'student' THEN 'student'
      ELSE 'viewer'
    END
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- semester_records: per-semester marks and attendance for a student
-- subjects item: { code, name, credits, internal, external, attendance }
CREATE TABLE IF NOT EXISTS semester_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  semester int NOT NULL CHECK (semester BETWEEN 1 AND 8),
  sgpa numeric,
  attendance numeric,
  subjects jsonb NOT NULL DEFAULT '[]'::jsonb,
  UNIQUE (student_id, semester)
);

-- Link a student profile to a student row only if rollNo and email match and unlinked
CREATE OR REPLACE FUNCTION claim_student(roll text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  caller_id uuid := auth.uid();
  caller_email text;
  caller_role text;
  target_student_id uuid;
  already_taken boolean;
BEGIN
  IF caller_id IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT role INTO caller_role FROM profiles WHERE id = caller_id;
  IF caller_role IS DISTINCT FROM 'student' THEN
    RETURN NULL;
  END IF;

  SELECT email INTO caller_email FROM auth.users WHERE id = caller_id;
  IF caller_email IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT s.id INTO target_student_id
  FROM students s
  WHERE lower(trim(s."rollNo")) = lower(trim(roll))
    AND lower(trim(s.email)) = lower(trim(caller_email))
  LIMIT 1;

  IF target_student_id IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.student_id = target_student_id AND p.id <> caller_id
  ) INTO already_taken;

  IF already_taken THEN
    RETURN NULL;
  END IF;

  PERFORM set_config('app.claiming_student', 'true', true);
  UPDATE profiles SET student_id = target_student_id WHERE id = caller_id;
  RETURN target_student_id;
END;
$$;

-- Anonymous class SGPA summary and caller percentile band (hidden when count < 5)
CREATE OR REPLACE FUNCTION class_stats(sem int)
RETURNS TABLE (avg_sgpa numeric, student_count int, percentile_band text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  total_count int;
  mean_sgpa numeric;
  mine numeric;
  above_count int;
  pct_above numeric;
  band text;
BEGIN
  SELECT count(*)::int, round(avg(sr.sgpa), 2)
  INTO total_count, mean_sgpa
  FROM semester_records sr
  WHERE sr.semester = sem AND sr.sgpa IS NOT NULL;

  IF total_count < 5 THEN
    RETURN;
  END IF;

  SELECT sr.sgpa INTO mine
  FROM semester_records sr
  WHERE sr.student_id = my_student_id() AND sr.semester = sem;

  IF mine IS NULL THEN
    band := NULL;
  ELSE
    SELECT count(*)::int INTO above_count
    FROM semester_records sr
    WHERE sr.semester = sem AND sr.sgpa IS NOT NULL AND sr.sgpa > mine;

    pct_above := (above_count::numeric / total_count::numeric) * 100;
    IF pct_above < 10 THEN
      band := 'Top 10%';
    ELSIF pct_above < 25 THEN
      band := 'Top 25%';
    ELSIF pct_above < 50 THEN
      band := 'Top 50%';
    ELSE
      band := 'Below 50%';
    END IF;
  END IF;

  RETURN QUERY SELECT mean_sgpa, total_count, band;
END;
$$;

-- Anonymous average total marks per subject code (only when >= 5 students have it)
CREATE OR REPLACE FUNCTION subject_averages(sem int)
RETURNS TABLE (code text, avg_total numeric)
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  SELECT
    subj->>'code' AS code,
    round(
      avg((subj->>'internal')::numeric + (subj->>'external')::numeric),
      1
    ) AS avg_total
  FROM semester_records sr,
       jsonb_array_elements(sr.subjects) AS subj
  WHERE sr.semester = sem
    AND subj->>'code' IS NOT NULL
    AND subj->>'internal' IS NOT NULL
    AND subj->>'external' IS NOT NULL
  GROUP BY subj->>'code'
  HAVING count(DISTINCT sr.student_id) >= 5;
$$;
