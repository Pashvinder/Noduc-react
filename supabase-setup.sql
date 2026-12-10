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

INSERT INTO students (name, "rollNo", email, branch, semester, cgpa, photo, projects, internships, skills, timeline, "createdAt")
VALUES
  ('Aarav Sharma', '2510990101', 'aarav.sharma@chitkara.edu.in', 'CSE', 3, 9.2, '', 6, 2, '[{"name":"React","level":88},{"name":"JavaScript","level":92},{"name":"Node.js","level":78}]'::jsonb, '[{"date":"2026-09-12","title":"SIH Internal Hackathon Winner","description":"Built campus attendance tracker in 24 hours."},{"date":"2026-10-05","title":"Open Source PR Merged","description":"Fixed accessibility bug in UI kit."}]'::jsonb, '2026-09-01T10:00:00Z'::timestamptz),
  ('Diya Verma', '2510990102', 'diya.verma@chitkara.edu.in', 'CSE-AIML', 3, 9.4, '', 5, 1, '[{"name":"Python","level":94},{"name":"Machine Learning","level":86},{"name":"SQL","level":80}]'::jsonb, '[{"date":"2026-09-20","title":"ML Study Jam Lead","description":"Mentored 40 first-year students."}]'::jsonb, '2026-09-02T10:00:00Z'::timestamptz),
  ('Rohan Mehta', '2510990103', 'rohan.mehta@chitkara.edu.in', 'ECE', 5, 8.1, '', 4, 1, '[{"name":"C++","level":85},{"name":"Embedded Systems","level":79},{"name":"IoT","level":74}]'::jsonb, '[{"date":"2026-08-18","title":"Robotics Workshop","description":"Assembled line-follower bot."}]'::jsonb, '2026-09-03T10:00:00Z'::timestamptz),
  ('Sneha Nair', '2510990104', 'sneha.nair@chitkara.edu.in', 'CSE', 3, 8.8, '', 7, 2, '[{"name":"React","level":84},{"name":"CSS","level":90},{"name":"Figma","level":88}]'::jsonb, '[{"date":"2026-10-14","title":"Design Hackathon Finalist","description":"Redesigned student portal UX."}]'::jsonb, '2026-09-04T10:00:00Z'::timestamptz),
  ('Kabir Singh', '2510990105', 'kabir.singh@chitkara.edu.in', 'IT', 4, 7.6, '', 3, 0, '[{"name":"Java","level":80},{"name":"Spring Boot","level":70},{"name":"SQL","level":75}]'::jsonb, '[{"date":"2026-09-25","title":"Backend API Project","description":"Created library REST API."}]'::jsonb, '2026-09-05T10:00:00Z'::timestamptz),
  ('Ananya Gupta', '2510990106', 'ananya.gupta@chitkara.edu.in', 'CSE-AIML', 6, 9.1, '', 8, 3, '[{"name":"Python","level":90},{"name":"React","level":82},{"name":"Data Structures","level":89}]'::jsonb, '[{"date":"2026-10-01","title":"Summer Internship Completed","description":"Built analytics dashboard."}]'::jsonb, '2026-09-06T10:00:00Z'::timestamptz),
  ('Vikram Patel', '2510990107', 'vikram.patel@chitkara.edu.in', 'ME', 2, 7.9, '', 2, 0, '[{"name":"CAD","level":85},{"name":"Python","level":65},{"name":"MATLAB","level":72}]'::jsonb, '[{"date":"2026-09-10","title":"CAD Design Challenge","description":"Modeled drone chassis."}]'::jsonb, '2026-09-07T10:00:00Z'::timestamptz),
  ('Meera Iyer', '2510990108', 'meera.iyer@chitkara.edu.in', 'CSE', 5, 8.6, '', 5, 1, '[{"name":"JavaScript","level":86},{"name":"Supabase","level":80},{"name":"Testing","level":76}]'::jsonb, '[{"date":"2026-10-18","title":"Campus Tech Talk","description":"Presented on automated testing."}]'::jsonb, '2026-09-08T10:00:00Z'::timestamptz)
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

-- Both Admin ('admin') and User ('viewer') manage student records, marks, and credentials
CREATE OR REPLACE FUNCTION is_staff() RETURNS boolean
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'viewer')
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

-- Link to matching student OR create a pending student record on signup (no self-entered marks)
DROP FUNCTION IF EXISTS claim_or_create_student(text, text, text, int, numeric, int, int, jsonb, jsonb);
CREATE OR REPLACE FUNCTION claim_or_create_student(
  roll text,
  p_name text,
  p_branch text DEFAULT 'Pending',
  p_semester int DEFAULT 1,
  p_cgpa numeric DEFAULT 0,
  p_projects int DEFAULT 0,
  p_internships int DEFAULT 0,
  p_skills jsonb DEFAULT '[]'::jsonb,
  p_initial_records jsonb DEFAULT '[]'::jsonb,
  p_photo text DEFAULT ''
) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  caller_id uuid := auth.uid();
  caller_email text;
  caller_role text;
  existing_student_id uuid;
  existing_email text;
  existing_photo text;
  already_taken boolean;
  target_id uuid;
  rec jsonb;
BEGIN
  IF caller_id IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT role, student_id INTO caller_role, target_id FROM profiles WHERE id = caller_id;
  IF caller_role IS DISTINCT FROM 'student' THEN
    RETURN NULL;
  END IF;
  IF target_id IS NOT NULL THEN
    RETURN target_id;
  END IF;

  SELECT email INTO caller_email FROM auth.users WHERE id = caller_id;
  IF caller_email IS NULL OR trim(coalesce(roll, '')) = '' THEN
    RETURN NULL;
  END IF;

  SELECT s.id, s.email, s.photo INTO existing_student_id, existing_email, existing_photo
  FROM students s
  WHERE lower(trim(s."rollNo")) = lower(trim(roll))
  LIMIT 1;

  IF existing_student_id IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.student_id = existing_student_id AND p.id <> caller_id
    ) INTO already_taken;

    IF lower(trim(existing_email)) <> lower(trim(caller_email)) OR already_taken THEN
      RAISE EXCEPTION 'Roll number already registered to another student';
    END IF;

    IF coalesce(nullif(trim(p_photo), ''), '') <> '' AND coalesce(nullif(trim(existing_photo), ''), '') = '' THEN
      UPDATE students SET photo = trim(p_photo) WHERE id = existing_student_id;
    END IF;

    PERFORM set_config('app.claiming_student', 'true', true);
    UPDATE profiles SET student_id = existing_student_id WHERE id = caller_id;
    RETURN existing_student_id;
  END IF;

  INSERT INTO students (name, "rollNo", email, branch, semester, cgpa, photo, projects, internships, skills, timeline)
  VALUES (
    coalesce(nullif(trim(p_name), ''), caller_email),
    trim(roll),
    caller_email,
    coalesce(nullif(trim(p_branch), ''), 'Pending'),
    greatest(1, least(8, coalesce(p_semester, 1))),
    greatest(0, least(10, coalesce(p_cgpa, 0))),
    coalesce(trim(p_photo), ''),
    greatest(0, coalesce(p_projects, 0)),
    greatest(0, coalesce(p_internships, 0)),
    coalesce(p_skills, '[]'::jsonb),
    '[]'::jsonb
  )
  RETURNING id INTO target_id;

  IF jsonb_typeof(p_initial_records) = 'array' AND jsonb_array_length(p_initial_records) > 0 THEN
    FOR rec IN SELECT * FROM jsonb_array_elements(p_initial_records) LOOP
      INSERT INTO semester_records (student_id, semester, sgpa, attendance, subjects)
      VALUES (
        target_id,
        (rec->>'semester')::int,
        (rec->>'sgpa')::numeric,
        (rec->>'attendance')::numeric,
        coalesce(rec->'subjects', '[]'::jsonb)
      )
      ON CONFLICT (student_id, semester) DO NOTHING;
    END LOOP;
  END IF;

  PERFORM set_config('app.claiming_student', 'true', true);
  UPDATE profiles SET student_id = target_id WHERE id = caller_id;
  RETURN target_id;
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
REVOKE ALL ON FUNCTION claim_or_create_student(text, text, text, int, numeric, int, int, jsonb, jsonb, text) FROM anon;
REVOKE ALL ON FUNCTION class_stats(int) FROM anon;
REVOKE ALL ON FUNCTION subject_averages(int) FROM anon;
GRANT EXECUTE ON FUNCTION claim_student(text) TO authenticated;
GRANT EXECUTE ON FUNCTION claim_or_create_student(text, text, text, int, numeric, int, int, jsonb, jsonb, text) TO authenticated;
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

-- students policies: admin and user (staff) all; student select/update own photo only
DROP POLICY IF EXISTS students_select_policy ON students;
CREATE POLICY students_select_policy ON students
  FOR SELECT USING (
    is_staff()
    OR id = my_student_id()
  );

DROP POLICY IF EXISTS students_insert_policy ON students;
CREATE POLICY students_insert_policy ON students
  FOR INSERT WITH CHECK (is_staff());

DROP POLICY IF EXISTS students_update_policy ON students;
CREATE POLICY students_update_policy ON students
  FOR UPDATE
  USING (is_staff() OR id = my_student_id())
  WITH CHECK (is_staff() OR id = my_student_id());

DROP POLICY IF EXISTS students_delete_policy ON students;
CREATE POLICY students_delete_policy ON students
  FOR DELETE USING (is_staff());

-- Trigger: non-staff (student) updates on students may change only photo
CREATE OR REPLACE FUNCTION guard_student_update() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT is_staff() THEN
    NEW.name := OLD.name;
    NEW."rollNo" := OLD."rollNo";
    NEW.email := OLD.email;
    NEW.branch := OLD.branch;
    NEW.semester := OLD.semester;
    NEW.cgpa := OLD.cgpa;
    NEW.projects := OLD.projects;
    NEW.internships := OLD.internships;
    NEW.skills := OLD.skills;
    NEW.timeline := OLD.timeline;
    NEW."createdAt" := OLD."createdAt";
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_student_fields ON students;
CREATE TRIGGER protect_student_fields
  BEFORE UPDATE ON students
  FOR EACH ROW EXECUTE FUNCTION guard_student_update();

-- semester_records policies: admin & user (staff) full access; student select own only; no student writes
DROP POLICY IF EXISTS semester_records_select_policy ON semester_records;
CREATE POLICY semester_records_select_policy ON semester_records
  FOR SELECT USING (
    is_staff()
    OR student_id = my_student_id()
  );

DROP POLICY IF EXISTS semester_records_insert_policy ON semester_records;
CREATE POLICY semester_records_insert_policy ON semester_records
  FOR INSERT WITH CHECK (is_staff());

DROP POLICY IF EXISTS semester_records_update_policy ON semester_records;
CREATE POLICY semester_records_update_policy ON semester_records
  FOR UPDATE
  USING (is_staff())
  WITH CHECK (is_staff());

DROP POLICY IF EXISTS semester_records_delete_policy ON semester_records;
CREATE POLICY semester_records_delete_policy ON semester_records
  FOR DELETE USING (is_staff());

-- Storage policies for student-photos bucket
DROP POLICY IF EXISTS student_photos_public_read ON storage.objects;
CREATE POLICY student_photos_public_read ON storage.objects
  FOR SELECT USING (bucket_id = 'student-photos');

DROP POLICY IF EXISTS student_photos_auth_upload ON storage.objects;
CREATE POLICY student_photos_auth_upload ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'student-photos');

-- Seed all sample semester records mapped by rollNo
INSERT INTO semester_records (student_id, semester, sgpa, attendance, subjects)
SELECT s.id, v.semester, v.sgpa, v.attendance, v.subjects::jsonb
FROM (VALUES
  ('2510990101', 1, 9.5, 91, '[{"code":"24CSE0101","name":"Problem Solving with C","credits":5,"internal":36,"external":54,"attendance":92},{"code":"24MAT0101","name":"Engineering Mathematics-I","credits":5,"internal":35,"external":52,"attendance":88},{"code":"24PHY0101","name":"Applied Physics","credits":5,"internal":34,"external":50,"attendance":90},{"code":"24ENG0101","name":"Technical Communication","credits":5,"internal":37,"external":55,"attendance":94}]'),
  ('2510990101', 2, 9.5, 89.5, '[{"code":"24CSE0102","name":"Data Structures","credits":5,"internal":37,"external":55,"attendance":90},{"code":"24MAT0102","name":"Discrete Mathematics","credits":5,"internal":34,"external":51,"attendance":86},{"code":"24CSE0103","name":"Digital Logic Design","credits":5,"internal":36,"external":53,"attendance":89},{"code":"24CSE0104","name":"Python Programming","credits":5,"internal":38,"external":54,"attendance":93}]'),
  ('2510990101', 3, 9, 83.5, '[{"code":"25CSE0202","name":"Programming in Java","credits":5,"internal":36,"external":53,"attendance":90},{"code":"25CSE0203","name":"Front End Engineering-II","credits":5,"internal":37,"external":null,"attendance":88},{"code":"25CSE0204","name":"Statistics and Data Engineering","credits":5,"internal":29,"external":null,"attendance":72},{"code":"25CSE0205","name":"Operating Systems","credits":5,"internal":34,"external":48,"attendance":84}]'),
  ('2510990102', 1, 10, 94.3, '[{"code":"24CSE0101","name":"Problem Solving with C","credits":5,"internal":38,"external":56,"attendance":95},{"code":"24MAT0101","name":"Engineering Mathematics-I","credits":5,"internal":37,"external":54,"attendance":94},{"code":"24PHY0101","name":"Applied Physics","credits":5,"internal":36,"external":55,"attendance":92},{"code":"24ENG0101","name":"Technical Communication","credits":5,"internal":38,"external":56,"attendance":96}]'),
  ('2510990102', 2, 10, 95, '[{"code":"24CSE0102","name":"Data Structures","credits":5,"internal":38,"external":57,"attendance":96},{"code":"24MAT0102","name":"Discrete Mathematics","credits":5,"internal":36,"external":54,"attendance":93},{"code":"24CSE0103","name":"Digital Logic Design","credits":5,"internal":37,"external":55,"attendance":94},{"code":"24CSE0104","name":"Python Programming","credits":5,"internal":39,"external":55,"attendance":97}]'),
  ('2510990102', 3, 10, 93, '[{"code":"25CSE0202","name":"Programming in Java","credits":5,"internal":37,"external":54,"attendance":94},{"code":"25CSE0203","name":"Front End Engineering-II","credits":5,"internal":38,"external":null,"attendance":95},{"code":"25CSE0204","name":"Statistics and Data Engineering","credits":5,"internal":36,"external":null,"attendance":92},{"code":"25CSE0205","name":"Operating Systems","credits":5,"internal":37,"external":53,"attendance":91}]'),
  ('2510990103', 1, 8, 83, '[{"code":"24CSE0101","name":"Problem Solving with C","credits":5,"internal":31,"external":46,"attendance":84},{"code":"24MAT0101","name":"Engineering Mathematics-I","credits":5,"internal":29,"external":44,"attendance":80},{"code":"24PHY0101","name":"Applied Physics","credits":5,"internal":32,"external":47,"attendance":86},{"code":"24ENG0101","name":"Technical Communication","credits":5,"internal":30,"external":45,"attendance":82}]'),
  ('2510990103', 2, 8.25, 83.3, '[{"code":"24CSE0102","name":"Data Structures","credits":5,"internal":30,"external":45,"attendance":81},{"code":"24MAT0102","name":"Discrete Mathematics","credits":5,"internal":32,"external":46,"attendance":85},{"code":"24CSE0103","name":"Digital Logic Design","credits":5,"internal":31,"external":44,"attendance":83},{"code":"24CSE0104","name":"Python Programming","credits":5,"internal":33,"external":47,"attendance":84}]'),
  ('2510990103', 3, 8, 82.3, '[{"code":"25CSE0202","name":"Programming in Java","credits":5,"internal":31,"external":45,"attendance":82},{"code":"25CSE0203","name":"Front End Engineering-II","credits":5,"internal":33,"external":46,"attendance":84},{"code":"25CSE0204","name":"Statistics and Data Engineering","credits":5,"internal":30,"external":44,"attendance":80},{"code":"25CSE0205","name":"Operating Systems","credits":5,"internal":32,"external":46,"attendance":83}]'),
  ('2510990103', 4, 8.5, 84.3, '[{"code":"25CSE0210","name":"Database Management Systems","credits":5,"internal":32,"external":47,"attendance":85},{"code":"25CSE0211","name":"Computer Networks","credits":5,"internal":31,"external":45,"attendance":82},{"code":"25CSE0212","name":"Design and Analysis of Algorithms","credits":5,"internal":33,"external":48,"attendance":86},{"code":"25CSE0213","name":"Software Engineering","credits":5,"internal":34,"external":46,"attendance":84}]'),
  ('2510990103', 5, 8, 83.8, '[{"code":"25CSE0301","name":"Compiler Design","credits":5,"internal":33,"external":46,"attendance":86},{"code":"25CSE0302","name":"Machine Learning","credits":5,"internal":31,"external":null,"attendance":81},{"code":"25CSE0303","name":"Cloud Computing","credits":5,"internal":32,"external":45,"attendance":83},{"code":"25CSE0304","name":"Web Security","credits":5,"internal":34,"external":null,"attendance":85}]'),
  ('2510990104', 1, 9, 88.3, '[{"code":"24CSE0101","name":"Problem Solving with C","credits":5,"internal":34,"external":50,"attendance":88},{"code":"24MAT0101","name":"Engineering Mathematics-I","credits":5,"internal":33,"external":48,"attendance":86},{"code":"24PHY0101","name":"Applied Physics","credits":5,"internal":35,"external":51,"attendance":89},{"code":"24ENG0101","name":"Technical Communication","credits":5,"internal":36,"external":52,"attendance":90}]'),
  ('2510990104', 2, 9, 88.5, '[{"code":"24CSE0102","name":"Data Structures","credits":5,"internal":35,"external":51,"attendance":90},{"code":"24MAT0102","name":"Discrete Mathematics","credits":5,"internal":32,"external":49,"attendance":85},{"code":"24CSE0103","name":"Digital Logic Design","credits":5,"internal":34,"external":52,"attendance":88},{"code":"24CSE0104","name":"Python Programming","credits":5,"internal":36,"external":50,"attendance":91}]'),
  ('2510990104', 3, 9, 86.8, '[{"code":"25CSE0202","name":"Programming in Java","credits":5,"internal":33,"external":48,"attendance":86},{"code":"25CSE0203","name":"Front End Engineering-II","credits":5,"internal":36,"external":null,"attendance":90},{"code":"25CSE0204","name":"Statistics and Data Engineering","credits":5,"internal":31,"external":null,"attendance":84},{"code":"25CSE0205","name":"Operating Systems","credits":5,"internal":34,"external":49,"attendance":87}]'),
  ('2510990105', 1, 8.5, 81.3, '[{"code":"24CSE0101","name":"Problem Solving with C","credits":5,"internal":32,"external":48,"attendance":82},{"code":"24MAT0101","name":"Engineering Mathematics-I","credits":5,"internal":31,"external":46,"attendance":80},{"code":"24PHY0101","name":"Applied Physics","credits":5,"internal":30,"external":47,"attendance":79},{"code":"24ENG0101","name":"Technical Communication","credits":5,"internal":33,"external":49,"attendance":84}]'),
  ('2510990105', 2, 5.75, 73.5, '[{"code":"24CSE0102","name":"Data Structures","credits":5,"internal":14,"external":18,"attendance":68},{"code":"24MAT0102","name":"Discrete Mathematics","credits":5,"internal":26,"external":38,"attendance":72},{"code":"24CSE0103","name":"Digital Logic Design","credits":5,"internal":29,"external":41,"attendance":78},{"code":"24CSE0104","name":"Python Programming","credits":5,"internal":28,"external":42,"attendance":76}]'),
  ('2510990105', 3, 7.75, 79.5, '[{"code":"25CSE0202","name":"Programming in Java","credits":5,"internal":29,"external":43,"attendance":79},{"code":"25CSE0203","name":"Front End Engineering-II","credits":5,"internal":31,"external":44,"attendance":82},{"code":"25CSE0204","name":"Statistics and Data Engineering","credits":5,"internal":28,"external":41,"attendance":77},{"code":"25CSE0205","name":"Operating Systems","credits":5,"internal":30,"external":42,"attendance":80}]'),
  ('2510990105', 4, 8, 79.5, '[{"code":"25CSE0210","name":"Database Management Systems","credits":5,"internal":30,"external":null,"attendance":80},{"code":"25CSE0211","name":"Computer Networks","credits":5,"internal":28,"external":null,"attendance":74},{"code":"25CSE0212","name":"Design and Analysis of Algorithms","credits":5,"internal":31,"external":44,"attendance":81},{"code":"25CSE0213","name":"Software Engineering","credits":5,"internal":32,"external":45,"attendance":83}]'),
  ('2510990106', 1, 9.5, 91.5, '[{"code":"24CSE0101","name":"Problem Solving with C","credits":5,"internal":36,"external":53,"attendance":91},{"code":"24MAT0101","name":"Engineering Mathematics-I","credits":5,"internal":35,"external":52,"attendance":90},{"code":"24PHY0101","name":"Applied Physics","credits":5,"internal":36,"external":54,"attendance":92},{"code":"24ENG0101","name":"Technical Communication","credits":5,"internal":37,"external":54,"attendance":93}]'),
  ('2510990106', 2, 9.5, 91.8, '[{"code":"24CSE0102","name":"Data Structures","credits":5,"internal":37,"external":54,"attendance":93},{"code":"24MAT0102","name":"Discrete Mathematics","credits":5,"internal":35,"external":51,"attendance":89},{"code":"24CSE0103","name":"Digital Logic Design","credits":5,"internal":36,"external":53,"attendance":91},{"code":"24CSE0104","name":"Python Programming","credits":5,"internal":38,"external":53,"attendance":94}]'),
  ('2510990106', 3, 9.25, 90.3, '[{"code":"25CSE0202","name":"Programming in Java","credits":5,"internal":36,"external":52,"attendance":90},{"code":"25CSE0203","name":"Front End Engineering-II","credits":5,"internal":37,"external":54,"attendance":92},{"code":"25CSE0204","name":"Statistics and Data Engineering","credits":5,"internal":35,"external":51,"attendance":88},{"code":"25CSE0205","name":"Operating Systems","credits":5,"internal":36,"external":53,"attendance":91}]'),
  ('2510990106', 4, 9.5, 91, '[{"code":"25CSE0210","name":"Database Management Systems","credits":5,"internal":37,"external":54,"attendance":92},{"code":"25CSE0211","name":"Computer Networks","credits":5,"internal":36,"external":52,"attendance":90},{"code":"25CSE0212","name":"Design and Analysis of Algorithms","credits":5,"internal":35,"external":51,"attendance":89},{"code":"25CSE0213","name":"Software Engineering","credits":5,"internal":37,"external":53,"attendance":93}]'),
  ('2510990106', 5, 9.5, 91.8, '[{"code":"25CSE0301","name":"Compiler Design","credits":5,"internal":36,"external":53,"attendance":91},{"code":"25CSE0302","name":"Machine Learning","credits":5,"internal":37,"external":55,"attendance":94},{"code":"25CSE0303","name":"Cloud Computing","credits":5,"internal":35,"external":52,"attendance":90},{"code":"25CSE0304","name":"Web Security","credits":5,"internal":36,"external":54,"attendance":92}]'),
  ('2510990106', 6, 10, 92.3, '[{"code":"25CSE0310","name":"Distributed Systems","credits":5,"internal":37,"external":null,"attendance":93},{"code":"25CSE0311","name":"Deep Learning","credits":5,"internal":36,"external":54,"attendance":92},{"code":"25CSE0312","name":"System Design","credits":5,"internal":35,"external":null,"attendance":90},{"code":"25CSE0313","name":"Capstone Seminar","credits":5,"internal":38,"external":53,"attendance":94}]'),
  ('2510990107', 1, 8, 79, '[{"code":"24CSE0101","name":"Problem Solving with C","credits":5,"internal":30,"external":45,"attendance":78},{"code":"24MAT0101","name":"Engineering Mathematics-I","credits":5,"internal":29,"external":43,"attendance":76},{"code":"24PHY0101","name":"Applied Physics","credits":5,"internal":31,"external":44,"attendance":80},{"code":"24ENG0101","name":"Technical Communication","credits":5,"internal":32,"external":46,"attendance":82}]'),
  ('2510990107', 2, 8, 76, '[{"code":"24CSE0102","name":"Data Structures","credits":5,"internal":28,"external":null,"attendance":71},{"code":"24MAT0102","name":"Discrete Mathematics","credits":5,"internal":31,"external":45,"attendance":79},{"code":"24CSE0103","name":"Digital Logic Design","credits":5,"internal":29,"external":null,"attendance":76},{"code":"24CSE0104","name":"Python Programming","credits":5,"internal":30,"external":44,"attendance":78}]'),
  ('2510990108', 1, 9, 85.8, '[{"code":"24CSE0101","name":"Problem Solving with C","credits":5,"internal":34,"external":49,"attendance":86},{"code":"24MAT0101","name":"Engineering Mathematics-I","credits":5,"internal":33,"external":48,"attendance":84},{"code":"24PHY0101","name":"Applied Physics","credits":5,"internal":35,"external":50,"attendance":88},{"code":"24ENG0101","name":"Technical Communication","credits":5,"internal":34,"external":49,"attendance":85}]'),
  ('2510990108', 2, 9, 87, '[{"code":"24CSE0102","name":"Data Structures","credits":5,"internal":35,"external":50,"attendance":88},{"code":"24MAT0102","name":"Discrete Mathematics","credits":5,"internal":34,"external":49,"attendance":86},{"code":"24CSE0103","name":"Digital Logic Design","credits":5,"internal":33,"external":48,"attendance":85},{"code":"24CSE0104","name":"Python Programming","credits":5,"internal":36,"external":51,"attendance":89}]'),
  ('2510990108', 3, 9, 86.5, '[{"code":"25CSE0202","name":"Programming in Java","credits":5,"internal":34,"external":50,"attendance":87},{"code":"25CSE0203","name":"Front End Engineering-II","credits":5,"internal":35,"external":51,"attendance":89},{"code":"25CSE0204","name":"Statistics and Data Engineering","credits":5,"internal":33,"external":48,"attendance":84},{"code":"25CSE0205","name":"Operating Systems","credits":5,"internal":35,"external":49,"attendance":86}]'),
  ('2510990108', 4, 9, 88.3, '[{"code":"25CSE0210","name":"Database Management Systems","credits":5,"internal":35,"external":51,"attendance":88},{"code":"25CSE0211","name":"Computer Networks","credits":5,"internal":34,"external":49,"attendance":86},{"code":"25CSE0212","name":"Design and Analysis of Algorithms","credits":5,"internal":36,"external":50,"attendance":90},{"code":"25CSE0213","name":"Software Engineering","credits":5,"internal":35,"external":51,"attendance":89}]'),
  ('2510990108', 5, 9, 86, '[{"code":"25CSE0301","name":"Compiler Design","credits":5,"internal":34,"external":null,"attendance":85},{"code":"25CSE0302","name":"Machine Learning","credits":5,"internal":35,"external":50,"attendance":88},{"code":"25CSE0303","name":"Cloud Computing","credits":5,"internal":33,"external":null,"attendance":84},{"code":"25CSE0304","name":"Web Security","credits":5,"internal":36,"external":51,"attendance":87}]')
) AS v(roll_no, semester, sgpa, attendance, subjects)
JOIN students s ON s."rollNo" = v.roll_no
ON CONFLICT (student_id, semester) DO NOTHING;

-- Storage update policy (needed when photoService uploads with upsert: true)
DROP POLICY IF EXISTS student_photos_auth_update ON storage.objects;
CREATE POLICY student_photos_auth_update ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'student-photos')
  WITH CHECK (bucket_id = 'student-photos');
