-- ============================================================================
-- plan — Supabase / PostgreSQL schema (production blueprint)
-- ----------------------------------------------------------------------------
-- The demo in this repository runs fully in the browser (localStorage).
-- This schema is the production data model the demo is designed around:
--   * multi-institution marketplace + LMS
--   * recorded lessons, live cohorts and assignments
--   * subscriptions, course/program orders and automated institution payouts
--   * community, notifications, audit trail and RLS
--
-- Conventions
--   * All money is stored as integer cents in USD (price_cents, amount_cents).
--   * All timestamps are timestamptz stored in UTC; display in user timezone.
--   * Public catalog / community / certificate verification is readable.
--   * Billing, enrollment, grading, certificates and payouts are written by
--     trusted server handlers (service_role) after verifying the caller.
-- ============================================================================

create extension if not exists pgcrypto;
create extension if not exists citext;

-- ----------------------------------------------------------------------------
-- Enums
-- ----------------------------------------------------------------------------
create type public.user_role as enum ('student', 'tutor', 'institution_admin', 'finance', 'admin');
create type public.institution_status as enum ('pending', 'active', 'suspended');
create type public.course_status as enum ('draft', 'review', 'published', 'archived');
create type public.offering_status as enum ('draft', 'open', 'closed', 'archived');
create type public.delivery_mode as enum ('self_paced', 'live_cohort', 'hybrid');
create type public.course_level as enum ('beginner', 'intermediate', 'advanced');
create type public.lesson_type as enum ('video', 'reading', 'quiz', 'assignment', 'live');
create type public.submission_type as enum ('text', 'text_link', 'file');
create type public.enrollment_source as enum ('subscription', 'purchase', 'program', 'seat_grant', 'free');
create type public.enrollment_status as enum ('active', 'completed', 'expired', 'revoked');
create type public.submission_status as enum ('submitted', 'graded', 'returned');
create type public.live_provider as enum ('google_meet', 'zoom', 'external');
create type public.billing_interval as enum ('monthly', 'annual');
create type public.subscription_status as enum ('trialing', 'active', 'past_due', 'canceled', 'incomplete');
create type public.payment_provider as enum ('paystack', 'stripe', 'flutterwave');
create type public.order_type as enum ('subscription', 'course', 'program');
create type public.order_status as enum ('pending', 'paid', 'failed', 'refunded', 'partially_refunded');
create type public.payout_status as enum ('scheduled', 'processing', 'paid', 'failed');
create type public.notification_kind as enum ('live', 'grade', 'certificate', 'billing', 'community', 'system');

-- ----------------------------------------------------------------------------
-- Shared helpers
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_user_role() = 'admin', false);
$$;

-- ----------------------------------------------------------------------------
-- Identity & organizations
-- ----------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'New learner',
  email citext not null,
  role public.user_role not null default 'student',
  avatar_url text,
  headline text not null default '',
  location text not null default '',
  bio text not null default '',
  onboarded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

create table public.institutions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  tagline text not null default '',
  description text not null default '',
  logo_url text,
  initials text not null default 'IN',
  accent text not null default '#5B4BFF',
  soft_color text not null default '#ECE9FF',
  revenue_share numeric(4,3) not null default 0.70 check (revenue_share between 0 and 1),
  status public.institution_status not null default 'pending',
  owner_user_id uuid references public.profiles(id) on delete set null,
  joined_at date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger institutions_updated_at before update on public.institutions
for each row execute function public.set_updated_at();

-- Non-tutor staff roles scoped to an institution. Tutors are linked by courses.tutor_id.
create table public.institution_members (
  institution_id uuid not null references public.institutions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  member_role public.user_role not null default 'institution_admin'
    check (member_role in ('institution_admin', 'finance')),
  created_at timestamptz not null default now(),
  primary key (institution_id, user_id)
);

create or replace function public.is_institution_member(target_institution uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_admin()
    or exists (
      select 1 from public.institution_members m
      where m.institution_id = target_institution and m.user_id = auth.uid()
    );
$$;

-- Create a profile row automatically for each Supabase Auth user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, ''), '@', 1)),
    coalesce(new.email, ''),
    coalesce((new.raw_user_meta_data ->> 'role')::public.user_role, 'student'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- Catalog & curriculum
-- ----------------------------------------------------------------------------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  color text not null default '#5B4BFF',
  soft_color text not null default '#ECE9FF',
  position integer not null default 0,
  created_at timestamptz not null default now()
);

-- A course is the reusable content product. Timeframes, price and capacity live
-- on course_offerings so one course can run as self-paced and multiple cohorts.
create table public.courses (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete restrict,
  tutor_id uuid not null references public.profiles(id) on delete restrict,
  category_id uuid references public.categories(id) on delete set null,
  slug text not null unique,
  title text not null,
  subtitle text not null default '',
  description text not null default '',
  level public.course_level not null default 'beginner',
  language text not null default 'English',
  mode public.delivery_mode not null default 'self_paced',
  price_cents integer not null default 4900 check (price_cents >= 0),
  currency char(3) not null default 'USD',
  subscription_included boolean not null default true,
  duration_weeks integer not null default 4 check (duration_weeks > 0),
  hours_per_week integer not null default 3 check (hours_per_week > 0),
  certificate_title text not null default '',
  cover_url text,
  accent text not null default '#5B4BFF',
  outcomes text[] not null default '{}',
  skills text[] not null default '{}',
  status public.course_status not null default 'draft',
  featured boolean not null default false,
  rating numeric(2,1) not null default 0 check (rating between 0 and 5),
  review_count integer not null default 0,
  learner_count integer not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index courses_institution_idx on public.courses(institution_id);
create index courses_tutor_idx on public.courses(tutor_id);
create index courses_status_idx on public.courses(status);
create index courses_category_idx on public.courses(category_id);
create index courses_featured_idx on public.courses(featured) where status = 'published';

create trigger courses_updated_at before update on public.courses
for each row execute function public.set_updated_at();

create or replace function public.can_manage_course(target_course uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_admin()
    or exists (
      select 1 from public.courses c
      where c.id = target_course
        and (
          c.tutor_id = auth.uid()
          or exists (
            select 1 from public.institution_members m
            where m.institution_id = c.institution_id and m.user_id = auth.uid()
          )
        )
    );
$$;

create table public.course_offerings (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text,
  delivery_mode public.delivery_mode not null default 'self_paced',
  start_date date,
  end_date date,
  enrollment_opens_at timestamptz,
  enrollment_deadline timestamptz,
  timezone text not null default 'UTC',
  capacity integer check (capacity is null or capacity > 0),
  price_cents integer not null check (price_cents >= 0),
  currency char(3) not null default 'USD',
  subscription_included boolean not null default true,
  access_days integer check (access_days is null or access_days > 0),
  status public.offering_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date)
);

create index course_offerings_course_idx on public.course_offerings(course_id);
create index course_offerings_status_idx on public.course_offerings(status);

create trigger course_offerings_updated_at before update on public.course_offerings
for each row execute function public.set_updated_at();

create table public.modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  summary text not null default '',
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index modules_course_idx on public.modules(course_id, position);

create trigger modules_updated_at before update on public.modules
for each row execute function public.set_updated_at();

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  type public.lesson_type not null,
  summary text not null default '',
  body text[] not null default '{}',          -- reading paragraphs
  key_points text[] not null default '{}',
  duration_minutes integer not null default 10 check (duration_minutes > 0),
  position integer not null default 0,
  is_preview boolean not null default false,
  video_asset_id text,                         -- Mux / Cloudflare Stream asset id
  video_playback_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index lessons_module_idx on public.lessons(module_id, position);
create index lessons_course_idx on public.lessons(course_id);

create trigger lessons_updated_at before update on public.lessons
for each row execute function public.set_updated_at();

-- Assignments attach to a lesson. Deadlines belong to an offering/cohort so the
-- same assignment can run on different dates for different cohorts.
create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null unique references public.lessons(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  brief text not null,
  points integer not null default 100 check (points > 0),
  submission_type public.submission_type not null default 'text_link',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger assignments_updated_at before update on public.assignments
for each row execute function public.set_updated_at();

create table public.assignment_deadlines (
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  offering_id uuid not null references public.course_offerings(id) on delete cascade,
  due_at timestamptz,
  required_for_certificate boolean not null default true,
  primary key (assignment_id, offering_id)
);

create table public.quizzes (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null unique references public.lessons(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  pass_score integer not null default 70 check (pass_score between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger quizzes_updated_at before update on public.quizzes
for each row execute function public.set_updated_at();

create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  prompt text not null,
  explanation text,
  position integer not null default 0
);

create table public.quiz_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.quiz_questions(id) on delete cascade,
  label text not null,
  is_correct boolean not null default false,
  position integer not null default 0
);

-- Live sessions can be linked to a lesson (type = 'live') and an offering.
create table public.live_sessions (
  id uuid primary key default gen_random_uuid(),
  offering_id uuid not null references public.course_offerings(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete set null,
  title text not null,
  description text not null default '',
  starts_at timestamptz not null,
  duration_minutes integer not null default 60 check (duration_minutes > 0),
  timezone text not null default 'UTC',
  provider public.live_provider not null default 'google_meet',
  join_url text not null,
  calendar_event_id text,
  recording_url text,
  host_user_id uuid references public.profiles(id) on delete set null,
  status text not null default 'scheduled' check (status in ('scheduled', 'live', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index live_sessions_offering_idx on public.live_sessions(offering_id, starts_at);
create index live_sessions_course_idx on public.live_sessions(course_id, starts_at);

create trigger live_sessions_updated_at before update on public.live_sessions
for each row execute function public.set_updated_at();

create table public.live_attendance (
  session_id uuid not null references public.live_sessions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'registered' check (status in ('registered', 'attended', 'absent')),
  joined_at timestamptz,
  left_at timestamptz,
  source text not null default 'manual' check (source in ('manual', 'self_checkin', 'provider_webhook')),
  updated_at timestamptz not null default now(),
  primary key (session_id, user_id)
);

-- ----------------------------------------------------------------------------
-- Programs (specializations / professional certificate bundles)
-- ----------------------------------------------------------------------------
create table public.programs (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete restrict,
  slug text not null unique,
  title text not null,
  subtitle text not null default '',
  description text not null default '',
  level public.course_level not null default 'beginner',
  price_cents integer not null default 0 check (price_cents >= 0),
  currency char(3) not null default 'USD',
  duration_weeks integer not null default 8 check (duration_weeks > 0),
  certificate_title text not null default '',
  cover_url text,
  accent text not null default '#5B4BFF',
  featured boolean not null default false,
  status public.course_status not null default 'draft',
  rating numeric(2,1) not null default 0 check (rating between 0 and 5),
  learner_count integer not null default 0,
  outcomes text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger programs_updated_at before update on public.programs
for each row execute function public.set_updated_at();

create table public.program_courses (
  program_id uuid not null references public.programs(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete restrict,
  position integer not null default 0,
  primary key (program_id, course_id)
);

-- ----------------------------------------------------------------------------
-- Billing
-- ----------------------------------------------------------------------------
create table public.plans (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  tagline text not null default '',
  description text not null default '',
  monthly_price_cents integer not null check (monthly_price_cents >= 0),
  annual_price_cents integer not null check (annual_price_cents >= 0),
  currency char(3) not null default 'USD',
  features text[] not null default '{}',
  includes_live_cohorts boolean not null default false,
  popular boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger plans_updated_at before update on public.plans
for each row execute function public.set_updated_at();

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan_id uuid not null references public.plans(id) on delete restrict,
  billing public.billing_interval not null default 'monthly',
  status public.subscription_status not null default 'incomplete',
  provider public.payment_provider not null,
  provider_subscription_id text,
  provider_customer_id text,
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  canceled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index subscriptions_user_idx on public.subscriptions(user_id);
create unique index subscriptions_provider_sub_idx on public.subscriptions(provider, provider_subscription_id)
  where provider_subscription_id is not null;
-- A learner has at most one live subscription at a time.
create unique index subscriptions_one_active_per_user on public.subscriptions(user_id)
  where status in ('trialing', 'active', 'past_due');

create trigger subscriptions_updated_at before update on public.subscriptions
for each row execute function public.set_updated_at();

-- An order is created before checkout. provider_reference is the checkout/session
-- id; payments are confirmed only from verified provider webhooks.
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete restrict,
  type public.order_type not null,
  status public.order_status not null default 'pending',
  amount_cents integer not null check (amount_cents >= 0),
  currency char(3) not null default 'USD',
  provider public.payment_provider not null,
  provider_reference text,
  plan_id uuid references public.plans(id) on delete set null,
  offering_id uuid references public.course_offerings(id) on delete set null,
  program_id uuid references public.programs(id) on delete set null,
  institution_id uuid references public.institutions(id) on delete set null,
  billing public.billing_interval,
  description text not null default '',
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  refunded_at timestamptz,
  metadata jsonb not null default '{}'::jsonb
);

create index orders_user_idx on public.orders(user_id, created_at desc);
create index orders_institution_idx on public.orders(institution_id, paid_at);
create unique index orders_provider_ref_idx on public.orders(provider, provider_reference)
  where provider_reference is not null;

create table public.payment_events (
  id uuid primary key default gen_random_uuid(),
  provider public.payment_provider not null,
  provider_event_id text not null,
  event_type text not null,
  payload jsonb not null,
  processed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (provider, provider_event_id)
);

create table public.payouts (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete restrict,
  period_start date not null,
  period_end date not null,
  gross_cents integer not null default 0,
  revenue_share numeric(4,3) not null check (revenue_share between 0 and 1),
  amount_cents integer not null default 0,
  currency char(3) not null default 'USD',
  status public.payout_status not null default 'scheduled',
  scheduled_for date not null,
  provider text,
  provider_transfer_id text,
  reference text,
  paid_at timestamptz,
  failure_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (institution_id, period_start, period_end)
);

create index payouts_institution_idx on public.payouts(institution_id, status);

create trigger payouts_updated_at before update on public.payouts
for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Learning records, assessments & certificates
-- ----------------------------------------------------------------------------
create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  offering_id uuid not null references public.course_offerings(id) on delete restrict,
  course_id uuid not null references public.courses(id) on delete restrict,
  source public.enrollment_source not null,
  status public.enrollment_status not null default 'active',
  enrolled_at timestamptz not null default now(),
  completed_at timestamptz,
  expires_at timestamptz,
  last_lesson_id uuid references public.lessons(id) on delete set null,
  unique (user_id, offering_id)
);

create index enrollments_user_idx on public.enrollments(user_id, status);
create index enrollments_course_idx on public.enrollments(course_id);

create table public.lesson_progress (
  enrollment_id uuid not null references public.enrollments(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  status text not null default 'in_progress' check (status in ('in_progress', 'completed')),
  seconds_watched integer not null default 0,
  last_position_seconds integer not null default 0,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (enrollment_id, lesson_id)
);

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  enrollment_id uuid not null references public.enrollments(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  offering_id uuid not null references public.course_offerings(id) on delete restrict,
  text_body text not null default '',
  link_url text,
  file_path text,
  status public.submission_status not null default 'submitted',
  grade numeric(5,2) check (grade is null or (grade >= 0 and grade <= 100)),
  feedback text,
  graded_by uuid references public.profiles(id) on delete set null,
  graded_at timestamptz,
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index submissions_assignment_idx on public.submissions(assignment_id, status);
create index submissions_user_idx on public.submissions(user_id);
create unique index submissions_one_per_enrollment on public.submissions(assignment_id, enrollment_id);

create trigger submissions_updated_at before update on public.submissions
for each row execute function public.set_updated_at();

create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  enrollment_id uuid not null references public.enrollments(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  answers jsonb not null default '{}'::jsonb,
  score integer check (score is null or (score between 0 and 100)),
  passed boolean not null default false,
  started_at timestamptz not null default now(),
  submitted_at timestamptz
);

create index quiz_attempts_enrollment_idx on public.quiz_attempts(enrollment_id, quiz_id);

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  user_id uuid not null references public.profiles(id) on delete restrict,
  institution_id uuid not null references public.institutions(id) on delete restrict,
  course_id uuid references public.courses(id) on delete set null,
  program_id uuid references public.programs(id) on delete set null,
  title text not null,
  recipient_name text not null,
  issued_at timestamptz not null default now(),
  pdf_path text,
  metadata jsonb not null default '{}'::jsonb,
  revoked_at timestamptz,
  check (course_id is not null or program_id is not null)
);

create index certificates_user_idx on public.certificates(user_id);
create index certificates_code_idx on public.certificates(code);

-- ----------------------------------------------------------------------------
-- Community, notifications & audit
-- ----------------------------------------------------------------------------
create table public.community_groups (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  color text not null default '#5B4BFF',
  soft_color text not null default '#ECE9FF',
  created_at timestamptz not null default now()
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  group_id uuid references public.community_groups(id) on delete set null,
  course_id uuid references public.courses(id) on delete set null,
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index posts_feed_idx on public.posts(created_at desc) where deleted_at is null;
create index posts_course_idx on public.posts(course_id, created_at desc);

create trigger posts_updated_at before update on public.posts
for each row execute function public.set_updated_at();

create table public.post_likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table public.post_replies (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 3000),
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index post_replies_post_idx on public.post_replies(post_id, created_at);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind public.notification_kind not null default 'system',
  title text not null,
  body text not null default '',
  data jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index notifications_user_idx on public.notifications(user_id, created_at desc);
create index notifications_unread_idx on public.notifications(user_id) where read_at is null;

create table public.platform_settings (
  key text primary key,
  value jsonb not null,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  diff jsonb not null default '{}'::jsonb,
  ip inet,
  created_at timestamptz not null default now()
);

create index audit_logs_entity_idx on public.audit_logs(entity_type, entity_id, created_at desc);

-- ----------------------------------------------------------------------------
-- Row Level Security
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.institutions enable row level security;
alter table public.institution_members enable row level security;
alter table public.categories enable row level security;
alter table public.courses enable row level security;
alter table public.course_offerings enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.assignments enable row level security;
alter table public.assignment_deadlines enable row level security;
alter table public.quizzes enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_options enable row level security;
alter table public.live_sessions enable row level security;
alter table public.live_attendance enable row level security;
alter table public.programs enable row level security;
alter table public.program_courses enable row level security;
alter table public.plans enable row level security;
alter table public.subscriptions enable row level security;
alter table public.orders enable row level security;
alter table public.payment_events enable row level security;
alter table public.payouts enable row level security;
alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.submissions enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.certificates enable row level security;
alter table public.community_groups enable row level security;
alter table public.posts enable row level security;
alter table public.post_likes enable row level security;
alter table public.post_replies enable row level security;
alter table public.notifications enable row level security;
alter table public.platform_settings enable row level security;
alter table public.audit_logs enable row level security;

-- Profiles: public names/avatars for community; users edit only themselves.
create policy "profiles are readable" on public.profiles for select using (true);
create policy "users insert own profile" on public.profiles for insert with check (id = auth.uid());
create policy "users update own profile" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "admins manage profiles" on public.profiles for all using (public.is_admin()) with check (public.is_admin());

-- Institutions, catalog & curriculum: public reads published content; staff manage.
create policy "active institutions are public" on public.institutions for select using (status = 'active' or public.is_institution_member(id));
create policy "admins manage institutions" on public.institutions for all using (public.is_admin()) with check (public.is_admin());
create policy "institution members update their institution" on public.institutions for update
  using (public.is_institution_member(id)) with check (public.is_institution_member(id));

create policy "members read their institution membership" on public.institution_members for select
  using (user_id = auth.uid() or public.is_institution_member(institution_id));
create policy "admins manage memberships" on public.institution_members for all using (public.is_admin()) with check (public.is_admin());

create policy "categories are public" on public.categories for select using (true);
create policy "admins manage categories" on public.categories for all using (public.is_admin()) with check (public.is_admin());

create policy "published courses are public" on public.courses for select
  using (status = 'published' or public.can_manage_course(id));
create policy "staff insert courses" on public.courses for insert
  with check (public.is_admin() or tutor_id = auth.uid() or public.is_institution_member(institution_id));
create policy "staff update courses" on public.courses for update
  using (public.can_manage_course(id)) with check (public.can_manage_course(id));
create policy "staff delete draft courses" on public.courses for delete
  using (public.is_admin() or (public.can_manage_course(id) and status <> 'published'));

create policy "published offerings are public" on public.course_offerings for select
  using (status = 'open' or public.can_manage_course(course_id));
create policy "staff manage offerings" on public.course_offerings for all
  using (public.can_manage_course(course_id)) with check (public.can_manage_course(course_id));

create policy "modules of published courses are public" on public.modules for select
  using (exists (select 1 from public.courses c where c.id = course_id and (c.status = 'published' or public.can_manage_course(c.id))));
create policy "staff manage modules" on public.modules for all
  using (public.can_manage_course(course_id)) with check (public.can_manage_course(course_id));

create policy "lessons of published courses are public" on public.lessons for select
  using (exists (select 1 from public.courses c where c.id = course_id and (c.status = 'published' or public.can_manage_course(c.id))));
create policy "staff manage lessons" on public.lessons for all
  using (public.can_manage_course(course_id)) with check (public.can_manage_course(course_id));

create policy "assignments of published courses are public" on public.assignments for select
  using (exists (select 1 from public.courses c where c.id = course_id and (c.status = 'published' or public.can_manage_course(c.id))));
create policy "staff manage assignments" on public.assignments for all
  using (public.can_manage_course(course_id)) with check (public.can_manage_course(course_id));

create policy "deadlines of visible offerings are public" on public.assignment_deadlines for select
  using (exists (select 1 from public.course_offerings o where o.id = offering_id and (o.status = 'open' or public.can_manage_course(o.course_id))));
create policy "staff manage deadlines" on public.assignment_deadlines for all
  using (exists (select 1 from public.course_offerings o where o.id = offering_id and public.can_manage_course(o.course_id)))
  with check (exists (select 1 from public.course_offerings o where o.id = offering_id and public.can_manage_course(o.course_id)));

create policy "quizzes of published courses are public" on public.quizzes for select
  using (exists (select 1 from public.courses c where c.id = course_id and (c.status = 'published' or public.can_manage_course(c.id))));
create policy "staff manage quizzes" on public.quizzes for all
  using (public.can_manage_course(course_id)) with check (public.can_manage_course(course_id));

-- Quiz answers are never exposed to learners directly; the app checks answers
-- via a server RPC / server action that grades quiz_attempts.
create policy "staff read quiz questions" on public.quiz_questions for select
  using (exists (select 1 from public.quizzes q where q.id = quiz_id and public.can_manage_course(q.course_id)));
create policy "staff manage quiz questions" on public.quiz_questions for all
  using (exists (select 1 from public.quizzes q where q.id = quiz_id and public.can_manage_course(q.course_id)))
  with check (exists (select 1 from public.quizzes q where q.id = quiz_id and public.can_manage_course(q.course_id)));
create policy "staff read quiz options" on public.quiz_options for select
  using (exists (
    select 1 from public.quiz_questions qq join public.quizzes q on q.id = qq.quiz_id
    where qq.id = question_id and public.can_manage_course(q.course_id)
  ));
create policy "staff manage quiz options" on public.quiz_options for all
  using (exists (
    select 1 from public.quiz_questions qq join public.quizzes q on q.id = qq.quiz_id
    where qq.id = question_id and public.can_manage_course(q.course_id)
  ))
  with check (exists (
    select 1 from public.quiz_questions qq join public.quizzes q on q.id = qq.quiz_id
    where qq.id = question_id and public.can_manage_course(q.course_id)
  ));

create policy "live sessions of open offerings are public" on public.live_sessions for select
  using (exists (select 1 from public.course_offerings o where o.id = offering_id and (o.status = 'open' or public.can_manage_course(o.course_id))));
create policy "staff manage live sessions" on public.live_sessions for all
  using (public.can_manage_course(course_id)) with check (public.can_manage_course(course_id));

create policy "learners see their attendance; staff see all" on public.live_attendance for select
  using (user_id = auth.uid() or exists (select 1 from public.live_sessions s where s.id = session_id and public.can_manage_course(s.course_id)));
create policy "learners check in to themselves" on public.live_attendance for insert with check (user_id = auth.uid());
create policy "learners update own attendance" on public.live_attendance for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "staff manage attendance" on public.live_attendance for all
  using (exists (select 1 from public.live_sessions s where s.id = session_id and public.can_manage_course(s.course_id)))
  with check (exists (select 1 from public.live_sessions s where s.id = session_id and public.can_manage_course(s.course_id)));

create policy "published programs are public" on public.programs for select
  using (status = 'published' or public.is_admin() or public.is_institution_member(institution_id));
create policy "staff manage programs" on public.programs for all
  using (public.is_admin() or public.is_institution_member(institution_id))
  with check (public.is_admin() or public.is_institution_member(institution_id));
create policy "program courses of published programs are public" on public.program_courses for select
  using (exists (select 1 from public.programs p where p.id = program_id and (p.status = 'published' or public.is_admin() or public.is_institution_member(p.institution_id))));
create policy "staff manage program courses" on public.program_courses for all
  using (exists (select 1 from public.programs p where p.id = program_id and (public.is_admin() or public.is_institution_member(p.institution_id))))
  with check (exists (select 1 from public.programs p where p.id = program_id and (public.is_admin() or public.is_institution_member(p.institution_id))));

-- Billing: learners read their own records; admins read all. All writes go
-- through service_role webhook/checkout handlers (no client write policies).
create policy "active plans are public" on public.plans for select using (active or public.is_admin());
create policy "admins manage plans" on public.plans for all using (public.is_admin()) with check (public.is_admin());

create policy "users read own subscriptions" on public.subscriptions for select using (user_id = auth.uid() or public.is_admin());
create policy "users read own orders" on public.orders for select using (user_id = auth.uid() or public.is_admin());
create policy "admins read payment events" on public.payment_events for select using (public.is_admin());
create policy "staff read institution payouts" on public.payouts for select using (public.is_admin() or public.is_institution_member(institution_id));

-- Learning records
create policy "learners read own enrollments; staff read course enrollments" on public.enrollments for select
  using (
    user_id = auth.uid()
    or public.is_admin()
    or exists (select 1 from public.courses c where c.id = course_id and public.can_manage_course(c.id))
  );

create policy "learners read own progress; staff read course progress" on public.lesson_progress for select
  using (
    exists (select 1 from public.enrollments e where e.id = enrollment_id and e.user_id = auth.uid())
    or public.is_admin()
    or exists (
      select 1 from public.enrollments e join public.courses c on c.id = e.course_id
      where e.id = enrollment_id and public.can_manage_course(c.id)
    )
  );
create policy "learners write own progress" on public.lesson_progress for insert
  with check (exists (select 1 from public.enrollments e where e.id = enrollment_id and e.user_id = auth.uid()));
create policy "learners update own progress" on public.lesson_progress for update
  using (exists (select 1 from public.enrollments e where e.id = enrollment_id and e.user_id = auth.uid()))
  with check (exists (select 1 from public.enrollments e where e.id = enrollment_id and e.user_id = auth.uid()));

create policy "learners and graders read submissions" on public.submissions for select
  using (
    user_id = auth.uid()
    or public.is_admin()
    or exists (select 1 from public.courses c where c.id = (select e.course_id from public.enrollments e where e.id = enrollment_id) and public.can_manage_course(c.id))
  );
create policy "learners submit own work" on public.submissions for insert
  with check (user_id = auth.uid() and exists (select 1 from public.enrollments e where e.id = enrollment_id and e.user_id = auth.uid() and e.status = 'active'));
create policy "learners update ungraded own submissions" on public.submissions for update
  using (user_id = auth.uid() and status = 'submitted')
  with check (user_id = auth.uid());
create policy "graders update submissions" on public.submissions for update
  using (
    public.is_admin()
    or exists (select 1 from public.courses c where c.id = (select e.course_id from public.enrollments e where e.id = enrollment_id) and public.can_manage_course(c.id))
  )
  with check (
    public.is_admin()
    or exists (select 1 from public.courses c where c.id = (select e.course_id from public.enrollments e where e.id = enrollment_id) and public.can_manage_course(c.id))
  );

create policy "learners read own quiz attempts; staff read course attempts" on public.quiz_attempts for select
  using (
    user_id = auth.uid()
    or public.is_admin()
    or exists (select 1 from public.courses c where c.id = (select q.course_id from public.quizzes q where q.id = quiz_id) and public.can_manage_course(c.id))
  );
create policy "learners insert own quiz attempts" on public.quiz_attempts for insert
  with check (user_id = auth.uid() and exists (select 1 from public.enrollments e where e.id = enrollment_id and e.user_id = auth.uid()));

-- Certificates are public for verification; issuing is server-side only.
create policy "certificates are publicly verifiable" on public.certificates for select using (revoked_at is null);
create policy "admins read revoked certificates" on public.certificates for select using (public.is_admin());

-- Community
create policy "community groups are public" on public.community_groups for select using (true);
create policy "admins manage community groups" on public.community_groups for all using (public.is_admin()) with check (public.is_admin());

create policy "published posts are public" on public.posts for select using (deleted_at is null or user_id = auth.uid() or public.is_admin());
create policy "users create own posts" on public.posts for insert with check (user_id = auth.uid());
create policy "users edit own posts" on public.posts for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "users delete own posts; admins moderate" on public.posts for delete using (user_id = auth.uid() or public.is_admin());

create policy "post likes are public" on public.post_likes for select using (true);
create policy "users like as themselves" on public.post_likes for insert with check (user_id = auth.uid());
create policy "users remove own likes" on public.post_likes for delete using (user_id = auth.uid());

create policy "replies are public" on public.post_replies for select using (deleted_at is null or user_id = auth.uid() or public.is_admin());
create policy "users create own replies" on public.post_replies for insert with check (user_id = auth.uid());
create policy "users edit own replies" on public.post_replies for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "users delete own replies; admins moderate" on public.post_replies for delete using (user_id = auth.uid() or public.is_admin());

-- Notifications, settings & audit
create policy "users read own notifications" on public.notifications for select using (user_id = auth.uid() or public.is_admin());
create policy "users mark own notifications read" on public.notifications for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "everyone reads safe platform settings" on public.platform_settings for select using (true);
create policy "admins manage settings" on public.platform_settings for all using (public.is_admin()) with check (public.is_admin());

create policy "admins read audit logs" on public.audit_logs for select using (public.is_admin());

-- ----------------------------------------------------------------------------
-- Recommended storage buckets (create via Supabase dashboard / CLI)
--   course-covers (public read, staff write)
--   course-videos (private; playback through Mux / Cloudflare Stream signed URLs)
--   assignment-files (private; signed URLs scoped to owner/grader)
--   certificate-pdfs (private; public verification page issues short-lived URL)
--   avatars (public read, owner write)
-- ============================================================================
