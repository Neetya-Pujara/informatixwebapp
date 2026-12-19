import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireStudent } from '@/lib/auth';
import { LocalTime } from '@/components/LocalTime';
import { RichText } from '@/components/RichText';
import type { NewsPost } from '@/lib/types';

export default async function NewsPostPage({ params }: { params: { slug: string } }) {
  const { supabase } = await requireStudent();
  const { data } = await supabase.from('news_posts').select('*').eq('slug', params.slug).maybeSingle();
  if (!data) notFound();
  const p = data as NewsPost;
  return (
    <article className="max-w-3xl">
      <Link href="/news" className="link text-sm">← All news</Link>
      <span className="pill-pink mt-6 block w-fit">{p.category}</span>
      <h1 className="h1 mt-3">{p.title}</h1>
      <p className="mt-2 text-sm text-dusty"><LocalTime iso={p.published_at} mode="date" /></p>
      {p.cover_image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.cover_image_url} alt="" className="my-8 max-h-[420px] w-full rounded-2xl border border-violet-line object-cover" />
      )}
      {p.excerpt && <p className="lead my-6 font-semibold text-purple">{p.excerpt}</p>}
      <RichText text={p.body} className="text-lg" />
    </article>
  );
}
