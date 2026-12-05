-- =====================================================================
-- Informatix Girls platform: database schema, security rules, functions
-- Run this whole file once in Supabase: Dashboard -> SQL Editor -> New query.
-- Then run 0002_storage.sql, then (optionally) seed.sql.
--
-- Security model
--   * Row Level Security (RLS) is on for every table.
--   * Students can only read their own private data (email, answers, ...).
--     Other students' names/avatars/points are exposed ONLY through
--     get_leaderboard(), which never returns emails.
--   * Points, levels, badges, enrolments, completions and certificate
--     decisions can never be written directly by a student. They change
--     only through the SECURITY DEFINER functions below, which re-check
--     the rules (deadlines, lesson order, enrolment, admin rights).
--   * Admins are rows in public.admins, added by hand in SQL. There is no
--     way to sign up as an admin.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Settings (single row)
-- ---------------------------------------------------------------------
create table public.app_settings (
  id                     int primary key default 1 check (id = 1),
  level_medium_points    int not null default 300  check (level_medium_points >= 0),
  level_advanced_points  int not null default 1000 check (level_advanced_points >= 0),
  -- pronoun answers (compared case/space-insensitively) that cannot register
  blocked_pronouns       text[] not null default array['he/him'],
  min_grade              int not null default 6,
  max_grade              int not null default 12,
  consent_form_url       text not null default '',
  updated_at             timestamptz not null default now()
);
insert into public.app_settings (id) values (1);

-- ---------------------------------------------------------------------
-- Admins
-- ---------------------------------------------------------------------
create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  email      text,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------
-- Generic updated_at trigger
-- ---------------------------------------------------------------------
create or replace function public._touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ---------------------------------------------------------------------
-- Student profiles
-- ---------------------------------------------------------------------
create type public.level_t as enum ('beginner', 'medium', 'advanced');

create table public.profiles (
  id                  uuid primary key references auth.users (id) on delete cascade,
  email               text not null,
  first_name          text not null check (char_length(first_name) between 1 and 80),
  last_name           text not null check (char_length(last_name) between 1 and 80),
  nickname            text check (nickname is null or char_length(nickname) <= 40),
  pronouns            text not null check (char_length(pronouns) between 1 and 40),
  city                text not null check (char_length(city) between 1 and 80),
  province            text not null check (char_length(province) between 1 and 40),
  grade               int  not null check (grade between 1 and 13),
  parental_consent    boolean not null check (parental_consent),
  parental_consent_at timestamptz not null default now(),
  signup_answers      jsonb not null default '[]'::jsonb,
  -- must be a file in this student's own folder of the avatars storage bucket
  avatar_url          text check (avatar_url is null or (
                        avatar_url ~* '^https://'
                        and position('/storage/v1/object/public/avatars/' || id::text || '/' in avatar_url) > 0)),
  points              int not null default 0,
  level               public.level_t not null default 'beginner',
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index profiles_points_idx on public.profiles (points desc, created_at);
create trigger profiles_touch before update on public.profiles
  for each row execute function public._touch_updated_at();

-- ---------------------------------------------------------------------
-- Sign-up questions (editable by admins)
-- ---------------------------------------------------------------------
create table public.signup_questions (
  id         uuid primary key default gen_random_uuid(),
  label      text not null check (char_length(label) between 1 and 300),
  help_text  text not null default '',
  kind       text not null check (kind in ('short_text', 'long_text', 'single_choice', 'multi_choice', 'url')),
  options    text[] not null default '{}',
  required   boolean not null default false,
  position   int not null default 0,
  active     boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Notifications
-- ---------------------------------------------------------------------
create table public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  title      text not null,
  body       text not null default '',
  link       text,
  read_at    timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);

create or replace function public._notify(p_user uuid, p_title text, p_body text, p_link text)
returns void language sql security definer set search_path = public as $$
  insert into public.notifications (user_id, title, body, link) values (p_user, p_title, p_body, p_link);
$$;

-- ---------------------------------------------------------------------
-- Events (Attend)
-- ---------------------------------------------------------------------
create table public.events (
  id               uuid primary key default gen_random_uuid(),
  title            text not null,
  description      text not null default '',
  location         text not null default '',
  starts_at        timestamptz not null,
  ends_at          timestamptz,
  organizers       text not null default '',
  organizer_emails text not null default '',
  rsvp_url         text check (rsvp_url is null or rsvp_url ~* '^https://'),
  points           int not null default 0 check (points >= 0),
  image_url        text check (image_url is null or image_url ~* '^https://'),
  recap            text not null default '',
  recap_photos     text[] not null default '{}',
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create trigger events_touch before update on public.events
  for each row execute function public._touch_updated_at();

create table public.event_attendance (
  event_id  uuid not null references public.events (id) on delete cascade,
  user_id   uuid not null references public.profiles (id) on delete cascade,
  marked_at timestamptz not null default now(),
  primary key (event_id, user_id)
);

-- ---------------------------------------------------------------------
-- Problem sets (Practice)
-- ---------------------------------------------------------------------
create table public.problem_sets (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text not null default '',
  deadline    timestamptz not null,
  difficulty  public.level_t not null default 'beginner',
  maker       text not null default '',
  points      int not null default 0 check (points >= 0),
  published   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger problem_sets_touch before update on public.problem_sets
  for each row execute function public._touch_updated_at();

create table public.problems (
  id             uuid primary key default gen_random_uuid(),
  problem_set_id uuid not null references public.problem_sets (id) on delete cascade,
  title          text not null,
  url            text not null check (url ~* '^https://'),
  position       int not null default 0,
  created_at     timestamptz not null default now()
);
create index problems_set_idx on public.problems (problem_set_id, position);

create table public.problem_set_enrollments (
  problem_set_id uuid not null references public.problem_sets (id) on delete cascade,
  user_id        uuid not null references public.profiles (id) on delete cascade,
  joined_at      timestamptz not null default now(),
  completed_at   timestamptz,
  primary key (problem_set_id, user_id)
);

create table public.problem_checks (
  problem_id uuid not null references public.problems (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  checked_at timestamptz not null default now(),
  primary key (problem_id, user_id)
);

-- ---------------------------------------------------------------------
-- Courses (Learn)
-- ---------------------------------------------------------------------
create table public.courses (
  id                 uuid primary key default gen_random_uuid(),
  title              text not null,
  description        text not null default '',
  image_url          text check (image_url is null or image_url ~* '^https://'),
  contest_url        text check (contest_url is null or contest_url ~* '^https://'),
  points_completion  int not null default 0 check (points_completion >= 0),
  points_distinction int not null default 0 check (points_distinction >= 0),
  position           int not null default 0,
  published          boolean not null default true,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create trigger courses_touch before update on public.courses
  for each row execute function public._touch_updated_at();

create table public.lessons (
  id          uuid primary key default gen_random_uuid(),
  course_id   uuid not null references public.courses (id) on delete cascade,
  title       text not null,
  description text not null default '',
  youtube_url text not null check (youtube_url ~* '^https://'),
  problem_url text check (problem_url is null or problem_url ~* '^https://'),
  position    int not null default 0,
  created_at  timestamptz not null default now()
);
create index lessons_course_idx on public.lessons (course_id, position);

create table public.lesson_completions (
  lesson_id    uuid not null references public.lessons (id) on delete cascade,
  user_id      uuid not null references public.profiles (id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (lesson_id, user_id)
);

create table public.course_progress (
  course_id    uuid not null references public.courses (id) on delete cascade,
  user_id      uuid not null references public.profiles (id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (course_id, user_id)
);

create table public.certificate_requests (
  id           uuid primary key default gen_random_uuid(),
  course_id    uuid not null references public.courses (id) on delete cascade,
  user_id      uuid not null references public.profiles (id) on delete cascade,
  status       text not null default 'pending' check (status in ('pending', 'completion', 'distinction', 'rejected')),
  requested_at timestamptz not null default now(),
  reviewed_at  timestamptz,
  reviewed_by  uuid references auth.users (id) on delete set null,
  unique (course_id, user_id)
);

-- ---------------------------------------------------------------------
-- News
-- ---------------------------------------------------------------------
create table public.news_posts (
  id              uuid primary key default gen_random_uuid(),
  title           text not null,
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category        text not null default 'News',
  excerpt         text not null default '',
  body            text not null default '',
  cover_image_url text check (cover_image_url is null or cover_image_url ~* '^https://'),
  published       boolean not null default false,
  published_at    timestamptz not null default now(),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create trigger news_touch before update on public.news_posts
  for each row execute function public._touch_updated_at();

-- ---------------------------------------------------------------------
-- Badges
-- ---------------------------------------------------------------------
create table public.badges (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  description text not null default '',
  icon        text not null default '🏅',
  criteria    text not null default 'manual'
              check (criteria in ('manual', 'points', 'problem_sets_completed', 'courses_completed', 'events_attended', 'distinctions')),
  threshold   int not null default 0 check (threshold >= 0),
  position    int not null default 0,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

create table public.user_badges (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  badge_id   uuid not null references public.badges (id) on delete cascade,
  awarded_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);

-- ---------------------------------------------------------------------
-- Points ledger: the ONLY source of a student's points
-- ---------------------------------------------------------------------
create table public.point_events (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  source_type text not null check (source_type in ('event', 'problem_set', 'course_certificate', 'manual')),
  source_id   uuid,
  points      int not null,
  note        text not null default '',
  created_at  timestamptz not null default now(),
  unique (user_id, source_type, source_id)
);

-- Badge evaluation for one student (internal)
create or replace function public._evaluate_badges(p_user uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_points int; v_sets int; v_courses int; v_events int; v_dist int;
  b record;
begin
  select points into v_points from profiles where id = p_user;
  if not found then return; end if;
  select count(*) into v_sets    from problem_set_enrollments where user_id = p_user and completed_at is not null;
  select count(*) into v_courses from course_progress        where user_id = p_user;
  select count(*) into v_events  from event_attendance       where user_id = p_user;
  select count(*) into v_dist    from certificate_requests   where user_id = p_user and status = 'distinction';

  for b in
    select * from badges
    where active and criteria <> 'manual'
      and not exists (select 1 from user_badges ub where ub.user_id = p_user and ub.badge_id = badges.id)
      and case criteria
            when 'points'                 then v_points  >= threshold
            when 'problem_sets_completed' then v_sets    >= threshold
            when 'courses_completed'      then v_courses >= threshold
            when 'events_attended'        then v_events  >= threshold
            when 'distinctions'           then v_dist    >= threshold
            else false
          end
  loop
    insert into user_badges (user_id, badge_id) values (p_user, b.id) on conflict do nothing;
    perform _notify(p_user, 'New badge: ' || b.icon || ' ' || b.name, b.description, '/profile');
  end loop;
end $$;

-- Recalculate points + level (internal)
create or replace function public._recalc_user(p_user uuid)
returns void language plpgsql security definer set search_path = public as $$
declare s app_settings; v_points int;
begin
  select * into s from app_settings where id = 1;
  select coalesce(sum(points), 0) into v_points from point_events where user_id = p_user;
  update profiles
     set points = v_points,
         level = case
                   when v_points >= s.level_advanced_points then 'advanced'::level_t
                   when v_points >= s.level_medium_points   then 'medium'::level_t
                   else 'beginner'::level_t
                 end
   where id = p_user;
  perform _evaluate_badges(p_user);
end $$;

create or replace function public._point_events_changed()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    perform _recalc_user(old.user_id);
  else
    perform _recalc_user(new.user_id);
  end if;
  return null;
end $$;

create trigger point_events_recalc after insert or update or delete on public.point_events
  for each row execute function public._point_events_changed();

-- =====================================================================
-- Student-callable functions
-- =====================================================================

-- Sign-up: validates eligibility on the server. Returns 'ok' or an error code.
create or replace function public.complete_onboarding(
  p_first_name text, p_last_name text, p_nickname text, p_pronouns text,
  p_city text, p_province text, p_grade int, p_parental_consent boolean,
  p_answers jsonb
) returns text
language plpgsql security definer set search_path = public as $$
declare
  s app_settings;
  v_email text;
  v_snapshot jsonb;
  q record;
  v_ans jsonb;
  v_norm text;
begin
  if auth.uid() is null then return 'not_authenticated'; end if;
  if exists (select 1 from profiles where id = auth.uid()) then return 'already_registered'; end if;
  if exists (select 1 from admins where user_id = auth.uid()) then return 'admin_account'; end if;

  select * into s from app_settings where id = 1;

  if coalesce(trim(p_first_name), '') = '' or coalesce(trim(p_last_name), '') = ''
     or coalesce(trim(p_city), '') = '' or coalesce(trim(p_province), '') = ''
     or coalesce(trim(p_pronouns), '') = '' then
    return 'missing_fields';
  end if;
  if char_length(p_first_name) > 80 or char_length(p_last_name) > 80 or char_length(p_city) > 80
     or char_length(p_province) > 40 or char_length(p_pronouns) > 40
     or char_length(coalesce(p_nickname, '')) > 40 then
    return 'too_long';
  end if;

  if not coalesce(p_parental_consent, false) then return 'consent_required'; end if;
  if p_grade is null or p_grade < s.min_grade or p_grade > s.max_grade then return 'grade_ineligible'; end if;

  v_norm := lower(regexp_replace(p_pronouns, '\s', '', 'g'));
  if v_norm = any (select lower(regexp_replace(x, '\s', '', 'g')) from unnest(s.blocked_pronouns) as x) then
    return 'pronouns_ineligible';
  end if;

  p_answers := coalesce(p_answers, '{}'::jsonb);
  if jsonb_typeof(p_answers) <> 'object' or char_length(p_answers::text) > 20000 then
    return 'invalid_answers';
  end if;

  for q in select * from signup_questions where active and required loop
    v_ans := p_answers -> (q.id::text);
    if v_ans is null
       or (jsonb_typeof(v_ans) = 'string' and trim(v_ans #>> '{}') = '')
       or (jsonb_typeof(v_ans) = 'array' and jsonb_array_length(v_ans) = 0) then
      return 'missing_answers';
    end if;
  end loop;

  select coalesce(jsonb_agg(jsonb_build_object(
           'question_id', q2.id, 'question', q2.label, 'answer', p_answers -> (q2.id::text)
         ) order by q2.position), '[]'::jsonb)
    into v_snapshot
    from signup_questions q2
   where q2.active and p_answers ? (q2.id::text);

  select email into v_email from auth.users where id = auth.uid();

  insert into profiles (id, email, first_name, last_name, nickname, pronouns, city, province,
                        grade, parental_consent, signup_answers)
  values (auth.uid(), coalesce(v_email, ''), trim(p_first_name), trim(p_last_name),
          nullif(trim(coalesce(p_nickname, '')), ''), trim(p_pronouns), trim(p_city), trim(p_province),
          p_grade, true, v_snapshot);

  perform _notify(auth.uid(), 'Welcome to Informatix Girls!',
                  'Start with a course in Learn, or join a problem set in Practice.', '/dashboard');
  perform _evaluate_badges(auth.uid());
  return 'ok';
end $$;

-- Leaderboard: names, avatars and points only. Never emails.
create or replace function public.get_leaderboard(p_limit int default 10)
returns table (rank bigint, display_name text, avatar_url text, points int, level public.level_t, is_me boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null then return; end if;
  if not exists (select 1 from profiles where id = auth.uid()) and not is_admin() then return; end if;
  return query
    with ranked as (
      select rank() over (order by p.points desc) as rnk,
             coalesce(nullif(p.nickname, ''), p.first_name || ' ' || left(p.last_name, 1) || '.') as dname,
             p.avatar_url as av, p.points as pts, p.level as lvl, (p.id = auth.uid()) as me,
             p.created_at
        from profiles p
    )
    select r.rnk, r.dname, r.av, r.pts, r.lvl, r.me
      from ranked r
     where r.rnk <= greatest(1, least(p_limit, 100)) or r.me
     order by r.rnk, r.created_at;
end $$;

-- Practice: "I'm in"
create or replace function public.join_problem_set(p_set uuid)
returns text language plpgsql security definer set search_path = public as $$
declare v_set problem_sets;
begin
  if not exists (select 1 from profiles where id = auth.uid()) then return 'not_a_student'; end if;
  select * into v_set from problem_sets where id = p_set and published;
  if not found then return 'not_found'; end if;
  if v_set.deadline <= now() then return 'deadline_passed'; end if;
  insert into problem_set_enrollments (problem_set_id, user_id) values (p_set, auth.uid())
    on conflict do nothing;
  return 'ok';
end $$;

-- Practice: tick / untick a problem. Awards points when every problem is ticked before the deadline.
create or replace function public.set_problem_check(p_problem uuid, p_checked boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_set problem_sets;
  v_enr problem_set_enrollments;
  v_total int; v_done int;
begin
  if not exists (select 1 from profiles where id = auth.uid()) then
    return jsonb_build_object('error', 'not_a_student');
  end if;
  select ps.* into v_set from problem_sets ps join problems pr on pr.problem_set_id = ps.id
   where pr.id = p_problem and ps.published;
  if not found then return jsonb_build_object('error', 'not_found'); end if;

  select * into v_enr from problem_set_enrollments where problem_set_id = v_set.id and user_id = auth.uid();
  if not found then return jsonb_build_object('error', 'not_enrolled'); end if;
  if v_enr.completed_at is not null then return jsonb_build_object('error', 'already_completed'); end if;
  if v_set.deadline <= now() then return jsonb_build_object('error', 'deadline_passed'); end if;

  if p_checked then
    insert into problem_checks (problem_id, user_id) values (p_problem, auth.uid()) on conflict do nothing;
  else
    delete from problem_checks where problem_id = p_problem and user_id = auth.uid();
  end if;

  select count(*) into v_total from problems where problem_set_id = v_set.id;
  select count(*) into v_done from problem_checks c join problems p on p.id = c.problem_id
   where p.problem_set_id = v_set.id and c.user_id = auth.uid();

  if v_total > 0 and v_done = v_total then
    update problem_set_enrollments set completed_at = now()
     where problem_set_id = v_set.id and user_id = auth.uid();
    insert into point_events (user_id, source_type, source_id, points, note)
      values (auth.uid(), 'problem_set', v_set.id, v_set.points, v_set.title)
      on conflict do nothing;
    perform _recalc_user(auth.uid()); -- badge counts include the new completion
    perform _notify(auth.uid(), 'Problem set complete: ' || v_set.title,
                    'You earned ' || v_set.points || ' points.', '/practice/' || v_set.id);
    return jsonb_build_object('ok', true, 'completed', true, 'done', v_done, 'total', v_total);
  end if;
  return jsonb_build_object('ok', true, 'completed', false, 'done', v_done, 'total', v_total);
end $$;

-- Learn: mark a lesson done. Lessons unlock in order.
create or replace function public.complete_lesson(p_lesson uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_lesson lessons;
  v_course courses;
  v_missing int; v_total int; v_done int;
  v_new boolean := false;
begin
  if not exists (select 1 from profiles where id = auth.uid()) then
    return jsonb_build_object('error', 'not_a_student');
  end if;
  select * into v_lesson from lessons where id = p_lesson;
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  select * into v_course from courses where id = v_lesson.course_id and published;
  if not found then return jsonb_build_object('error', 'not_found'); end if;

  -- every earlier lesson (by position, then created_at, then id) must be done
  select count(*) into v_missing
    from lessons l
   where l.course_id = v_lesson.course_id
     and (l.position, l.created_at, l.id) < (v_lesson.position, v_lesson.created_at, v_lesson.id)
     and not exists (select 1 from lesson_completions lc where lc.lesson_id = l.id and lc.user_id = auth.uid());
  if v_missing > 0 then return jsonb_build_object('error', 'locked'); end if;

  insert into lesson_completions (lesson_id, user_id) values (p_lesson, auth.uid()) on conflict do nothing;

  select count(*) into v_total from lessons where course_id = v_course.id;
  select count(*) into v_done from lesson_completions lc join lessons l on l.id = lc.lesson_id
   where l.course_id = v_course.id and lc.user_id = auth.uid();

  if v_done = v_total then
    insert into course_progress (course_id, user_id) values (v_course.id, auth.uid())
      on conflict do nothing;
    if found then
      v_new := true;
      perform _notify(auth.uid(), 'Course complete: ' || v_course.title,
                      'Your contest invitation is on the course page and in your email.',
                      '/learn/' || v_course.id);
      perform _evaluate_badges(auth.uid());
    end if;
  end if;

  return jsonb_build_object('ok', true, 'course_completed', v_done = v_total,
                            'newly_completed', v_new, 'done', v_done, 'total', v_total);
end $$;

-- Learn: "Done contest" -> pending review
create or replace function public.request_certificate(p_course uuid)
returns text language plpgsql security definer set search_path = public as $$
declare v_status text;
begin
  if not exists (select 1 from course_progress where course_id = p_course and user_id = auth.uid()) then
    return 'course_not_completed';
  end if;
  select status into v_status from certificate_requests where course_id = p_course and user_id = auth.uid();
  if v_status is null then
    insert into certificate_requests (course_id, user_id) values (p_course, auth.uid());
    return 'pending';
  elsif v_status = 'rejected' then
    update certificate_requests set status = 'pending', requested_at = now(), reviewed_at = null, reviewed_by = null
     where course_id = p_course and user_id = auth.uid();
    return 'pending';
  end if;
  return v_status;
end $$;

create or replace function public.mark_notifications_read()
returns void language sql security definer set search_path = public as $$
  update notifications set read_at = now() where user_id = auth.uid() and read_at is null;
$$;

-- =====================================================================
-- Admin-only functions (each checks is_admin())
-- =====================================================================

-- Mark attendance by pasting emails (e.g. a Luma guest export). Awards the event's points.
create or replace function public.admin_mark_attendance(p_event uuid, p_emails text[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_event events; e text; v_user uuid;
  v_marked int := 0; v_not_found text[] := '{}';
begin
  if not is_admin() then raise exception 'forbidden'; end if;
  select * into v_event from events where id = p_event;
  if not found then raise exception 'event not found'; end if;

  foreach e in array coalesce(p_emails, '{}') loop
    e := lower(trim(e));
    continue when e = '';
    select id into v_user from profiles where lower(email) = e;
    if v_user is null then
      v_not_found := v_not_found || e;
      continue;
    end if;
    insert into event_attendance (event_id, user_id) values (p_event, v_user) on conflict do nothing;
    if found then
      v_marked := v_marked + 1;
      insert into point_events (user_id, source_type, source_id, points, note)
        values (v_user, 'event', p_event, v_event.points, v_event.title)
        on conflict do nothing;
      perform _recalc_user(v_user);
      perform _notify(v_user, 'Thanks for attending ' || v_event.title,
                      'You earned ' || v_event.points || ' points.', '/attend');
    end if;
  end loop;
  return jsonb_build_object('marked', v_marked, 'not_found', to_jsonb(v_not_found));
end $$;

create or replace function public.admin_unmark_attendance(p_event uuid, p_user uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'forbidden'; end if;
  delete from event_attendance where event_id = p_event and user_id = p_user;
  delete from point_events where user_id = p_user and source_type = 'event' and source_id = p_event;
  perform _recalc_user(p_user);
end $$;

-- Grant completion / distinction (or reject) a certificate request.
create or replace function public.admin_review_certificate(p_request uuid, p_outcome text)
returns void language plpgsql security definer set search_path = public as $$
declare v_req certificate_requests; v_course courses; v_points int;
begin
  if not is_admin() then raise exception 'forbidden'; end if;
  if p_outcome not in ('completion', 'distinction', 'rejected') then raise exception 'bad outcome'; end if;
  select * into v_req from certificate_requests where id = p_request;
  if not found then raise exception 'request not found'; end if;
  select * into v_course from courses where id = v_req.course_id;

  update certificate_requests set status = p_outcome, reviewed_at = now(), reviewed_by = auth.uid()
   where id = p_request;

  delete from point_events
   where user_id = v_req.user_id and source_type = 'course_certificate' and source_id = v_req.course_id;

  if p_outcome = 'rejected' then
    perform _recalc_user(v_req.user_id);
    perform _notify(v_req.user_id, 'Contest result not confirmed: ' || v_course.title,
                    'We could not confirm a score above 50% this time. Reach out to the organizers if you think this is a mistake.',
                    '/learn/' || v_course.id);
  else
    v_points := case when p_outcome = 'distinction' then v_course.points_distinction else v_course.points_completion end;
    insert into point_events (user_id, source_type, source_id, points, note)
      values (v_req.user_id, 'course_certificate', v_req.course_id, v_points,
              v_course.title || ' (' || p_outcome || ')');
    perform _recalc_user(v_req.user_id);
    perform _notify(v_req.user_id,
                    'Approved: ' || initcap(p_outcome) || ' certificate for ' || v_course.title,
                    'You earned ' || v_points || ' points. Your certificate will be emailed to you within a few weeks.',
                    '/learn/' || v_course.id);
  end if;
end $$;

create or replace function public.admin_award_points(p_user uuid, p_points int, p_note text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'forbidden'; end if;
  insert into point_events (user_id, source_type, source_id, points, note)
    values (p_user, 'manual', null, p_points, coalesce(p_note, ''));
  perform _notify(p_user, case when p_points >= 0 then 'You received ' || p_points || ' points'
                               else 'Points adjusted by ' || p_points end,
                  coalesce(p_note, ''), '/profile');
end $$;

create or replace function public.admin_award_badge(p_user uuid, p_badge uuid)
returns void language plpgsql security definer set search_path = public as $$
declare b badges;
begin
  if not is_admin() then raise exception 'forbidden'; end if;
  select * into b from badges where id = p_badge;
  if not found then raise exception 'badge not found'; end if;
  insert into user_badges (user_id, badge_id) values (p_user, p_badge) on conflict do nothing;
  if found then
    perform _notify(p_user, 'New badge: ' || b.icon || ' ' || b.name, b.description, '/profile');
  end if;
end $$;

-- After badges or level thresholds change: recompute everyone.
create or replace function public.admin_recalculate_all()
returns int language plpgsql security definer set search_path = public as $$
declare r record; n int := 0;
begin
  if not is_admin() then raise exception 'forbidden'; end if;
  for r in select id from profiles loop
    perform _recalc_user(r.id);
    n := n + 1;
  end loop;
  return n;
end $$;

-- =====================================================================
-- Row Level Security
-- =====================================================================
alter table public.app_settings            enable row level security;
alter table public.admins                  enable row level security;
alter table public.profiles                enable row level security;
alter table public.signup_questions        enable row level security;
alter table public.notifications           enable row level security;
alter table public.events                  enable row level security;
alter table public.event_attendance        enable row level security;
alter table public.problem_sets            enable row level security;
alter table public.problems                enable row level security;
alter table public.problem_set_enrollments enable row level security;
alter table public.problem_checks          enable row level security;
alter table public.courses                 enable row level security;
alter table public.lessons                 enable row level security;
alter table public.lesson_completions      enable row level security;
alter table public.course_progress         enable row level security;
alter table public.certificate_requests    enable row level security;
alter table public.news_posts              enable row level security;
alter table public.badges                  enable row level security;
alter table public.user_badges             enable row level security;
alter table public.point_events            enable row level security;

-- Nothing is readable or writable while logged out.
revoke all on all tables in schema public from anon;

-- settings: any signed-in user reads (sign-up form needs it); admins update
create policy settings_read  on public.app_settings for select to authenticated using (true);
create policy settings_write on public.app_settings for update to authenticated using (is_admin()) with check (is_admin());

-- admins: an admin can see the admin list; changes happen in SQL only
create policy admins_read on public.admins for select to authenticated using (is_admin() or user_id = auth.uid());
revoke insert, update, delete on public.admins from authenticated;

-- profiles: own row or admin. Students may only change nickname + avatar.
create policy profiles_read   on public.profiles for select to authenticated using (id = auth.uid() or is_admin());
create policy profiles_update on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_delete on public.profiles for delete to authenticated using (is_admin());
revoke insert, update on public.profiles from authenticated;
grant update (nickname, avatar_url) on public.profiles to authenticated;

-- sign-up questions
create policy sq_read  on public.signup_questions for select to authenticated using (active or is_admin());
create policy sq_admin on public.signup_questions for all    to authenticated using (is_admin()) with check (is_admin());

-- notifications: own only; students can only mark read
create policy notif_read   on public.notifications for select to authenticated using (user_id = auth.uid());
create policy notif_update on public.notifications for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke insert, update, delete on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;

-- events: visible until one month after they end
create policy events_read on public.events for select to authenticated
  using (is_admin() or (exists (select 1 from profiles where id = auth.uid())
                        and coalesce(ends_at, starts_at) > now() - interval '1 month'));
create policy events_admin on public.events for all to authenticated using (is_admin()) with check (is_admin());

create policy attendance_read on public.event_attendance for select to authenticated using (user_id = auth.uid() or is_admin());
revoke insert, update, delete on public.event_attendance from authenticated;

-- practice
create policy ps_read  on public.problem_sets for select to authenticated
  using (is_admin() or (published and exists (select 1 from profiles where id = auth.uid())));
create policy ps_admin on public.problem_sets for all to authenticated using (is_admin()) with check (is_admin());

create policy problems_read on public.problems for select to authenticated
  using (is_admin() or exists (select 1 from problem_sets ps where ps.id = problem_set_id and ps.published
                               and exists (select 1 from profiles where id = auth.uid())));
create policy problems_admin on public.problems for all to authenticated using (is_admin()) with check (is_admin());

create policy pse_read on public.problem_set_enrollments for select to authenticated using (user_id = auth.uid() or is_admin());
revoke insert, update, delete on public.problem_set_enrollments from authenticated;
create policy pc_read on public.problem_checks for select to authenticated using (user_id = auth.uid() or is_admin());
revoke insert, update, delete on public.problem_checks from authenticated;

-- learn
create policy courses_read on public.courses for select to authenticated
  using (is_admin() or (published and exists (select 1 from profiles where id = auth.uid())));
create policy courses_admin on public.courses for all to authenticated using (is_admin()) with check (is_admin());

create policy lessons_read on public.lessons for select to authenticated
  using (is_admin() or exists (select 1 from courses c where c.id = course_id and c.published
                               and exists (select 1 from profiles where id = auth.uid())));
create policy lessons_admin on public.lessons for all to authenticated using (is_admin()) with check (is_admin());

create policy lc_read on public.lesson_completions for select to authenticated using (user_id = auth.uid() or is_admin());
revoke insert, update, delete on public.lesson_completions from authenticated;
create policy cp_read on public.course_progress for select to authenticated using (user_id = auth.uid() or is_admin());
revoke insert, update, delete on public.course_progress from authenticated;
create policy cr_read on public.certificate_requests for select to authenticated using (user_id = auth.uid() or is_admin());
revoke insert, update, delete on public.certificate_requests from authenticated;

-- news
create policy news_read on public.news_posts for select to authenticated
  using (is_admin() or (published and published_at <= now() and exists (select 1 from profiles where id = auth.uid())));
create policy news_admin on public.news_posts for all to authenticated using (is_admin()) with check (is_admin());

-- badges: catalogue readable by students (to show what can be unlocked)
create policy badges_read on public.badges for select to authenticated using (active or is_admin());
create policy badges_admin on public.badges for all to authenticated using (is_admin()) with check (is_admin());
create policy ub_read on public.user_badges for select to authenticated using (user_id = auth.uid() or is_admin());
create policy ub_admin_delete on public.user_badges for delete to authenticated using (is_admin());
revoke insert, update on public.user_badges from authenticated;

-- points ledger
create policy pe_read on public.point_events for select to authenticated using (user_id = auth.uid() or is_admin());
create policy pe_admin_delete on public.point_events for delete to authenticated using (is_admin());
revoke insert, update on public.point_events from authenticated;

-- =====================================================================
-- Function permissions: nobody logged out; internal helpers (_name) for nobody.
-- =====================================================================
do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as sig, p.proname
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public'
  loop
    execute format('revoke all on function %s from public, anon', f.sig);
    if left(f.proname, 1) = '_' then
      execute format('revoke all on function %s from authenticated', f.sig);
    else
      execute format('grant execute on function %s to authenticated', f.sig);
    end if;
  end loop;
end $$;
