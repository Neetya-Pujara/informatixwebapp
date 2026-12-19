-- =====================================================================
-- Landing page content that admins can edit (run after 0001, 0002, seed).
-- It only ADDS tables and functions; existing users and data are untouched.
--
-- Security model (same rules as 0001)
--   * RLS is on for every new table. Logged-out visitors cannot read any
--     table directly.
--   * The public landing page reads everything through ONE function,
--     get_landing(), which returns only published text, visible cards,
--     visible partners, visible FAQs and the public contact email. It
--     never returns drafts, version history, student data or emails of
--     anyone.
--   * Only admins (rows in public.admins) can read drafts or change
--     anything. Publishing and restoring go through admin_* functions
--     that check is_admin() again.
-- =====================================================================

-- Public contact email shown on the website (footer, Volunteer and Support pop-ups)
alter table public.app_settings
  add column if not exists contact_email text not null default 'informatixgirls@gmail.com'
  check (contact_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$');

-- Image links: an uploaded file (https://...) or one of the site's own images (/images/...)
create or replace function public._is_image_ref(v text)
returns boolean language sql immutable as $$
  select v is null or v ~* '^https://' or v ~* '^/images/[a-z0-9._-]+\.(png|jpe?g|webp|gif)$';
$$;

-- ---------------------------------------------------------------------
-- Editable landing text (one row). Admins edit `draft`; visitors see
-- `published`. Both are JSON objects; any key missing falls back to the
-- default text in the website code (content/landing.ts).
-- ---------------------------------------------------------------------
create table public.site_content (
  id           int primary key default 1 check (id = 1),
  draft        jsonb not null default '{}'::jsonb check (jsonb_typeof(draft) = 'object'),
  published    jsonb not null default '{}'::jsonb check (jsonb_typeof(published) = 'object'),
  published_at timestamptz,
  published_by text,
  updated_at   timestamptz not null default now()
);
insert into public.site_content (id) values (1) on conflict do nothing;
create trigger site_content_touch before update on public.site_content
  for each row execute function public._touch_updated_at();

create table public.site_content_versions (
  id           bigint generated always as identity primary key,
  content      jsonb not null,
  published_at timestamptz not null default now(),
  published_by text
);

-- ---------------------------------------------------------------------
-- News and past-event cards on the landing page
-- ---------------------------------------------------------------------
create table public.landing_cards (
  id          uuid primary key default gen_random_uuid(),
  kind        text not null check (kind in ('news', 'event')),
  tag         text not null default '',
  date_label  text not null default '',
  title       text not null check (length(title) between 1 and 200),
  summary     text not null default '',
  body        text not null default '',
  cta_label   text not null default '',
  link_url    text check (link_url is null or link_url ~* '^https://'),
  image_url   text check (public._is_image_ref(image_url)),
  image_alt   text not null default '',
  youtube_url text check (youtube_url is null or youtube_url ~* '^https://(www\.|m\.)?(youtube\.com|youtu\.be)/'),
  photos      text[] not null default '{}',
  visible     boolean not null default true,
  position    int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger landing_cards_touch before update on public.landing_cards
  for each row execute function public._touch_updated_at();

-- every extra photo must be an uploaded https link
create or replace function public._check_card_photos()
returns trigger language plpgsql as $$
begin
  if exists (select 1 from unnest(new.photos) p where not public._is_image_ref(p)) then
    raise exception 'photo links must start with https://' using errcode = '23514';
  end if;
  return new;
end $$;
create trigger landing_cards_photos before insert or update on public.landing_cards
  for each row execute function public._check_card_photos();

-- ---------------------------------------------------------------------
-- Partners & sponsors, FAQ
-- ---------------------------------------------------------------------
create table public.partners (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (length(name) between 1 and 150),
  description text not null default '',
  logo_url    text check (public._is_image_ref(logo_url)),
  website_url text check (website_url is null or website_url ~* '^https://'),
  visible     boolean not null default true,
  position    int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger partners_touch before update on public.partners
  for each row execute function public._touch_updated_at();

create table public.faqs (
  id         uuid primary key default gen_random_uuid(),
  question   text not null check (length(question) between 1 and 300),
  answer     text not null default '',
  visible    boolean not null default true,
  position   int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger faqs_touch before update on public.faqs
  for each row execute function public._touch_updated_at();

-- ---------------------------------------------------------------------
-- Row Level Security: admins only. The public reads via get_landing().
-- ---------------------------------------------------------------------
alter table public.site_content          enable row level security;
alter table public.site_content_versions enable row level security;
alter table public.landing_cards         enable row level security;
alter table public.partners              enable row level security;
alter table public.faqs                  enable row level security;

revoke all on public.site_content, public.site_content_versions, public.landing_cards,
              public.partners, public.faqs from anon;

-- Admins edit the draft only; `published` changes through admin_publish_landing().
create policy site_content_admin_read on public.site_content for select to authenticated using (is_admin());
create policy site_content_admin_update on public.site_content for update to authenticated using (is_admin()) with check (is_admin());
revoke insert, delete, update on public.site_content from authenticated;
grant update (draft) on public.site_content to authenticated;

create policy versions_admin_read on public.site_content_versions for select to authenticated using (is_admin());
revoke insert, update, delete on public.site_content_versions from authenticated;

create policy cards_admin    on public.landing_cards for all to authenticated using (is_admin()) with check (is_admin());
create policy partners_admin on public.partners      for all to authenticated using (is_admin()) with check (is_admin());
create policy faqs_admin     on public.faqs          for all to authenticated using (is_admin()) with check (is_admin());

-- ---------------------------------------------------------------------
-- Functions
-- ---------------------------------------------------------------------

-- Everything the public landing page needs, published content only.
create or replace function public.get_landing()
returns jsonb
language sql stable security definer set search_path = public
as $$
  select jsonb_build_object(
    'content', (select published from site_content where id = 1),
    'contact_email', (select contact_email from app_settings where id = 1),
    'consent_form_url', (select nullif(consent_form_url, '') from app_settings where id = 1),
    'cards', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', id, 'kind', kind, 'tag', tag, 'date_label', date_label, 'title', title,
               'summary', summary, 'cta_label', cta_label, 'link_url', link_url,
               'image_url', image_url, 'image_alt', image_alt, 'youtube_url', youtube_url,
               'has_details', (body <> '' or cardinality(photos) > 0))
             order by position, created_at)
        from landing_cards where visible), '[]'::jsonb),
    'partners', coalesce((
      select jsonb_agg(jsonb_build_object('id', id, 'name', name, 'description', description,
                                          'logo_url', logo_url, 'website_url', website_url)
             order by position, created_at)
        from partners where visible), '[]'::jsonb),
    'faqs', coalesce((
      select jsonb_agg(jsonb_build_object('id', id, 'question', question, 'answer', answer)
             order by position, created_at)
        from faqs where visible), '[]'::jsonb)
  );
$$;

-- One visible card with its full text and photos (for its own page).
create or replace function public.get_landing_card(p_id uuid)
returns jsonb
language sql stable security definer set search_path = public
as $$
  select jsonb_build_object(
           'id', id, 'kind', kind, 'tag', tag, 'date_label', date_label, 'title', title,
           'summary', summary, 'body', body, 'cta_label', cta_label, 'link_url', link_url,
           'image_url', image_url, 'image_alt', image_alt, 'youtube_url', youtube_url, 'photos', photos)
    from landing_cards where id = p_id and visible;
$$;

create or replace function public.admin_publish_landing()
returns void
language plpgsql security definer set search_path = public
as $$
declare who text;
begin
  if not is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  select email into who from admins where user_id = auth.uid();
  update site_content
     set published = draft, published_at = now(), published_by = who
   where id = 1;
  insert into site_content_versions (content, published_by)
    select draft, who from site_content where id = 1;
  -- keep the 50 most recent versions
  delete from site_content_versions
   where id not in (select id from site_content_versions order by id desc limit 50);
end $$;

-- Copy an old published version into the draft (the admin then publishes it).
create or replace function public.admin_restore_landing_version(p_id bigint)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if not is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  if not exists (select 1 from site_content_versions where id = p_id) then
    raise exception 'version not found' using errcode = 'P0002';
  end if;
  update site_content set draft = (select content from site_content_versions where id = p_id) where id = 1;
end $$;

-- Throw the draft away (draft = what is live now).
create or replace function public.admin_discard_landing_draft()
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if not is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  update site_content set draft = published where id = 1;
end $$;

-- Function permissions: helpers (_name) for nobody; the two public readers for
-- everyone (including logged-out visitors); admin_* for signed-in users (they
-- check is_admin() themselves).
-- _is_image_ref only checks a text pattern; admins' inserts need it for the link checks.
revoke all on function public._is_image_ref(text) from public, anon;
grant execute on function public._is_image_ref(text) to authenticated;
revoke all on function public._check_card_photos() from public, anon, authenticated;
revoke all on function public.get_landing() from public;
revoke all on function public.get_landing_card(uuid) from public;
grant execute on function public.get_landing() to anon, authenticated;
grant execute on function public.get_landing_card(uuid) to anon, authenticated;
revoke all on function public.admin_publish_landing() from public, anon;
revoke all on function public.admin_restore_landing_version(bigint) from public, anon;
revoke all on function public.admin_discard_landing_draft() from public, anon;
grant execute on function public.admin_publish_landing() to authenticated;
grant execute on function public.admin_restore_landing_version(bigint) to authenticated;
grant execute on function public.admin_discard_landing_draft() to authenticated;

-- Supabase grants new functions to anon by default; re-close every other public function.
do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as sig, p.proname
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname not in ('get_landing', 'get_landing_card', '_is_image_ref')
  loop
    execute format('revoke all on function %s from anon', f.sig);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- Starting content (admins can edit or remove all of it)
-- ---------------------------------------------------------------------
insert into public.landing_cards (kind, tag, date_label, title, summary, cta_label, image_url, image_alt, youtube_url, position) values
  ('news', 'Student of the Month', 'Dec 2026', 'How Grade 9 Student Maya Solved Her First 25 DMOJ Problems',
   'Starting with zero competitive programming background in September, Maya stuck to 30 minutes a day in Informatix Garden and earned her Medium level badge.',
   'Read spotlight', null, '', null, 1),
  ('news', 'Informatix Garden', 'Nov 2026', 'New Beginner & Intermediate Problem Sets Live for Winter Term',
   'Explore curated DMOJ and LeetCode sets covering arrays, strings, greedy thinking, and prefix sums—complete with deadlines and point rewards.',
   'Read announcement', null, '', null, 2),
  ('news', 'Workshop & Media', 'Oct 2026', 'Recap: Demystifying Competitive Programming Live Workshop',
   'Students and educators from across Canada joined our interactive session to learn how contest scoring works, debug faster, and join the Informatix Garden community.',
   'Read recap', null, '', null, 3),
  ('event', 'Bootcamp', 'August 2026', 'August Bootcamp',
   'A high-energy coding and problem-solving bootcamp introducing core algorithmic thinking, clean code structure, and collaborative practice for students getting started in competitive programming.',
   'View event', '/images/event-august-bootcamp-poster.jpg', 'August Bootcamp testimonial video', 'https://youtu.be/Y7pQNKqMnAQ', 1),
  ('event', 'Webinar & Panel', 'Fall 2026', 'Girls in CS Webinar',
   'An interactive speaker session and live Q&A bringing together inspiring women and gender-diverse role models in computer science to share pathways, study tips, and real-world experiences.',
   'View event', '/images/event-girls-in-cs.jpg', 'Three students working together on a laptop', null, 2);

insert into public.partners (name, description, logo_url, position) values
  ('Aurora Public Library', 'Supporting accessible community learning and welcoming spaces for youth exploration.', '/images/partner-aurora-public-library.png', 1),
  ('HerHacks', 'Championing collaborative building, creative problem-solving, and confidence for women and gender-diverse hackers.', '/images/partner-herhacks.png', 2),
  ('CodeHER Competition', 'Encouraging algorithmic thinking, friendly contest spirit, and hands-on coding challenges.', '/images/partner-codeher.png', 3);

insert into public.faqs (question, answer, position) values
  ('Who can join Informatix Girls?', 'Informatix Garden is open to girls and gender-diverse students in Grades 6 through 12, with parent or guardian consent. Everyone starts at the Beginner level—no prior coding or competitive programming experience is needed.', 1),
  ('What is Informatix Garden?', 'Informatix Girls is the nonprofit that runs workshops, webinars and programs across Canada; Informatix Garden is our interactive student learning platform with video lessons, DMOJ and LeetCode problem sets, contests, points, levels and badges.', 2),
  ('How much time do I need to commit each day?', 'During sign-up you choose a pace: Easy (30 mins/day), Medium (1 hour/day), or Challenge (2 hours/day). You can adjust as school and extracurriculars change.', 3),
  ('How do parental consent and student privacy work?', 'During registration, a parent or guardian reads the linked consent form and confirms approval before the account is created. Student email addresses are only visible to the student and Informatix Girls admins.', 4),
  ('How do courses, DMOJ contests, and certificates work?', 'Lessons unlock in order. Finishing a course unlocks a timed DMOJ contest: scoring over 50% qualifies for a Completion certificate, and 80%+ for Distinction, after an admin confirms your score.', 5);
