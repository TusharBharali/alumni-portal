-- ============================================================================
-- Tezpur University Alumni, Student & Department Admin Network
-- Production PostgreSQL Schema deployed to Supabase (project: Alumni Portal)
-- Includes multi-department targeting, Storage bucket, and consolidated RLS.
-- ============================================================================

create extension if not exists "pgcrypto";

-- Dedicated unexposed schema for non-recursive RLS helper functions
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- 1. Academic Schools
create table if not exists public.schools (
  id text primary key,
  name text not null,
  code text not null unique
);

-- 2. Academic Departments & Centres
create table if not exists public.departments (
  id text primary key,
  school_id text not null references public.schools(id) on delete restrict,
  school_name text not null,
  name text not null,
  code text not null unique,
  degrees_offered text[] not null default '{}'
);

-- 3. Administrators (linked to auth.users via auth_uid; never stores plaintext passwords)
create table if not exists public.admin_users (
  id text primary key default ('admin-' || substr(gen_random_uuid()::text, 1, 8)),
  auth_uid uuid unique references auth.users(id) on delete set null,
  name text not null,
  email text not null unique,
  role text not null check (role in ('SUPER_ADMIN', 'DEPT_ADMIN')),
  department_id text references public.departments(id) on delete set null,
  department_name text,
  school_name text,
  status text not null default 'ACTIVE' check (status in ('ACTIVE', 'INACTIVE')),
  created_at timestamptz not null default now(),
  last_login timestamptz,
  constraint dept_admin_requires_department check (
    (role = 'SUPER_ADMIN') or (role = 'DEPT_ADMIN' and department_id is not null)
  )
);

-- 4. Alumni Profiles & Verification Queue
create table if not exists public.alumni (
  id text primary key default ('alum-' || substr(gen_random_uuid()::text, 1, 8)),
  auth_uid uuid unique references auth.users(id) on delete set null,
  full_name text not null,
  email text not null unique,
  phone text,
  dashboard_id text unique,
  department_id text not null references public.departments(id) on delete restrict,
  department_name text not null,
  school_name text not null,
  programme text not null,
  batch text not null,
  graduation_year int not null check (graduation_year >= 1994 and graduation_year <= 2035),
  current_designation text not null,
  current_organization text not null,
  city text not null,
  country text not null default 'India',
  linkedin_url text,
  github_url text,
  portfolio_url text,
  bio text,
  skills text[] not null default '{}',
  mentoring_available boolean not null default false,
  mentoring_topics text[] not null default '{}',
  mentoring_note text,
  pass_certificate_name text,
  pass_certificate_type text,
  pass_certificate_path text,
  status text not null default 'PENDING' check (status in ('PENDING', 'APPROVED', 'REJECTED')),
  registered_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by text,
  review_notes text
);

-- 5. Enrolled Students & Verification Queue
create table if not exists public.students (
  id text primary key default ('student-' || substr(gen_random_uuid()::text, 1, 8)),
  auth_uid uuid unique references auth.users(id) on delete set null,
  full_name text not null,
  roll_number text not null unique,
  email text not null unique,
  department_id text not null references public.departments(id) on delete restrict,
  department_name text not null,
  school_name text not null,
  programme text not null,
  current_semester text not null,
  batch text not null,
  status text not null default 'PENDING' check (status in ('PENDING', 'APPROVED', 'REJECTED')),
  registered_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by text,
  review_notes text
);

-- 6. Department & Alumni Events (multi-department or ['ALL'] targeting)
create table if not exists public.events (
  id text primary key default ('evt-' || substr(gen_random_uuid()::text, 1, 8)),
  department_id text references public.departments(id) on delete set null,
  department_name text not null,
  target_department_ids text[] not null default '{}',
  author_alumni_id text references public.alumni(id) on delete set null,
  author_admin_id text references public.admin_users(id) on delete set null,
  title text not null,
  category text not null check (category in ('reunion', 'webinar', 'mentoring', 'meetup')),
  category_label text not null,
  date_badge text not null,
  event_time text not null,
  location text not null,
  description text not null,
  button_label text not null default 'Register Now',
  created_by text not null,
  created_at timestamptz not null default now()
);

-- 7. Student Event Registrations
create table if not exists public.event_rsvps (
  id text primary key default ('rsvp-' || substr(gen_random_uuid()::text, 1, 8)),
  event_id text not null references public.events(id) on delete cascade,
  student_id text not null references public.students(id) on delete cascade,
  student_roll text not null,
  student_name text not null,
  student_email text,
  student_phone text,
  department_name text,
  programme text,
  attendance_mode text check (attendance_mode in ('Online', 'In-Person')),
  focus_area text,
  portfolio_or_resume_url text,
  questions_or_notes text,
  created_at timestamptz not null default now(),
  unique (event_id, student_id)
);

-- 8. Alumni Stories & Spotlights
create table if not exists public.stories (
  id text primary key default ('story-' || substr(gen_random_uuid()::text, 1, 8)),
  department_id text not null references public.departments(id) on delete cascade,
  department_name text not null,
  author_alumni_id text references public.alumni(id) on delete set null,
  author_admin_id text references public.admin_users(id) on delete set null,
  title text not null,
  category text not null,
  author_name text not null,
  batch text not null,
  designation text not null,
  quote text not null,
  full_story text,
  image_url text,
  created_by text not null,
  created_at timestamptz not null default now()
);

-- 9. Department Notices (multi-department or ['ALL'] targeting)
create table if not exists public.notices (
  id text primary key default ('notice-' || substr(gen_random_uuid()::text, 1, 8)),
  department_id text references public.departments(id) on delete set null,
  department_name text not null,
  target_department_ids text[] not null default '{}',
  author_admin_id text references public.admin_users(id) on delete set null,
  title text not null,
  content text not null,
  display_date text not null,
  is_pinned boolean not null default false,
  created_by text not null,
  created_at timestamptz not null default now()
);

-- 10. Job Openings & Referrals (Alumni & Admin posting + multi-department targets)
create table if not exists public.jobs (
  id text primary key default ('job-' || substr(gen_random_uuid()::text, 1, 8)),
  author_alumni_id text references public.alumni(id) on delete set null,
  author_admin_id text references public.admin_users(id) on delete set null,
  poster_name text not null,
  poster_email text not null,
  department_id text references public.departments(id) on delete set null,
  department_name text not null,
  target_department_ids text[] not null default '{}',
  batch text not null,
  title text not null,
  company text not null,
  location text not null,
  job_type text not null check (job_type in ('Full-time', 'Internship', 'Contract', 'Remote')),
  experience_level text not null,
  description text not null,
  requirements text not null,
  apply_url_or_email text not null,
  created_at timestamptz not null default now()
);

-- 11. Student Job Referral Applications
create table if not exists public.job_applications (
  id text primary key default ('jobapp-' || substr(gen_random_uuid()::text, 1, 8)),
  job_id text not null references public.jobs(id) on delete cascade,
  student_id text not null references public.students(id) on delete cascade,
  job_title text not null,
  company text not null,
  alumni_id text,
  student_name text not null,
  student_roll text not null,
  student_email text not null,
  department_name text not null,
  programme text not null,
  note text not null,
  status text not null default 'PENDING' check (status in ('PENDING', 'REFERRED', 'REVIEWED')),
  created_at timestamptz not null default now(),
  unique (job_id, student_id)
);

-- 12. Student <-> Alumni Mentorship Bookings
create table if not exists public.mentorship_bookings (
  id text primary key default ('mentor-' || substr(gen_random_uuid()::text, 1, 8)),
  alumni_id text not null references public.alumni(id) on delete cascade,
  alumni_name text,
  student_id text references public.students(id) on delete set null,
  student_name text not null,
  student_email text not null,
  student_roll text not null,
  department_id text references public.departments(id) on delete set null,
  department_name text not null,
  topic text not null,
  message text not null,
  preferred_date text not null,
  status text not null default 'PENDING' check (status in ('PENDING', 'ACCEPTED', 'COMPLETED')),
  created_at timestamptz not null default now()
);

-- 13. Immutable Portal Audit Trail
create table if not exists public.activity_logs (
  id text primary key default ('log-' || substr(gen_random_uuid()::text, 1, 8)),
  actor_id text not null,
  actor_name text not null,
  actor_role text not null check (actor_role in ('SUPER_ADMIN', 'DEPT_ADMIN', 'ALUMNI', 'STUDENT', 'PUBLIC')),
  action text not null,
  target_type text not null check (target_type in ('ALUMNI', 'SUB_ADMIN', 'AUTH', 'SYSTEM', 'EVENT', 'STORY', 'NOTICE', 'JOB', 'MENTORSHIP', 'STUDENT', 'RSVP', 'REFERRAL')),
  target_id text not null,
  details text not null,
  created_at timestamptz not null default now()
);

-- Indexes for Foreign Keys & Scoped Queries
create index if not exists idx_departments_school_id on public.departments(school_id);
create index if not exists idx_admin_users_department_id on public.admin_users(department_id);
create index if not exists idx_alumni_dept_status on public.alumni(department_id, status);
create index if not exists idx_students_dept_status on public.students(department_id, status);
create index if not exists idx_events_dept on public.events(department_id);
create index if not exists idx_events_author_alumni on public.events(author_alumni_id);
create index if not exists idx_events_author_admin on public.events(author_admin_id);
create index if not exists idx_events_target_depts on public.events using gin(target_department_ids);
create index if not exists idx_event_rsvps_student_id on public.event_rsvps(student_id);
create index if not exists idx_stories_dept on public.stories(department_id);
create index if not exists idx_stories_author_alumni on public.stories(author_alumni_id);
create index if not exists idx_stories_author_admin on public.stories(author_admin_id);
create index if not exists idx_notices_dept on public.notices(department_id);
create index if not exists idx_notices_author_admin on public.notices(author_admin_id);
create index if not exists idx_notices_target_depts on public.notices using gin(target_department_ids);
create index if not exists idx_jobs_author_alumni on public.jobs(author_alumni_id);
create index if not exists idx_jobs_author_admin on public.jobs(author_admin_id);
create index if not exists idx_jobs_dept on public.jobs(department_id);
create index if not exists idx_jobs_target_depts on public.jobs using gin(target_department_ids);
create index if not exists idx_job_applications_student_id on public.job_applications(student_id);
create index if not exists idx_mentorship_alumni on public.mentorship_bookings(alumni_id, status);
create index if not exists idx_mentorship_student_id on public.mentorship_bookings(student_id);
create index if not exists idx_mentorship_dept_id on public.mentorship_bookings(department_id);
create index if not exists idx_logs_created_at on public.activity_logs(created_at desc);

-- See live Supabase migrations (`create_alumni_portal_schema`, `configure_rls_and_storage`, `seed_tezpur_university_portal_data`)
-- on project kstbmdruvmwpjvcentvp for private helper functions, security-invoker public.alumni_directory view,
-- consolidated RLS policies, seed data, and the `pass-certificates` Storage bucket.
