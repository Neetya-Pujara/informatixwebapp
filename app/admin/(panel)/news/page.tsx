import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { deleteNews } from '../actions';
import { AdminHeader, Flash, type SP } from '@/components/admin/Flash';
import { ConfirmButton } from '@/components/admin/ConfirmButton';
import { LocalTime } from '@/components/LocalTime';
import type { NewsPost } from '@/lib/types';

export const metadata = { title: 'News' };

export default async function AdminNews({ searchParams }: { searchParams: SP }) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from('news_posts').select('*').order('published_at', { ascending: false });
  return (
    <div>
      <AdminHeader title="News" intro="Blog posts for students: Student of the Month, press features, announcements.">
        <Link href="/admin/news/new" className="btn-primary">+ New post</Link>
      </AdminHeader>
      <Flash sp={searchParams} />
      <ul className="space-y-3">
        {((data ?? []) as NewsPost[]).map((p) => (
          <li key={p.id} className="card-flat flex flex-wrap items-center gap-4">
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg font-bold">{p.title} {!p.published && <span className="pill-gray ml-2">Draft</span>}</p>
              <p className="text-sm text-dusty">{p.category} · <LocalTime iso={p.published_at} mode="date" /></p>
            </div>
            <Link href={`/admin/news/${p.id}`} className="btn-outline btn-sm">Edit</Link>
            <form action={deleteNews}>
              <input type="hidden" name="id" value={p.id} />
              <ConfirmButton message={`Delete “${p.title}”?`}>Delete</ConfirmButton>
            </form>
          </li>
        ))}
        {(data ?? []).length === 0 && <p className="text-dusty">No posts yet.</p>}
      </ul>
    </div>
  );
}
