'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { editorSections, isImageRef, setPath } from '@/content/landing';
import { isHttpsUrl } from '@/lib/utils';
import type { createClient } from '@/lib/supabase/server';

type DB = ReturnType<typeof createClient>;

const s = (f: FormData, k: string, max = 5000) => String(f.get(k) ?? '').trim().slice(0, max);
const n = (f: FormData, k: string, def = 0) => {
  const v = Number(f.get(k));
  return Number.isFinite(v) ? Math.round(v) : def;
};

class FormError extends Error {}
function fail(message: string): never {
  throw new FormError(message);
}

/** Admin-only action wrapper: shows a message on the page it came from. */
async function run(back: string, work: (supabase: DB) => Promise<string | void>, okFlag = 'saved=1') {
  const { supabase } = await requireAdmin();
  let dest = back;
  try {
    dest = (await work(supabase)) || back;
    dest += (dest.includes('?') ? '&' : '?') + okFlag;
  } catch (e) {
    const msg = e instanceof FormError ? e.message : 'Something went wrong. Please check the form and try again.';
    if (!(e instanceof FormError)) console.error('[admin landing]', e);
    dest = back + (back.includes('?') ? '&' : '?') + 'error=' + encodeURIComponent(msg);
  }
  revalidatePath('/', 'layout');
  redirect(dest);
}

function check(error: { message: string; code?: string } | null) {
  if (!error) return;
  if (error.code === '23514') fail('One of the links is not allowed. Links must start with https:// and videos must be YouTube links.');
  console.error('[admin landing db]', error);
  fail('The database rejected the change.');
}

function optUrl(f: FormData, k: string, label: string) {
  const v = s(f, k, 2000);
  if (!v) return null;
  if (!isHttpsUrl(v)) fail(`${label} must be a full link starting with https://`);
  return v;
}

function optImage(f: FormData, k: string) {
  const v = s(f, k, 2000);
  if (!v) return null;
  if (!isImageRef(v)) fail('That image could not be used. Please upload it again.');
  return v;
}

// ---------------------------------------------------------------------
// Landing text (draft -> publish)
// ---------------------------------------------------------------------

/** Saves one editor section into the draft. Nothing changes on the live site until Publish. */
export async function saveLandingSection(f: FormData) {
  const key = s(f, 'section', 50);
  const section = editorSections.find((x) => x.key === key);
  const back = `/admin/landing?section=${encodeURIComponent(section?.key ?? 'hero')}`;
  await run(back, async (supabase) => {
    if (!section) fail('Unknown section.');
    const { data, error } = await supabase.from('site_content').select('draft').eq('id', 1).single();
    check(error);
    let draft = ((data as { draft: unknown } | null)?.draft ?? {}) as Record<string, unknown>;
    for (const field of section.groups.flatMap((g) => g.fields)) {
      if (!f.has(field.path)) continue;
      if (field.kind === 'lines') {
        const lines = s(f, field.path, 4000).split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 12);
        draft = setPath(draft, field.path, lines);
      } else if (field.kind === 'image') {
        const v = s(f, field.path, 2000);
        if (v && !isImageRef(v)) fail('That image could not be used. Please upload it again.');
        draft = setPath(draft, field.path, v);
      } else {
        draft = setPath(draft, field.path, s(f, field.path, field.kind === 'textarea' ? 2000 : 300));
      }
    }
    check((await supabase.from('site_content').update({ draft }).eq('id', 1)).error);
  }, 'saved=draft');
}

export async function publishLanding() {
  await run('/admin/landing', async (supabase) => {
    check((await supabase.rpc('admin_publish_landing')).error);
  }, 'saved=published');
}

export async function discardLandingDraft() {
  await run('/admin/landing', async (supabase) => {
    check((await supabase.rpc('admin_discard_landing_draft')).error);
  }, 'saved=discarded');
}

export async function restoreLandingVersion(f: FormData) {
  await run('/admin/landing', async (supabase) => {
    check((await supabase.rpc('admin_restore_landing_version', { p_id: n(f, 'id') })).error);
  }, 'saved=restored');
}

// ---------------------------------------------------------------------
// News & past-event cards
// ---------------------------------------------------------------------
export async function saveCard(f: FormData) {
  const id = s(f, 'id');
  const kind = s(f, 'kind') === 'event' ? 'event' : 'news';
  await run(id ? `/admin/landing/cards/${id}` : `/admin/landing/cards/new?kind=${kind}`, async (supabase) => {
    const youtube = optUrl(f, 'youtube_url', 'The YouTube link');
    if (youtube && !/^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//i.test(youtube)) fail('Videos must be YouTube links (youtube.com or youtu.be).');
    const photos = f.getAll('photos').map((v) => String(v).trim()).filter(Boolean).slice(0, 24);
    if (photos.some((p) => !isHttpsUrl(p) && !isImageRef(p))) fail('One of the photos could not be used. Please upload it again.');
    const row = {
      kind,
      title: s(f, 'title', 200) || fail('Title is required.'),
      tag: s(f, 'tag', 60),
      date_label: s(f, 'date_label', 60),
      summary: s(f, 'summary', 600),
      body: s(f, 'body', 20000),
      cta_label: s(f, 'cta_label', 40),
      link_url: optUrl(f, 'link_url', 'The link'),
      image_url: optImage(f, 'image_url'),
      image_alt: s(f, 'image_alt', 300),
      youtube_url: youtube,
      photos,
      visible: f.get('visible') === 'on',
      position: n(f, 'position'),
    };
    if (id) {
      check((await supabase.from('landing_cards').update(row).eq('id', id)).error);
    } else {
      const { error } = await supabase.from('landing_cards').insert(row);
      check(error);
    }
    return '/admin/landing/cards';
  });
}

export async function deleteCard(f: FormData) {
  await run('/admin/landing/cards', async (supabase) => {
    check((await supabase.from('landing_cards').delete().eq('id', s(f, 'id'))).error);
  });
}

export async function toggleCard(f: FormData) {
  await run('/admin/landing/cards', async (supabase) => {
    check((await supabase.from('landing_cards').update({ visible: s(f, 'visible') === 'true' }).eq('id', s(f, 'id'))).error);
  });
}

export async function moveCard(f: FormData) {
  await run('/admin/landing/cards', async (supabase) => {
    await move(supabase, 'landing_cards', s(f, 'id'), s(f, 'dir') === 'up' ? -1 : 1, { kind: s(f, 'kind') });
  });
}

/** Swap an item with its neighbour, renumbering the list 1..n. */
async function move(supabase: DB, table: 'landing_cards' | 'partners' | 'faqs', id: string, dir: number, filter?: Record<string, string>) {
  let q = supabase.from(table).select('id').order('position').order('created_at');
  if (filter) for (const [k, v] of Object.entries(filter)) q = q.eq(k, v);
  const { data, error } = await q;
  check(error);
  const ids = ((data ?? []) as { id: string }[]).map((r) => r.id);
  const i = ids.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  for (let k = 0; k < ids.length; k++) {
    check((await supabase.from(table).update({ position: k + 1 }).eq('id', ids[k])).error);
  }
}

// ---------------------------------------------------------------------
// Partners
// ---------------------------------------------------------------------
export async function savePartner(f: FormData) {
  await run('/admin/landing/partners', async (supabase) => {
    const id = s(f, 'id');
    const row = {
      name: s(f, 'name', 150) || fail('Name is required.'),
      description: s(f, 'description', 600),
      logo_url: optImage(f, 'logo_url'),
      website_url: optUrl(f, 'website_url', 'The website link'),
      visible: f.get('visible') === 'on',
    };
    if (id) {
      check((await supabase.from('partners').update(row).eq('id', id)).error);
    } else {
      const { data } = await supabase.from('partners').select('position').order('position', { ascending: false }).limit(1);
      const last = ((data ?? []) as { position: number }[])[0]?.position ?? 0;
      check((await supabase.from('partners').insert({ ...row, position: last + 1 })).error);
    }
  });
}

export async function deletePartner(f: FormData) {
  await run('/admin/landing/partners', async (supabase) => {
    check((await supabase.from('partners').delete().eq('id', s(f, 'id'))).error);
  });
}

export async function movePartner(f: FormData) {
  await run('/admin/landing/partners', async (supabase) => {
    await move(supabase, 'partners', s(f, 'id'), s(f, 'dir') === 'up' ? -1 : 1);
  });
}

// ---------------------------------------------------------------------
// FAQ
// ---------------------------------------------------------------------
export async function saveFaq(f: FormData) {
  await run('/admin/landing/faq', async (supabase) => {
    const id = s(f, 'id');
    const row = {
      question: s(f, 'question', 300) || fail('The question is required.'),
      answer: s(f, 'answer', 3000),
      visible: f.get('visible') === 'on',
    };
    if (id) {
      check((await supabase.from('faqs').update(row).eq('id', id)).error);
    } else {
      const { data } = await supabase.from('faqs').select('position').order('position', { ascending: false }).limit(1);
      const last = ((data ?? []) as { position: number }[])[0]?.position ?? 0;
      check((await supabase.from('faqs').insert({ ...row, position: last + 1 })).error);
    }
  });
}

export async function deleteFaq(f: FormData) {
  await run('/admin/landing/faq', async (supabase) => {
    check((await supabase.from('faqs').delete().eq('id', s(f, 'id'))).error);
  });
}

export async function moveFaq(f: FormData) {
  await run('/admin/landing/faq', async (supabase) => {
    await move(supabase, 'faqs', s(f, 'id'), s(f, 'dir') === 'up' ? -1 : 1);
  });
}
