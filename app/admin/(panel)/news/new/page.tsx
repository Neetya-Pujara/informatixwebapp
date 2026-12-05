import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { AdminHeader, Flash, type SP } from '@/components/admin/Flash';
import { NewsForm } from '@/components/admin/NewsForm';

export default async function NewPost({ searchParams }: { searchParams: SP }) {
  await requireAdmin();
  return (
    <div className="max-w-3xl">
      <Link href="/admin/news" className="link text-sm">← News</Link>
      <AdminHeader title="New post" />
      <Flash sp={searchParams} />
      <NewsForm />
    </div>
  );
}
