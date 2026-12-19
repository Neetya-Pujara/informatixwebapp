import Link from 'next/link';
import { requireStudent } from '@/lib/auth';
import { LocalTime } from '@/components/LocalTime';
import { PageHeader } from '@/components/student/PageHeader';
import type { NewsPost } from '@/lib/types';

export const metadata = { title: 'News' };

export default async function NewsPage() {
  const { supabase } = await requireStudent();
  const { data } = await supabase.from('news_posts').select('id, title, slug, category, excerpt, cover_image_url, published_at')
    .order('published_at', { ascending: false });
  const posts = (data ?? []) as NewsPost[];
  const [lead, ...rest] = posts;

  return (
    <div>
      <PageHeader title="News" intro="Student of the Month, press features and updates from the Informatix Girls team." />
      {!lead ? (
        <p className="card-flat text-dusty">No posts yet.</p>
      ) : (
        <>
          <Link href={`/news/${lead.slug}`} className="card grid gap-6 transition hover:-translate-y-0.5 md:grid-cols-2">
            {lead.cover_image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={lead.cover_image_url} alt="" className="h-60 w-full rounded-2xl object-cover" />
            ) : (
              <div aria-hidden className="flex h-60 items-center justify-center rounded-2xl bg-hero-soft font-mono text-5xl text-pink-light">✦</div>
            )}
            <div className="flex flex-col justify-center">
              <span className="pill-pink self-start">{lead.category}</span>
              <h2 className="mt-3 font-display text-3xl font-bold">{lead.title}</h2>
              <p className="mt-2 text-dusty">{lead.excerpt}</p>
              <p className="mt-3 text-sm text-dusty"><LocalTime iso={lead.published_at} mode="date" /></p>
            </div>
          </Link>
          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {rest.map((p) => (
              <Link key={p.id} href={`/news/${p.slug}`} className="card-flat flex flex-col transition hover:border-pink">
                {p.cover_image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.cover_image_url} alt="" className="mb-4 h-40 w-full rounded-2xl object-cover" />
                )}
                <span className="pill-pink self-start">{p.category}</span>
                <h2 className="mt-2 font-display text-xl font-bold">{p.title}</h2>
                <p className="mt-1 line-clamp-3 flex-1 text-sm text-dusty">{p.excerpt}</p>
                <p className="mt-3 text-xs text-dusty"><LocalTime iso={p.published_at} mode="date" /></p>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
