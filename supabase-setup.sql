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

-- Create a profile automatically when a new auth user signs up
CREATE OR REPLACE FUNCTION handle_new_user() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO profiles (id, full_name, email, role)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.email,
    CASE
      WHEN new.raw_user_meta_data->>'account_type' = 'admin' THEN 'admin'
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

-- ============================================================================
-- ROW LEVEL SECURITY AND FIELD-PROTECTION TRIGGERS
-- ============================================================================
-- UI checks are for usability. RLS is the real security.

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE semester_records ENABLE ROW LEVEL SECURITY;

-- Restrict RPC execution to signed-in users
REVOKE ALL ON FUNCTION claim_student(text) FROM anon;
REVOKE ALL ON FUNCTION class_stats(int) FROM anon;
REVOKE ALL ON FUNCTION subject_averages(int) FROM anon;
GRANT EXECUTE ON FUNCTION claim_student(text) TO authenticated;
GRANT EXECUTE ON FUNCTION class_stats(int) TO authenticated;
GRANT EXECUTE ON FUNCTION subject_averages(int) TO authenticated;

-- profiles policies: user reads own row; admin reads and updates all
DROP POLICY IF EXISTS profiles_select_policy ON profiles;
CREATE POLICY profiles_select_policy ON profiles
  FOR SELECT USING (auth.uid() = id OR is_admin());

DROP POLICY IF EXISTS profiles_update_policy ON profiles;
CREATE POLICY profiles_update_policy ON profiles
  FOR UPDATE
  USING (auth.uid() = id OR is_admin())
  WITH CHECK (auth.uid() = id OR is_admin());

-- Prevent non-admin role/student_id tampering and block demoting the last admin
CREATE OR REPLACE FUNCTION guard_profile_update() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  admin_count int;
BEGIN
  IF NOT is_admin() THEN
    NEW.role := OLD.role;
    IF current_setting('app.claiming_student', true) IS DISTINCT FROM 'true' THEN
      NEW.student_id := OLD.student_id;
    END IF;
    RETURN NEW;
  END IF;

  IF OLD.role = 'admin' AND NEW.role <> 'admin' AND NEW.id = auth.uid() THEN
    SELECT count(*)::int INTO admin_count FROM profiles WHERE role = 'admin';
    IF admin_count <= 1 THEN
      RAISE EXCEPTION 'Cannot demote the last admin';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_profile_fields ON profiles;
CREATE TRIGGER protect_profile_fields
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION guard_profile_update();

-- students policies: admin all; viewer select all; student select/update own row only
DROP POLICY IF EXISTS students_select_policy ON students;
CREATE POLICY students_select_policy ON students
  FOR SELECT USING (
    is_admin()
    OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'viewer')
    OR id = my_student_id()
  );

DROP POLICY IF EXISTS students_insert_policy ON students;
CREATE POLICY students_insert_policy ON students
  FOR INSERT WITH CHECK (is_admin());

DROP POLICY IF EXISTS students_update_policy ON students;
CREATE POLICY students_update_policy ON students
  FOR UPDATE
  USING (is_admin() OR id = my_student_id())
  WITH CHECK (is_admin() OR id = my_student_id());

DROP POLICY IF EXISTS students_delete_policy ON students;
CREATE POLICY students_delete_policy ON students
  FOR DELETE USING (is_admin());

-- Trigger: non-admin updates on students may change only photo, skills, timeline
CREATE OR REPLACE FUNCTION guard_student_update() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT is_admin() THEN
    NEW.name := OLD.name;
    NEW."rollNo" := OLD."rollNo";
    NEW.email := OLD.email;
    NEW.branch := OLD.branch;
    NEW.semester := OLD.semester;
    NEW.cgpa := OLD.cgpa;
    NEW.projects := OLD.projects;
    NEW.internships := OLD.internships;
    NEW."createdAt" := OLD."createdAt";
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_student_fields ON students;
CREATE TRIGGER protect_student_fields
  BEFORE UPDATE ON students
  FOR EACH ROW EXECUTE FUNCTION guard_student_update();

-- semester_records policies: admin all; viewer select all; student select own only; no student writes
DROP POLICY IF EXISTS semester_records_select_policy ON semester_records;
CREATE POLICY semester_records_select_policy ON semester_records
  FOR SELECT USING (
    is_admin()
    OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'viewer')
    OR student_id = my_student_id()
  );

DROP POLICY IF EXISTS semester_records_insert_policy ON semester_records;
CREATE POLICY semester_records_insert_policy ON semester_records
  FOR INSERT WITH CHECK (is_admin());

DROP POLICY IF EXISTS semester_records_update_policy ON semester_records;
CREATE POLICY semester_records_update_policy ON semester_records
  FOR UPDATE
  USING (is_admin())
  WITH CHECK (is_admin());

DROP POLICY IF EXISTS semester_records_delete_policy ON semester_records;
CREATE POLICY semester_records_delete_policy ON semester_records
  FOR DELETE USING (is_admin());

-- Storage policies for student-photos bucket
DROP POLICY IF EXISTS student_photos_public_read ON storage.objects;
CREATE POLICY student_photos_public_read ON storage.objects
  FOR SELECT USING (bucket_id = 'student-photos');

DROP POLICY IF EXISTS student_photos_auth_upload ON storage.objects;
CREATE POLICY student_photos_auth_upload ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'student-photos');
