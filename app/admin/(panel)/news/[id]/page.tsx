import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { AdminHeader, Flash, type SP } from '@/components/admin/Flash';
import { NewsForm } from '@/components/admin/NewsForm';
import type { NewsPost } from '@/lib/types';

export default async function EditPost({ params, searchParams }: { params: { id: string }; searchParams: SP }) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from('news_posts').select('*').eq('id', params.id).maybeSingle();
  if (!data) notFound();
  return (
    <div className="max-w-3xl">
      <Link href="/admin/news" className="link text-sm">← News</Link>
      <AdminHeader title="Edit post" />
      <Flash sp={searchParams} />
      <NewsForm p={data as NewsPost} />
    </div>
  );
}
