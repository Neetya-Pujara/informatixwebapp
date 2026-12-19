/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { AdminHeader } from '@/components/admin/Flash';
import { LandingFlash, LandingTabs } from '@/components/admin/LandingTabs';
import { ConfirmButton } from '@/components/admin/ConfirmButton';
import { deleteCard, moveCard, toggleCard } from '../actions';

export const metadata = { title: 'News & event cards' };

type Card = { id: string; kind: 'news' | 'event'; title: string; tag: string; date_label: string; image_url: string | null; youtube_url: string | null; visible: boolean };

export default async function CardsPage({ searchParams }: { searchParams: { saved?: string; error?: string } }) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from('landing_cards').select('id, kind, title, tag, date_label, image_url, youtube_url, visible').order('position').order('created_at');
  const cards = (data ?? []) as Card[];
  return (
    <div className="max-w-4xl">
      <AdminHeader title="Landing page" intro="Cards in the Latest News and Past Events sections. Changes here show on the live page straight away." />
      <LandingTabs />
      <LandingFlash saved={searchParams.saved} error={searchParams.error} />
      {(['news', 'event'] as const).map((kind) => {
        const list = cards.filter((c) => c.kind === kind);
        return (
          <section key={kind} className="mb-10">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-extrabold">{kind === 'news' ? 'Latest News' : 'Past Events'}</h2>
              <Link href={`/admin/landing/cards/new?kind=${kind}`} className="btn-primary btn-sm">+ Add {kind === 'news' ? 'news card' : 'event card'}</Link>
            </div>
            <ul className="space-y-3">
              {list.map((c, i) => (
                <li key={c.id} className="card-flat flex flex-wrap items-center gap-4 py-4">
                  {c.image_url ? (
                    <img src={c.image_url} alt="" className="h-14 w-20 rounded-lg object-cover" />
                  ) : (
                    <span aria-hidden className="flex h-14 w-20 items-center justify-center rounded-lg bg-violet-soft font-mono text-xs text-violet">{c.youtube_url ? '▶' : '—'}</span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{c.title} {!c.visible && <span className="pill-gray ml-1">Hidden</span>}</p>
                    <p className="text-sm text-dusty">{[c.tag, c.date_label, c.youtube_url ? 'YouTube video' : ''].filter(Boolean).join(' · ')}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <form action={moveCard}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="kind" value={kind} /><input type="hidden" name="dir" value="up" />
                      <button className="btn-outline btn-sm" disabled={i === 0} aria-label={`Move ${c.title} up`}>↑</button></form>
                    <form action={moveCard}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="kind" value={kind} /><input type="hidden" name="dir" value="down" />
                      <button className="btn-outline btn-sm" disabled={i === list.length - 1} aria-label={`Move ${c.title} down`}>↓</button></form>
                    <form action={toggleCard}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="visible" value={String(!c.visible)} />
                      <button className="btn-outline btn-sm">{c.visible ? 'Hide' : 'Show'}</button></form>
                    <Link href={`/admin/landing/cards/${c.id}`} className="btn-outline btn-sm">Edit</Link>
                    <form action={deleteCard}><input type="hidden" name="id" value={c.id} />
                      <ConfirmButton message={`Remove “${c.title}” from the website?`}>Remove</ConfirmButton></form>
                  </div>
                </li>
              ))}
              {list.length === 0 && <p className="text-sm text-dusty">No cards. This section is hidden on the website until you add one.</p>}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
