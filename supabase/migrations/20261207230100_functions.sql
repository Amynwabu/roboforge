-- Server-side operations (skill §12, §13, §15, §16, §29).
--
-- Writes to learner records happen only through these functions. They are
-- SECURITY DEFINER and executable only by `service_role`, i.e. by trusted
-- server code that has already authenticated and authorised the actor and
-- passes the actor's id explicitly. Clients cannot call them.

-- ---------------------------------------------------------------------------
-- Access helpers (used by RLS policies; executable by signed-in users)
-- ---------------------------------------------------------------------------

create function public.has_role(p_role public.app_role) returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role = p_role)
$$;

create function public.is_content_staff() returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role in ('curriculum_editor', 'academic_admin', 'platform_admin')
  )
$$;

create function public.is_people_admin() returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role in ('academic_admin', 'platform_admin', 'safeguarding_officer')
  )
$$;

-- True when `p_instructor` teaches a cohort that `p_learner` belongs to.
create function public.instructor_teaches(p_instructor uuid, p_learner uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.cohort_instructors ci
    join public.cohort_learners cl on cl.cohort_id = ci.cohort_id
    join public.user_roles ur on ur.user_id = ci.instructor_id and ur.role = 'instructor'
    where ci.instructor_id = p_instructor and cl.learner_id = p_learner
  )
$$;

-- Whether the signed-in user may read a learner's private records:
-- the learner, an authorised guardian, an assigned instructor, or an admin.
create function public.can_view_learner(p_learner uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select auth.uid() is not null and (
    p_learner = auth.uid()
    or exists (select 1 from public.guardian_links where guardian_id = auth.uid() and learner_id = p_learner)
    or public.instructor_teaches(auth.uid(), p_learner)
    or public.is_people_admin()
  )
$$;

create function public.is_cohort_member(p_cohort uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select exists (select 1 from public.cohort_instructors where cohort_id = p_cohort and instructor_id = auth.uid())
      or exists (select 1 from public.cohort_learners where cohort_id = p_cohort and learner_id = auth.uid())
$$;

-- ---------------------------------------------------------------------------
-- Audit
-- ---------------------------------------------------------------------------

create function public.write_audit(p_actor uuid, p_action text, p_entity text, p_entity_id text, p_details jsonb default '{}'::jsonb)
returns void
language sql security definer set search_path = public, pg_temp
as $$
  insert into public.audit_log (actor_id, action, entity, entity_id, details)
  values (p_actor, p_action, p_entity, p_entity_id, coalesce(p_details, '{}'::jsonb))
$$;

-- ---------------------------------------------------------------------------
-- XP ledger
-- ---------------------------------------------------------------------------

create function public.award_xp(
  p_learner uuid,
  p_event public.xp_event_type,
  p_source text,
  p_verification public.verification_status,
  p_actor uuid,
  p_idempotency_key text default null
) returns public.xp_transactions
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_key text := coalesce(p_idempotency_key, p_learner::text || ':' || p_event::text || ':' || p_source);
  v_version text;
  v_amount int;
  v_tx public.xp_transactions;
begin
  select rs.version, ra.amount into v_version, v_amount
  from public.xp_rule_sets rs
  join public.xp_rule_awards ra on ra.rule_version = rs.version and ra.event_type = p_event
  where rs.is_active;

  if v_version is null then
    raise exception 'No active XP rule for %', p_event using errcode = 'P0001';
  end if;

  insert into public.xp_transactions
    (learner_id, kind, event_type, source_entity, amount, verification, rule_version, idempotency_key, actor_id)
  values
    (p_learner, 'award', p_event, p_source, v_amount, p_verification, v_version, v_key, p_actor)
  on conflict (idempotency_key) do nothing
  returning * into v_tx;

  if v_tx.id is null then
    -- Already awarded: return the original transaction, award nothing.
    select * into v_tx from public.xp_transactions where idempotency_key = v_key;
    if v_tx.learner_id <> p_learner then
      raise exception 'Idempotency key belongs to a different learner' using errcode = 'P0001';
    end if;
    return v_tx;
  end if;

  perform public.write_audit(p_actor, 'xp.award', 'xp_transaction', v_tx.id::text,
    jsonb_build_object('learner', p_learner, 'event', p_event, 'amount', v_amount, 'source', p_source));
  return v_tx;
end
$$;

-- Authorised correction through a compensating transaction; history is kept.
create function public.correct_xp(p_transaction uuid, p_actor uuid, p_reason text)
returns public.xp_transactions
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_orig public.xp_transactions;
  v_tx public.xp_transactions;
begin
  if p_reason is null or length(trim(p_reason)) = 0 then
    raise exception 'A correction needs a reason' using errcode = 'P0001';
  end if;

  select * into v_orig from public.xp_transactions where id = p_transaction and kind = 'award' for update;
  if v_orig.id is null then
    raise exception 'No award transaction %', p_transaction using errcode = 'P0001';
  end if;

  insert into public.xp_transactions
    (learner_id, kind, event_type, source_entity, amount, verification, rule_version,
     idempotency_key, corrects_transaction_id, actor_id, reason)
  values
    (v_orig.learner_id, 'correction', v_orig.event_type, v_orig.source_entity, -v_orig.amount,
     v_orig.verification, v_orig.rule_version, 'correction:' || v_orig.id, v_orig.id, p_actor, p_reason)
  returning * into v_tx;

  perform public.write_audit(p_actor, 'xp.correct', 'xp_transaction', v_orig.id::text,
    jsonb_build_object('correction', v_tx.id, 'reason', p_reason));
  return v_tx;
exception
  when unique_violation then
    raise exception 'Transaction % has already been corrected', p_transaction using errcode = 'P0001';
end
$$;

create function public.learner_xp_total(p_learner uuid) returns int
language sql stable security definer set search_path = public, pg_temp
as $$
  select coalesce(sum(amount), 0)::int from public.xp_transactions where learner_id = p_learner
$$;

-- ---------------------------------------------------------------------------
-- Learning records and evidence release
-- ---------------------------------------------------------------------------

-- Releases a module's clue (and evidence fragment, if any) only when the
-- learner has BOTH completed the module and passed its competency
-- assessment (skill §15). Safe to call repeatedly.
create function public.release_module_evidence(p_learner uuid, p_module text, p_actor uuid)
returns void
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_fragment text;
begin
  if not exists (select 1 from public.module_completions where learner_id = p_learner and module_id = p_module)
     or not exists (select 1 from public.competency_assessments where learner_id = p_learner and module_id = p_module and passed) then
    return;
  end if;

  insert into public.clue_discoveries (learner_id, module_id) values (p_learner, p_module)
  on conflict do nothing;
  perform public.award_xp(p_learner, 'mystery_clue_discovered', 'module:' || p_module, 'automated', p_actor);

  select id into v_fragment from public.evidence_fragments where released_by_module_id = p_module;
  if v_fragment is not null then
    insert into public.fragment_discoveries (learner_id, fragment_id) values (p_learner, v_fragment)
    on conflict do nothing;
  end if;
end
$$;

create function public.record_module_completion(
  p_learner uuid, p_module text, p_actor uuid, p_verification public.verification_status default 'automated'
) returns void
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_missing text;
begin
  select string_agg(mp.prerequisite_id, ', ' order by mp.prerequisite_id) into v_missing
  from public.module_prerequisites mp
  where mp.module_id = p_module
    and not exists (select 1 from public.module_completions mc where mc.learner_id = p_learner and mc.module_id = mp.prerequisite_id);
  if v_missing is not null then
    raise exception 'Prerequisites not completed: %', v_missing using errcode = 'P0001';
  end if;

  insert into public.module_completions (learner_id, module_id, recorded_by) values (p_learner, p_module, p_actor)
  on conflict do nothing;
  perform public.award_xp(p_learner, 'class_completed', 'module:' || p_module, p_verification, p_actor);
  perform public.release_module_evidence(p_learner, p_module, p_actor);
end
$$;

create function public.record_assessment(
  p_learner uuid, p_module text, p_passed boolean, p_assessor uuid, p_verification public.verification_status
) returns void
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if p_verification = 'instructor_verified' and not public.instructor_teaches(p_assessor, p_learner) then
    raise exception 'Assessor does not teach this learner' using errcode = '42501';
  end if;

  insert into public.competency_assessments (learner_id, module_id, passed, assessed_by, verification)
  values (p_learner, p_module, p_passed, p_assessor, p_verification);

  if p_passed then
    perform public.award_xp(p_learner, 'competency_assessment_passed', 'module:' || p_module, p_verification, p_assessor);
    perform public.release_module_evidence(p_learner, p_module, p_assessor);
  end if;
end
$$;

create function public.record_build_completion(p_learner uuid, p_build text, p_validator uuid)
returns void
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_missing text;
begin
  if not public.instructor_teaches(p_validator, p_learner) then
    raise exception 'Validator does not teach this learner' using errcode = '42501';
  end if;

  select string_agg(bp.module_id, ', ' order by bp.module_id) into v_missing
  from public.build_prerequisites bp
  where bp.build_slug = p_build
    and not exists (select 1 from public.module_completions mc where mc.learner_id = p_learner and mc.module_id = bp.module_id);
  if v_missing is not null then
    raise exception 'Prerequisites not completed: %', v_missing using errcode = 'P0001';
  end if;

  insert into public.build_completions (learner_id, build_slug, validated_by) values (p_learner, p_build, p_validator)
  on conflict do nothing;
  perform public.award_xp(p_learner, 'robot_build_completed', 'build:' || p_build, 'instructor_verified', p_validator);
end
$$;

create function public.verify_level(p_learner uuid, p_level text, p_instructor uuid)
returns void
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if not public.instructor_teaches(p_instructor, p_learner) then
    raise exception 'Instructor does not teach this learner' using errcode = '42501';
  end if;
  insert into public.level_verifications (learner_id, level_id, verified_by) values (p_learner, p_level, p_instructor)
  on conflict do nothing;
  perform public.write_audit(p_instructor, 'level.verify', 'learner', p_learner::text, jsonb_build_object('level', p_level));
end
$$;

-- ---------------------------------------------------------------------------
-- Progression and unlocks (mirror src/domain/progression.ts)
-- ---------------------------------------------------------------------------

create function public.learner_meets_level(p_learner uuid, p_level text) returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select
    public.learner_xp_total(p_learner) >= l.xp_threshold
    and not exists (
      select 1 from public.level_required_modules r
      where r.level_id = l.id
        and not exists (select 1 from public.module_completions mc where mc.learner_id = p_learner and mc.module_id = r.module_id))
    and not exists (
      select 1 from public.level_required_builds r
      where r.level_id = l.id
        and not exists (select 1 from public.build_completions bc where bc.learner_id = p_learner and bc.build_slug = r.build_slug))
    and (not l.requires_instructor_verification
         or exists (select 1 from public.level_verifications v where v.learner_id = p_learner and v.level_id = l.id))
  from public.progression_levels l
  where l.id = p_level
$$;

-- Levels are sequential: XP alone never skips an unmet level.
create function public.learner_level(p_learner uuid) returns public.progression_levels
language plpgsql stable security definer set search_path = public, pg_temp
as $$
declare
  v_level public.progression_levels;
  v_reached public.progression_levels;
begin
  for v_level in select * from public.progression_levels order by number loop
    exit when not public.learner_meets_level(p_learner, v_level.id);
    v_reached := v_level;
  end loop;
  if v_reached.id is null then
    select * into v_reached from public.progression_levels order by number limit 1;
  end if;
  return v_reached;
end
$$;

create function public.episode_unlocked(p_learner uuid, p_episode text) returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select
    (e.min_level_id is null
      or (select number from public.learner_level(p_learner)) >=
         (select number from public.progression_levels where id = e.min_level_id))
    and not exists (
      select 1 from public.episode_required_modules r
      where r.episode_id = e.id
        and not exists (select 1 from public.module_completions x where x.learner_id = p_learner and x.module_id = r.module_id))
    and not exists (
      select 1 from public.episode_required_fragments r
      where r.episode_id = e.id
        and not exists (select 1 from public.fragment_discoveries x where x.learner_id = p_learner and x.fragment_id = r.fragment_id))
    and not exists (
      select 1 from public.episode_required_builds r
      where r.episode_id = e.id
        and not exists (select 1 from public.build_completions x where x.learner_id = p_learner and x.build_slug = r.build_slug))
  from public.episodes e
  where e.id = p_episode
$$;

-- Read-only summary for signed-in users who are allowed to see the learner.
create function public.progress_summary(p_learner uuid)
returns table (xp int, level_id text, level_number int, clues int, fragments int)
language plpgsql stable security definer set search_path = public, pg_temp
as $$
begin
  if not public.can_view_learner(p_learner) then
    raise exception 'Not authorised' using errcode = '42501';
  end if;
  return query
    select public.learner_xp_total(p_learner),
           (public.learner_level(p_learner)).id,
           (public.learner_level(p_learner)).number,
           (select count(*)::int from public.clue_discoveries where learner_id = p_learner),
           (select count(*)::int from public.fragment_discoveries where learner_id = p_learner);
end
$$;

-- ---------------------------------------------------------------------------
-- Houses (unlock at Level 2; participation optional — skill §19)
-- ---------------------------------------------------------------------------

create function public.join_house(p_learner uuid, p_house text) returns void
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if (public.learner_level(p_learner)).number < 2 then
    raise exception 'Houses unlock at Level 2' using errcode = 'P0001';
  end if;
  insert into public.house_memberships (learner_id, house_slug) values (p_learner, p_house)
  on conflict (learner_id) do update set house_slug = excluded.house_slug, joined_at = now();
end
$$;

-- ---------------------------------------------------------------------------
-- Taster booking (skill §29)
-- ---------------------------------------------------------------------------

create function public.available_taster_sessions()
returns table (id uuid, track_id text, starts_at timestamptz, duration_minutes int, seats_left int)
language sql stable security definer set search_path = public, pg_temp
as $$
  select s.id, s.track_id, s.starts_at, s.duration_minutes,
         s.capacity - (select count(*)::int from public.taster_bookings b where b.session_id = s.id and b.status = 'confirmed')
  from public.taster_sessions s
  where s.is_open and s.starts_at > now()
  order by s.starts_at
$$;

create function public.book_taster(p_session uuid, p_guardian_name text, p_guardian_email text, p_child_first_name text default null)
returns uuid
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_session public.taster_sessions;
  v_taken int;
  v_id uuid;
begin
  -- Lock the session row so concurrent bookings cannot exceed capacity.
  select * into v_session from public.taster_sessions where id = p_session for update;
  if v_session.id is null or not v_session.is_open or v_session.starts_at <= now() then
    raise exception 'session_unavailable' using errcode = 'P0001';
  end if;

  select count(*) into v_taken from public.taster_bookings where session_id = p_session and status = 'confirmed';
  if v_taken >= v_session.capacity then
    raise exception 'session_full' using errcode = 'P0001';
  end if;

  insert into public.taster_bookings (session_id, guardian_name, guardian_email, child_first_name)
  values (p_session, trim(p_guardian_name), lower(trim(p_guardian_email)), nullif(trim(p_child_first_name), ''))
  returning id into v_id;
  return v_id;
exception
  when unique_violation then
    raise exception 'already_booked' using errcode = 'P0001';
end
$$;

-- ---------------------------------------------------------------------------
-- Execute permissions
-- ---------------------------------------------------------------------------

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on all functions in schema public to service_role;

-- Policy helpers must be callable by everyone that queries a table with RLS;
-- they all return false when nobody is signed in (auth.uid() is null).
grant execute on function
  public.has_role(public.app_role),
  public.is_content_staff(),
  public.is_people_admin(),
  public.can_view_learner(uuid),
  public.is_cohort_member(uuid)
to anon, authenticated;

grant execute on function public.progress_summary(uuid) to authenticated;

grant execute on function public.available_taster_sessions() to anon, authenticated;
