/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { PublicShell } from '@/components/site/PublicShell';
import { EventMedia } from '@/components/site/Landing';

type Card = {
  id: string; kind: 'news' | 'event'; tag: string; date_label: string; title: string; summary: string; body: string;
  link_url: string | null; image_url: string | null; image_alt: string; youtube_url: string | null; photos: string[];
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function load(id: string): Promise<Card | null> {
  if (!UUID.test(id)) return null;
  const { data } = await createClient().rpc('get_landing_card', { p_id: id });
  return (data as Card | null) ?? null;
}

export async function generateMetadata({ params }: { params: { id: string } }) {
  const card = await load(params.id);
  return card ? { title: card.title, description: card.summary } : { title: 'Not found' };
}

export default async function HighlightPage({ params }: { params: { id: string } }) {
  const card = await load(params.id);
  if (!card) notFound();
  return (
    <PublicShell>
      {() => (
        <main className="bg-[linear-gradient(180deg,#FAF7FF,#FDE8F3)]">
          <article className="mx-auto max-w-3xl px-4 py-16 sm:px-8">
            <Link href={card.kind === 'news' ? '/#news' : '/#news'} className="link text-sm">← Back to Events &amp; News</Link>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {card.tag && <span className="pill-pink">{card.tag}</span>}
              <span className="font-mono text-xs font-semibold text-dusty">{card.date_label}</span>
            </div>
            <h1 className="mt-3 text-4xl font-extrabold tracking-tight">{card.title}</h1>
            {card.summary && <p className="lead mt-3">{card.summary}</p>}
            {(card.youtube_url || card.image_url) && (
              <div className="mt-8 overflow-hidden rounded-2xl border border-violet-line bg-white">
                <EventMedia card={card} height="h-64 sm:h-96" />
              </div>
            )}
            {card.body && <div className="mt-8 whitespace-pre-line leading-relaxed text-dusty">{card.body}</div>}
            {card.photos.length > 0 && (
              <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {card.photos.map((src) => (
                  <li key={src}><img src={src} alt="" className="aspect-[4/3] w-full rounded-xl object-cover" /></li>
                ))}
              </ul>
            )}
            {card.link_url && (
              <a href={card.link_url} target="_blank" rel="noopener noreferrer" className="btn-primary mt-8">Learn more ↗</a>
            )}
          </article>
        </main>
      )}
    </PublicShell>
  );
}
