'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import type { createClient } from '@/lib/supabase/server';

type DB = ReturnType<typeof createClient>;
import { sendEmail } from '@/lib/email';
import { isHttpsUrl, siteUrl, slugify } from '@/lib/utils';

// ---------- form helpers ----------
const s = (f: FormData, k: string, max = 5000) => String(f.get(k) ?? '').trim().slice(0, max);
const n = (f: FormData, k: string, def = 0) => {
  const v = Number(f.get(k));
  return Number.isFinite(v) ? Math.round(v) : def;
};
const b = (f: FormData, k: string) => f.get(k) === 'on';
const opt = (v: string) => (v === '' ? null : v);

function url(f: FormData, k: string, label: string, required = false): string | null {
  const v = s(f, k, 2000);
  if (!v) {
    if (required) fail(`${label} is required.`);
    return null;
  }
  if (!isHttpsUrl(v)) fail(`${label} must be a full link starting with https://`);
  return v;
}

function iso(f: FormData, k: string, label: string, required = false): string | null {
  const v = s(f, k, 100);
  if (!v) {
    if (required) fail(`${label} is required.`);
    return null;
  }
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) fail(`${label} is not a valid date.`);
  return d.toISOString();
}

class FormError extends Error {}
function fail(message: string): never {
  throw new FormError(message);
}

/** Runs an admin action; on validation or database errors returns to `back` with the message. */
async function run(back: string, work: (supabase: DB) => Promise<string | void>) {
  // Checked outside the try block: a failed check redirects to the admin login.
  const { supabase } = await requireAdmin();
  let dest = back;
  try {
    const next = await work(supabase);
    dest = next || back;
    dest += (dest.includes('?') ? '&' : '?') + 'saved=1';
  } catch (e) {
    const msg = e instanceof FormError ? e.message : 'Something went wrong. Please check the form and try again.';
    if (!(e instanceof FormError)) console.error('[admin]', e);
    dest = back + (back.includes('?') ? '&' : '?') + 'error=' + encodeURIComponent(msg);
  }
  revalidatePath('/', 'layout');
  redirect(dest);
}

function check(error: { message: string; code?: string } | null, friendly?: Record<string, string>) {
  if (!error) return;
  if (error.code === '23505') fail(friendly?.unique ?? 'That already exists.');
  if (error.code === '23514') fail(friendly?.check ?? 'One of the values is not allowed. Links must start with https://');
  console.error('[admin db]', error);
  fail('The database rejected the change.');
}

// ---------- events ----------
export async function saveEvent(f: FormData) {
  const id = s(f, 'id');
  await run(id ? `/admin/events/${id}` : '/admin/events/new', async (supabase) => {
    const row = {
      title: s(f, 'title', 200) || fail('Title is required.'),
      description: s(f, 'description'),
      location: s(f, 'location', 300),
      starts_at: iso(f, 'starts_at', 'Start time', true),
      ends_at: iso(f, 'ends_at', 'End time'),
      organizers: s(f, 'organizers', 300),
      organizer_emails: s(f, 'organizer_emails', 500),
      rsvp_url: url(f, 'rsvp_url', 'RSVP (Luma) link'),
      points: Math.max(0, n(f, 'points')),
      image_url: opt(s(f, 'image_url', 1000)),
      recap: s(f, 'recap'),
      recap_photos: f.getAll('recap_photos').map(String).filter((u) => isHttpsUrl(u)).slice(0, 30),
    };
    if (row.ends_at && row.starts_at && row.ends_at < row.starts_at) fail('End time must be after the start time.');
    if (id) {
      check((await supabase.from('events').update(row).eq('id', id)).error);
      return `/admin/events/${id}`;
    }
    const { data, error } = await supabase.from('events').insert(row).select('id').single();
    check(error);
    return `/admin/events/${data!.id}`;
  });
}

export async function deleteEvent(f: FormData) {
  await run('/admin/events', async (supabase) => {
    check((await supabase.from('events').delete().eq('id', s(f, 'id'))).error);
  });
}

export async function markAttendance(f: FormData) {
  const id = s(f, 'event_id');
  let back = `/admin/events/${id}`;
  await run(back, async (supabase) => {
    const emails = s(f, 'emails', 50000).split(/[\s,;]+/).filter((e) => e.includes('@'));
    if (!emails.length) fail('Paste at least one email address.');
    const { data, error } = await supabase.rpc('admin_mark_attendance', { p_event: id, p_emails: emails });
    check(error);
    const res = data as { marked: number; not_found: string[] };
    back = `/admin/events/${id}?marked=${res.marked}`;
    if (res.not_found.length) back += `&notfound=${encodeURIComponent(res.not_found.slice(0, 50).join(', '))}`;
    return back;
  });
}

export async function unmarkAttendance(f: FormData) {
  const id = s(f, 'event_id');
  await run(`/admin/events/${id}`, async (supabase) => {
    check((await supabase.rpc('admin_unmark_attendance', { p_event: id, p_user: s(f, 'user_id') })).error);
  });
}

// ---------- problem sets ----------
export async function saveProblemSet(f: FormData) {
  const id = s(f, 'id');
  await run(id ? `/admin/practice/${id}` : '/admin/practice/new', async (supabase) => {
    const difficulty = s(f, 'difficulty');
    const row = {
      title: s(f, 'title', 200) || fail('Title is required.'),
      description: s(f, 'description'),
      deadline: iso(f, 'deadline', 'Deadline', true),
      difficulty: ['beginner', 'medium', 'advanced'].includes(difficulty) ? difficulty : 'beginner',
      maker: s(f, 'maker', 200),
      points: Math.max(0, n(f, 'points')),
      published: b(f, 'published'),
    };
    if (id) {
      check((await supabase.from('problem_sets').update(row).eq('id', id)).error);
      return `/admin/practice/${id}`;
    }
    const { data, error } = await supabase.from('problem_sets').insert(row).select('id').single();
    check(error);
    return `/admin/practice/${data!.id}`;
  });
}

export async function deleteProblemSet(f: FormData) {
  await run('/admin/practice', async (supabase) => {
    check((await supabase.from('problem_sets').delete().eq('id', s(f, 'id'))).error);
  });
}

export async function saveProblem(f: FormData) {
  const setId = s(f, 'problem_set_id');
  await run(`/admin/practice/${setId}`, async (supabase) => {
    const row = {
      problem_set_id: setId,
      title: s(f, 'title', 200) || fail('Problem title is required.'),
      url: url(f, 'url', 'Problem link', true),
      position: n(f, 'position'),
    };
    const id = s(f, 'id');
    check((id ? await supabase.from('problems').update(row).eq('id', id) : await supabase.from('problems').insert(row)).error);
  });
}

export async function deleteProblem(f: FormData) {
  await run(`/admin/practice/${s(f, 'problem_set_id')}`, async (supabase) => {
    check((await supabase.from('problems').delete().eq('id', s(f, 'id'))).error);
  });
}

// ---------- courses ----------
export async function saveCourse(f: FormData) {
  const id = s(f, 'id');
  await run(id ? `/admin/learn/${id}` : '/admin/learn/new', async (supabase) => {
    const row = {
      title: s(f, 'title', 200) || fail('Title is required.'),
      description: s(f, 'description'),
      image_url: opt(s(f, 'image_url', 1000)),
      contest_url: url(f, 'contest_url', 'DMOJ contest link'),
      points_completion: Math.max(0, n(f, 'points_completion')),
      points_distinction: Math.max(0, n(f, 'points_distinction')),
      position: n(f, 'position'),
      published: b(f, 'published'),
    };
    if (id) {
      check((await supabase.from('courses').update(row).eq('id', id)).error);
      return `/admin/learn/${id}`;
    }
    const { data, error } = await supabase.from('courses').insert(row).select('id').single();
    check(error);
    return `/admin/learn/${data!.id}`;
  });
}

export async function deleteCourse(f: FormData) {
  await run('/admin/learn', async (supabase) => {
    check((await supabase.from('courses').delete().eq('id', s(f, 'id'))).error);
  });
}

export async function saveLesson(f: FormData) {
  const courseId = s(f, 'course_id');
  await run(`/admin/learn/${courseId}`, async (supabase) => {
    const row = {
      course_id: courseId,
      title: s(f, 'title', 200) || fail('Lesson title is required.'),
      description: s(f, 'description'),
      youtube_url: url(f, 'youtube_url', 'YouTube link', true),
      problem_url: url(f, 'problem_url', 'Problem link'),
      position: n(f, 'position'),
    };
    const id = s(f, 'id');
    check((id ? await supabase.from('lessons').update(row).eq('id', id) : await supabase.from('lessons').insert(row)).error);
  });
}

export async function deleteLesson(f: FormData) {
  await run(`/admin/learn/${s(f, 'course_id')}`, async (supabase) => {
    check((await supabase.from('lessons').delete().eq('id', s(f, 'id'))).error);
  });
}

// ---------- certificate approvals ----------
export async function reviewCertificate(f: FormData) {
  await run('/admin/approvals', async (supabase) => {
    const id = s(f, 'id');
    const outcome = s(f, 'outcome');
    if (!['completion', 'distinction', 'rejected'].includes(outcome)) fail('Unknown decision.');
    check((await supabase.rpc('admin_review_certificate', { p_request: id, p_outcome: outcome })).error);

    const { data: req } = await supabase
      .from('certificate_requests')
      .select('course_id, courses(title, points_completion, points_distinction), profiles(email, first_name)')
      .eq('id', id).single();
    const r = req as unknown as {
      course_id: string;
      courses: { title: string; points_completion: number; points_distinction: number } | null;
      profiles: { email: string; first_name: string } | null;
    } | null;
    if (r?.profiles && r.courses && outcome !== 'rejected') {
      const pts = outcome === 'distinction' ? r.courses.points_distinction : r.courses.points_completion;
      await sendEmail({
        to: r.profiles.email,
        subject: `Approved: your ${outcome === 'distinction' ? 'Distinction' : 'completion'} certificate for ${r.courses.title}`,
        heading: `Congratulations, ${r.profiles.first_name}!`,
        paragraphs: [
          `We confirmed your contest result for ${r.courses.title}. You've been approved for a certificate of ${outcome === 'distinction' ? 'Distinction' : 'completion'}, and ${pts} points have been added to your account.`,
          'Your certificate will be emailed to you within a few weeks.',
        ],
        button: { label: 'View your progress', url: `${siteUrl()}/learn/${r.course_id}` },
      });
    }
  });
}

// ---------- news ----------
export async function saveNews(f: FormData) {
  const id = s(f, 'id');
  await run(id ? `/admin/news/${id}` : '/admin/news/new', async (supabase) => {
    const title = s(f, 'title', 200) || fail('Title is required.');
    const row = {
      title,
      slug: slugify(s(f, 'slug', 100) || title),
      category: s(f, 'category', 60) || 'News',
      excerpt: s(f, 'excerpt', 400),
      body: s(f, 'body', 50000),
      cover_image_url: opt(s(f, 'cover_image_url', 1000)),
      published: b(f, 'published'),
      published_at: iso(f, 'published_at', 'Publish date') ?? new Date().toISOString(),
    };
    const friendly = { unique: 'Another post already uses that web address (slug). Change the slug.' };
    if (id) {
      check((await supabase.from('news_posts').update(row).eq('id', id)).error, friendly);
      return `/admin/news/${id}`;
    }
    const { data, error } = await supabase.from('news_posts').insert(row).select('id').single();
    check(error, friendly);
    return `/admin/news/${data!.id}`;
  });
}

export async function deleteNews(f: FormData) {
  await run('/admin/news', async (supabase) => {
    check((await supabase.from('news_posts').delete().eq('id', s(f, 'id'))).error);
  });
}

// ---------- badges ----------
const CRITERIA = ['manual', 'points', 'problem_sets_completed', 'courses_completed', 'events_attended', 'distinctions'];

export async function saveBadge(f: FormData) {
  await run('/admin/badges', async (supabase) => {
    const criteria = s(f, 'criteria');
    const row = {
      name: s(f, 'name', 80) || fail('Badge name is required.'),
      description: s(f, 'description', 300),
      icon: s(f, 'icon', 16) || '🏅',
      criteria: CRITERIA.includes(criteria) ? criteria : 'manual',
      threshold: Math.max(0, n(f, 'threshold')),
      position: n(f, 'position'),
      active: b(f, 'active'),
    };
    const id = s(f, 'id');
    check((id ? await supabase.from('badges').update(row).eq('id', id) : await supabase.from('badges').insert(row)).error);
    // Award the badge to anyone who already qualifies.
    check((await supabase.rpc('admin_recalculate_all')).error);
  });
}

export async function deleteBadge(f: FormData) {
  await run('/admin/badges', async (supabase) => {
    check((await supabase.from('badges').delete().eq('id', s(f, 'id'))).error);
  });
}

export async function awardBadge(f: FormData) {
  const back = s(f, 'back') || '/admin/badges';
  await run(back, async (supabase) => {
    let userId = s(f, 'user_id');
    if (!userId) {
      const email = s(f, 'email', 300).toLowerCase();
      const { data } = await supabase.from('profiles').select('id').ilike('email', email).maybeSingle();
      if (!data) fail(`No student found with the email ${email}.`);
      userId = data.id;
    }
    check((await supabase.rpc('admin_award_badge', { p_user: userId, p_badge: s(f, 'badge_id') })).error);
  });
}

export async function revokeBadge(f: FormData) {
  await run(`/admin/students/${s(f, 'user_id')}`, async (supabase) => {
    check((await supabase.from('user_badges').delete().eq('user_id', s(f, 'user_id')).eq('badge_id', s(f, 'badge_id'))).error);
  });
}

// ---------- students ----------
export async function awardPoints(f: FormData) {
  const id = s(f, 'user_id');
  await run(`/admin/students/${id}`, async (supabase) => {
    const pts = n(f, 'points');
    if (!pts) fail('Enter a non-zero number of points (negative to take points away).');
    check((await supabase.rpc('admin_award_points', { p_user: id, p_points: pts, p_note: s(f, 'note', 200) || 'Awarded by the team' })).error);
  });
}

export async function deleteStudent(f: FormData) {
  await run('/admin/students', async (supabase) => {
    check((await supabase.from('profiles').delete().eq('id', s(f, 'id'))).error);
  });
}

// ---------- sign-up questions ----------
const KINDS = ['short_text', 'long_text', 'single_choice', 'multi_choice', 'url'];

export async function saveQuestion(f: FormData) {
  await run('/admin/signup-form', async (supabase) => {
    const kind = s(f, 'kind');
    const options = s(f, 'options', 5000).split('\n').map((o) => o.trim()).filter(Boolean).slice(0, 30);
    const row = {
      label: s(f, 'label', 300) || fail('Question text is required.'),
      help_text: s(f, 'help_text', 300),
      kind: KINDS.includes(kind) ? kind : 'short_text',
      options,
      required: b(f, 'required'),
      position: n(f, 'position'),
      active: b(f, 'active'),
    };
    if ((row.kind === 'single_choice' || row.kind === 'multi_choice') && options.length < 2) {
      fail('Choice questions need at least two options (one per line).');
    }
    const id = s(f, 'id');
    check((id ? await supabase.from('signup_questions').update(row).eq('id', id) : await supabase.from('signup_questions').insert(row)).error);
  });
}

export async function deleteQuestion(f: FormData) {
  await run('/admin/signup-form', async (supabase) => {
    check((await supabase.from('signup_questions').delete().eq('id', s(f, 'id'))).error);
  });
}

// ---------- settings ----------
export async function saveSettings(f: FormData) {
  await run('/admin/settings', async (supabase) => {
    const medium = Math.max(0, n(f, 'level_medium_points'));
    const advanced = Math.max(0, n(f, 'level_advanced_points'));
    if (advanced <= medium) fail('Advanced must need more points than Medium.');
    const minG = n(f, 'min_grade', 6);
    const maxG = n(f, 'max_grade', 12);
    if (minG > maxG) fail('The lowest grade must not be above the highest grade.');
    const consent = s(f, 'consent_form_url', 1000);
    if (consent && !isHttpsUrl(consent)) fail('The consent form link must start with https://');
    const contact = s(f, 'contact_email', 200).toLowerCase();
    if (contact && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contact)) fail('The contact email does not look right.');
    const row = {
      ...(contact ? { contact_email: contact } : {}),
      level_medium_points: medium,
      level_advanced_points: advanced,
      min_grade: minG,
      max_grade: maxG,
      blocked_pronouns: s(f, 'blocked_pronouns', 500).split(',').map((p) => p.trim().toLowerCase()).filter(Boolean),
      consent_form_url: consent,
      updated_at: new Date().toISOString(),
    };
    check((await supabase.from('app_settings').update(row).eq('id', 1)).error);
    check((await supabase.rpc('admin_recalculate_all')).error);
  });
}
