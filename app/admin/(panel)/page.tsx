import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { AdminHeader } from '@/components/admin/Flash';

export default async function AdminHome() {
  const { supabase } = await requireAdmin();
  const now = new Date().toISOString();
  const count = (q: PromiseLike<{ count: number | null }>) => q.then((r) => r.count ?? 0);
  const [students, pending, upcoming, openSets, courses, posts] = await Promise.all([
    count(supabase.from('profiles').select('id', { count: 'exact', head: true })),
    count(supabase.from('certificate_requests').select('id', { count: 'exact', head: true }).eq('status', 'pending')),
    count(supabase.from('events').select('id', { count: 'exact', head: true }).gte('starts_at', now)),
    count(supabase.from('problem_sets').select('id', { count: 'exact', head: true }).gt('deadline', now)),
    count(supabase.from('courses').select('id', { count: 'exact', head: true })),
    count(supabase.from('news_posts').select('id', { count: 'exact', head: true }).eq('published', true)),
  ]);

  const tiles = [
    { label: 'Students', value: students, href: '/admin/students' },
    { label: 'Pending certificate reviews', value: pending, href: '/admin/approvals', hot: pending > 0 },
    { label: 'Upcoming events', value: upcoming, href: '/admin/events' },
    { label: 'Open problem sets', value: openSets, href: '/admin/practice' },
    { label: 'Courses', value: courses, href: '/admin/learn' },
    { label: 'Published news posts', value: posts, href: '/admin/news' },
  ];

  return (
    <div>
      <AdminHeader title="Overview" intro="Everything students see is managed from here." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href}
            className={`rounded-3xl border-2 p-6 transition hover:-translate-y-0.5 ${t.hot ? 'border-pink bg-pink-soft' : 'border-purple bg-white'}`}>
            <p className="font-display text-4xl font-bold">{t.value}</p>
            <p className="mt-1 font-bold text-dusty">{t.label}</p>
          </Link>
        ))}
      </div>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        <Link href="/admin/events/new" className="btn-primary">+ New event</Link>
        <Link href="/admin/practice/new" className="btn-primary">+ New problem set</Link>
        <Link href="/admin/news/new" className="btn-primary">+ New news post</Link>
      </div>
    </div>
  );
}
