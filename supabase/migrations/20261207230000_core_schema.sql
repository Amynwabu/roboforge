-- RoboForgeLab core schema (skill §32).
--
-- Content tables hold versioned curriculum and story data seeded from
-- src/content. Learner records are written only through server-side
-- functions (see the next migration); clients never insert XP, completions
-- or discoveries directly.

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------

create type public.publication_status as enum ('draft', 'in_review', 'approved', 'published', 'archived');

create type public.app_role as enum (
  'learner',
  'guardian',
  'instructor',
  'curriculum_editor',
  'academic_admin',
  'commercial_admin',
  'safeguarding_officer',
  'platform_admin'
);

create type public.xp_event_type as enum (
  'class_completed',
  'competency_assessment_passed',
  'mystery_clue_discovered',
  'robot_build_completed',
  'house_challenge_completed',
  'research_project_completed'
);

create type public.xp_transaction_kind as enum ('award', 'correction');
create type public.verification_status as enum ('automated', 'instructor_verified');

-- Slug and version formats shared with the Zod schemas.
create domain public.slug as text check (value ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
create domain public.semver as text check (value ~ '^\d+\.\d+\.\d+$');

-- ---------------------------------------------------------------------------
-- Academic reference data
-- ---------------------------------------------------------------------------

create table public.academic_domains (
  id text primary key check (id in ('robotics', 'ai', 'ml', 'cv', 'programming', 'research')),
  slug public.slug not null unique,
  name text not null,
  short_name text not null,
  summary text not null
);

create table public.age_tracks (
  id text primary key check (id in ('junior', 'senior')),
  name text not null,
  age_min int not null check (age_min > 0),
  age_max int not null,
  session_minutes int not null check (session_minutes > 0),
  cohort_min int not null check (cohort_min > 0),
  cohort_max int not null,
  check (age_max >= age_min),
  check (cohort_max >= cohort_min)
);

create table public.seasons (
  id public.slug primary key,
  number int not null unique check (number > 0),
  title text not null,
  central_system text not null,
  case_id text not null unique,
  premise text not null,
  content_version public.semver not null
);

create table public.curriculum_modules (
  id text primary key check (id ~ '^mod-\d{2}$'),
  number int not null unique check (number between 1 and 99),
  slug public.slug not null unique,
  title text not null,
  domain_id text not null references public.academic_domains (id),
  provisional boolean not null default true,
  summary text not null,
  junior_variant text not null,
  senior_variant text not null,
  -- Every module carries one unique supporting clue (skill §15).
  clue text not null unique,
  status public.publication_status not null default 'draft',
  content_version public.semver not null
);
create index on public.curriculum_modules (domain_id);

create table public.module_learning_outcomes (
  module_id text not null references public.curriculum_modules (id) on delete cascade,
  position int not null,
  outcome text not null,
  primary key (module_id, position)
);

create table public.module_prerequisites (
  module_id text not null references public.curriculum_modules (id) on delete cascade,
  prerequisite_id text not null references public.curriculum_modules (id),
  primary key (module_id, prerequisite_id),
  check (module_id <> prerequisite_id)
);

create table public.evidence_fragments (
  id public.slug primary key,
  season_id public.slug not null references public.seasons (id),
  position int not null check (position between 1 and 6),
  title text not null,
  domain_id text not null references public.academic_domains (id),
  -- The module whose verified learning outcome releases this fragment.
  released_by_module_id text not null unique references public.curriculum_modules (id),
  unique (season_id, position)
);

-- Locked story content kept apart from fragment metadata so that row-level
-- security can release it only to learners who recovered the fragment.
create table public.evidence_fragment_reveals (
  fragment_id public.slug primary key references public.evidence_fragments (id) on delete cascade,
  reveal_text text not null
);

create table public.progression_levels (
  id text primary key check (id in ('explorer', 'builder', 'inventor', 'engineer', 'innovator', 'researcher')),
  number int not null unique check (number between 1 and 6),
  name text not null,
  xp_threshold int not null unique check (xp_threshold >= 0),
  summary text not null,
  mystery_hook text not null,
  requires_instructor_verification boolean not null
);

create table public.level_unlocks (
  level_id text not null references public.progression_levels (id) on delete cascade,
  position int not null,
  label text not null,
  primary key (level_id, position)
);

create table public.engineering_builds (
  slug public.slug primary key,
  position int not null unique check (position > 0),
  title text not null,
  focus text not null,
  narrative_outcome text not null,
  brief text not null,
  simulation_alternative text not null,
  status public.publication_status not null default 'draft',
  content_version public.semver not null
);

create table public.build_prerequisites (
  build_slug public.slug not null references public.engineering_builds (slug) on delete cascade,
  module_id text not null references public.curriculum_modules (id),
  primary key (build_slug, module_id)
);

create table public.level_required_modules (
  level_id text not null references public.progression_levels (id) on delete cascade,
  module_id text not null references public.curriculum_modules (id),
  primary key (level_id, module_id)
);

create table public.level_required_builds (
  level_id text not null references public.progression_levels (id) on delete cascade,
  build_slug public.slug not null references public.engineering_builds (slug),
  primary key (level_id, build_slug)
);

create table public.episodes (
  id public.slug primary key,
  season_id public.slug not null references public.seasons (id),
  number int not null check (number > 0),
  title text not null,
  synopsis text not null,
  learning_objective text not null,
  is_finale boolean not null default false,
  min_level_id text references public.progression_levels (id),
  status public.publication_status not null default 'draft',
  content_version public.semver not null,
  unique (season_id, number)
);
-- One finale per season.
create unique index episodes_one_finale_per_season on public.episodes (season_id) where is_finale;

create table public.episode_required_modules (
  episode_id public.slug not null references public.episodes (id) on delete cascade,
  module_id text not null references public.curriculum_modules (id),
  primary key (episode_id, module_id)
);

create table public.episode_required_fragments (
  episode_id public.slug not null references public.episodes (id) on delete cascade,
  fragment_id public.slug not null references public.evidence_fragments (id),
  primary key (episode_id, fragment_id)
);

create table public.episode_required_builds (
  episode_id public.slug not null references public.episodes (id) on delete cascade,
  build_slug public.slug not null references public.engineering_builds (slug),
  primary key (episode_id, build_slug)
);

create table public.houses (
  slug public.slug primary key,
  name text not null unique,
  strengths text not null,
  monogram char(1) not null unique
);

-- Versioned XP rules (skill §12). Exactly one active rule set.
create table public.xp_rule_sets (
  version public.semver primary key,
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index xp_rule_sets_single_active on public.xp_rule_sets (is_active) where is_active;

create table public.xp_rule_awards (
  rule_version public.semver not null references public.xp_rule_sets (version) on delete cascade,
  event_type public.xp_event_type not null,
  amount int not null check (amount > 0),
  label text not null,
  primary key (rule_version, event_type)
);

-- ---------------------------------------------------------------------------
-- Identity and access (skill §33)
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (length(display_name) between 1 and 80),
  created_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.app_role not null,
  granted_at timestamptz not null default now(),
  primary key (user_id, role)
);

-- Deliberately minimal: no date of birth, school or location (ICO Children's Code).
create table public.learners (
  id uuid primary key references public.profiles (id) on delete cascade,
  track_id text not null references public.age_tracks (id),
  created_at timestamptz not null default now()
);

create table public.guardian_links (
  guardian_id uuid not null references public.profiles (id) on delete cascade,
  learner_id uuid not null references public.learners (id) on delete cascade,
  relationship text not null default 'parent',
  consent_recorded_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (guardian_id, learner_id),
  check (guardian_id <> learner_id)
);
create index on public.guardian_links (learner_id);

create table public.cohorts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  track_id text not null references public.age_tracks (id),
  season_id public.slug not null references public.seasons (id),
  starts_on date,
  created_at timestamptz not null default now()
);

create table public.cohort_instructors (
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  instructor_id uuid not null references public.profiles (id) on delete cascade,
  primary key (cohort_id, instructor_id)
);
create index on public.cohort_instructors (instructor_id);

create table public.cohort_learners (
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  learner_id uuid not null references public.learners (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (cohort_id, learner_id)
);
create index on public.cohort_learners (learner_id);

-- ---------------------------------------------------------------------------
-- Learner progress (written only through server-side functions)
-- ---------------------------------------------------------------------------

create table public.module_completions (
  learner_id uuid not null references public.learners (id) on delete cascade,
  module_id text not null references public.curriculum_modules (id),
  completed_at timestamptz not null default now(),
  recorded_by uuid references public.profiles (id),
  primary key (learner_id, module_id)
);

create table public.competency_assessments (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid not null references public.learners (id) on delete cascade,
  module_id text not null references public.curriculum_modules (id),
  passed boolean not null,
  assessed_by uuid references public.profiles (id),
  verification public.verification_status not null,
  assessed_at timestamptz not null default now()
);
create index on public.competency_assessments (learner_id, module_id);

create table public.build_completions (
  learner_id uuid not null references public.learners (id) on delete cascade,
  build_slug public.slug not null references public.engineering_builds (slug),
  validated_by uuid not null references public.profiles (id),
  completed_at timestamptz not null default now(),
  primary key (learner_id, build_slug)
);

-- Clue and evidence discoveries are recorded independently of XP (skill §15).
create table public.clue_discoveries (
  learner_id uuid not null references public.learners (id) on delete cascade,
  module_id text not null references public.curriculum_modules (id),
  discovered_at timestamptz not null default now(),
  primary key (learner_id, module_id)
);

create table public.fragment_discoveries (
  learner_id uuid not null references public.learners (id) on delete cascade,
  fragment_id public.slug not null references public.evidence_fragments (id),
  discovered_at timestamptz not null default now(),
  primary key (learner_id, fragment_id)
);

create table public.level_verifications (
  learner_id uuid not null references public.learners (id) on delete cascade,
  level_id text not null references public.progression_levels (id),
  verified_by uuid not null references public.profiles (id),
  verified_at timestamptz not null default now(),
  primary key (learner_id, level_id)
);

create table public.house_memberships (
  learner_id uuid primary key references public.learners (id) on delete cascade,
  house_slug public.slug not null references public.houses (slug),
  joined_at timestamptz not null default now()
);

-- Append-only XP ledger (skill §12).
create table public.xp_transactions (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid not null references public.learners (id) on delete cascade,
  kind public.xp_transaction_kind not null,
  event_type public.xp_event_type not null,
  source_entity text not null,
  amount int not null,
  awarded_at timestamptz not null default now(),
  verification public.verification_status not null,
  rule_version public.semver not null references public.xp_rule_sets (version),
  idempotency_key text not null unique,
  corrects_transaction_id uuid unique references public.xp_transactions (id),
  actor_id uuid references public.profiles (id),
  reason text,
  check (
    (kind = 'award' and amount > 0 and corrects_transaction_id is null)
    or (kind = 'correction' and amount < 0 and corrects_transaction_id is not null and length(trim(reason)) > 0)
  )
);
create index on public.xp_transactions (learner_id);

-- ---------------------------------------------------------------------------
-- Taster booking (skill §29)
-- ---------------------------------------------------------------------------

create table public.taster_sessions (
  id uuid primary key default gen_random_uuid(),
  track_id text not null references public.age_tracks (id),
  starts_at timestamptz not null,
  duration_minutes int not null check (duration_minutes > 0),
  capacity int not null check (capacity > 0),
  is_open boolean not null default true,
  created_at timestamptz not null default now()
);
create index on public.taster_sessions (starts_at);

-- Minimum information only: a parent's name and email, and optionally the
-- child's first name. No child surname, date of birth or school.
create table public.taster_bookings (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.taster_sessions (id) on delete restrict,
  guardian_name text not null check (length(trim(guardian_name)) between 1 and 120),
  guardian_email text not null check (guardian_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  child_first_name text check (child_first_name is null or length(trim(child_first_name)) between 1 and 60),
  status text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  created_at timestamptz not null default now()
);
-- Prevents double booking of the same session by the same email address.
create unique index taster_bookings_no_double_booking
  on public.taster_bookings (session_id, lower(guardian_email))
  where status = 'confirmed';

-- ---------------------------------------------------------------------------
-- Audit trail (skill §28)
-- ---------------------------------------------------------------------------

create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,
  entity text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index on public.audit_log (entity, entity_id);
