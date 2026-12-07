-- LOCAL DEVELOPMENT FIXTURES — never apply to staging or production.
--
-- Fictional accounts (example.test addresses) so the portals can be built
-- and tested locally. Learners start with NO progress: nothing here
-- fabricates XP, completions or discoveries (skill §15).
-- Applied by `npm run db:reset` unless run with --no-fixtures.

begin;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-000000000001', 'instructor@example.test'),
  ('00000000-0000-4000-8000-000000000002', 'guardian@example.test'),
  ('00000000-0000-4000-8000-000000000003', 'junior.learner@example.test'),
  ('00000000-0000-4000-8000-000000000004', 'senior.learner@example.test'),
  ('00000000-0000-4000-8000-000000000005', 'admin@example.test');

insert into public.profiles (id, display_name) values
  ('00000000-0000-4000-8000-000000000001', 'Demo Instructor'),
  ('00000000-0000-4000-8000-000000000002', 'Demo Parent'),
  ('00000000-0000-4000-8000-000000000003', 'Demo Junior Learner'),
  ('00000000-0000-4000-8000-000000000004', 'Demo Senior Learner'),
  ('00000000-0000-4000-8000-000000000005', 'Demo Platform Admin');

insert into public.user_roles (user_id, role) values
  ('00000000-0000-4000-8000-000000000001', 'instructor'),
  ('00000000-0000-4000-8000-000000000002', 'guardian'),
  ('00000000-0000-4000-8000-000000000003', 'learner'),
  ('00000000-0000-4000-8000-000000000004', 'learner'),
  ('00000000-0000-4000-8000-000000000005', 'platform_admin');

insert into public.learners (id, track_id) values
  ('00000000-0000-4000-8000-000000000003', 'junior'),
  ('00000000-0000-4000-8000-000000000004', 'senior');

insert into public.guardian_links (guardian_id, learner_id, consent_recorded_at) values
  ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000003', now());

insert into public.cohorts (id, name, track_id, season_id, starts_on) values
  ('00000000-0000-4000-8000-0000000000c1', 'Demo Junior Cohort', 'junior', 'the-forge-protocol', current_date),
  ('00000000-0000-4000-8000-0000000000c2', 'Demo Senior Cohort', 'senior', 'the-forge-protocol', current_date);

insert into public.cohort_instructors (cohort_id, instructor_id) values
  ('00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-000000000001');

insert into public.cohort_learners (cohort_id, learner_id) values
  ('00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-000000000003'),
  ('00000000-0000-4000-8000-0000000000c2', '00000000-0000-4000-8000-000000000004');

insert into public.taster_sessions (track_id, starts_at, duration_minutes, capacity) values
  ('junior', date_trunc('day', now()) + interval '7 days 16 hours', 45, 8),
  ('junior', date_trunc('day', now()) + interval '14 days 10 hours', 45, 8),
  ('senior', date_trunc('day', now()) + interval '8 days 17 hours', 60, 10);

commit;
