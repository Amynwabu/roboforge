-- Row-level security (skill §33, §34).
--
-- Every table in `public` has RLS enabled (a test enforces this). Clients
-- (anon / authenticated) get read access filtered by policies and no direct
-- write access, except updating their own display name. All other writes go
-- through the service-role functions in the previous migration.

do $$
declare
  t record;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t.tablename);
  end loop;
end
$$;

revoke all on all tables in schema public from anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
grant update (display_name) on public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- Reference content
-- ---------------------------------------------------------------------------

create policy "public read" on public.academic_domains for select using (true);
create policy "public read" on public.age_tracks for select using (true);
create policy "public read" on public.seasons for select using (true);
create policy "public read" on public.progression_levels for select using (true);
create policy "public read" on public.level_unlocks for select using (true);
create policy "public read" on public.level_required_modules for select using (true);
create policy "public read" on public.level_required_builds for select using (true);
create policy "public read" on public.houses for select using (true);
create policy "public read" on public.xp_rule_sets for select using (true);
create policy "public read" on public.xp_rule_awards for select using (true);
create policy "public read" on public.evidence_fragments for select using (true);

-- Unpublished content is visible only to content staff (skill §36).
create policy "published or staff" on public.curriculum_modules
  for select using (status = 'published' or public.is_content_staff());
create policy "follows module" on public.module_learning_outcomes
  for select using (exists (select 1 from public.curriculum_modules m where m.id = module_id));
create policy "follows module" on public.module_prerequisites
  for select using (exists (select 1 from public.curriculum_modules m where m.id = module_id));

create policy "published or staff" on public.engineering_builds
  for select using (status = 'published' or public.is_content_staff());
create policy "follows build" on public.build_prerequisites
  for select using (exists (select 1 from public.engineering_builds b where b.slug = build_slug));

create policy "published or staff" on public.episodes
  for select using (status = 'published' or public.is_content_staff());
create policy "follows episode" on public.episode_required_modules
  for select using (exists (select 1 from public.episodes e where e.id = episode_id));
create policy "follows episode" on public.episode_required_fragments
  for select using (exists (select 1 from public.episodes e where e.id = episode_id));
create policy "follows episode" on public.episode_required_builds
  for select using (exists (select 1 from public.episodes e where e.id = episode_id));

-- Locked story content: only learners who recovered the fragment (skill §15).
create policy "recovered or staff" on public.evidence_fragment_reveals
  for select using (
    public.is_content_staff()
    or exists (select 1 from public.fragment_discoveries d where d.fragment_id = evidence_fragment_reveals.fragment_id and d.learner_id = auth.uid())
  );

-- ---------------------------------------------------------------------------
-- Identity
-- ---------------------------------------------------------------------------

create policy "self, authorised adults, admins" on public.profiles
  for select using (id = auth.uid() or public.can_view_learner(id) or public.is_people_admin());
create policy "update own name" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "own roles or admin" on public.user_roles
  for select using (user_id = auth.uid() or public.is_people_admin());

create policy "authorised viewers" on public.learners
  for select using (public.can_view_learner(id));

create policy "parties or admin" on public.guardian_links
  for select using (guardian_id = auth.uid() or learner_id = auth.uid() or public.is_people_admin());

create policy "members or admin" on public.cohorts
  for select using (public.is_cohort_member(id) or public.is_people_admin());
create policy "members or admin" on public.cohort_instructors
  for select using (public.is_cohort_member(cohort_id) or public.is_people_admin());
-- Learners do not see classmates; instructors, guardians and admins see who they are responsible for.
create policy "authorised viewers" on public.cohort_learners
  for select using (public.can_view_learner(learner_id));

-- ---------------------------------------------------------------------------
-- Learner records: the learner, authorised guardians, assigned instructors, admins
-- ---------------------------------------------------------------------------

create policy "authorised viewers" on public.module_completions for select using (public.can_view_learner(learner_id));
create policy "authorised viewers" on public.competency_assessments for select using (public.can_view_learner(learner_id));
create policy "authorised viewers" on public.build_completions for select using (public.can_view_learner(learner_id));
create policy "authorised viewers" on public.clue_discoveries for select using (public.can_view_learner(learner_id));
create policy "authorised viewers" on public.fragment_discoveries for select using (public.can_view_learner(learner_id));
create policy "authorised viewers" on public.level_verifications for select using (public.can_view_learner(learner_id));
create policy "authorised viewers" on public.house_memberships for select using (public.can_view_learner(learner_id));
create policy "authorised viewers" on public.xp_transactions for select using (public.can_view_learner(learner_id));

-- ---------------------------------------------------------------------------
-- Taster booking and audit
-- ---------------------------------------------------------------------------

create policy "open upcoming sessions" on public.taster_sessions
  for select using (is_open and starts_at > now());

-- Booking details (parents' personal data) are not readable by children,
-- instructors or the public; only commercial administrators.
create policy "commercial admin" on public.taster_bookings
  for select using (public.has_role('commercial_admin') or public.has_role('platform_admin'));

create policy "platform or safeguarding" on public.audit_log
  for select using (public.has_role('platform_admin') or public.has_role('safeguarding_officer'));
