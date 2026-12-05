import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { deleteCourse } from '../actions';
import { AdminHeader, Flash, type SP } from '@/components/admin/Flash';
import { ConfirmButton } from '@/components/admin/ConfirmButton';
import type { Course } from '@/lib/types';

export const metadata = { title: 'Courses' };

export default async function AdminLearn({ searchParams }: { searchParams: SP }) {
  const { supabase } = await requireAdmin();
  const [{ data }, { data: lessons }, { data: progress }] = await Promise.all([
    supabase.from('courses').select('*').order('position').order('created_at'),
    supabase.from('lessons').select('course_id'),
    supabase.from('course_progress').select('course_id'),
  ]);
  const count = (rows: { course_id: string }[] | null, id: string) => (rows ?? []).filter((r) => r.course_id === id).length;

  return (
    <div>
      <AdminHeader title="Courses" intro="Each course is a sequence of YouTube lessons that unlock in order, ending in a DMOJ contest.">
        <Link href="/admin/learn/new" className="btn-primary">+ New course</Link>
      </AdminHeader>
      <Flash sp={searchParams} />
      <ul className="space-y-3">
        {((data ?? []) as Course[]).map((c) => (
          <li key={c.id} className="card-flat flex flex-wrap items-center gap-4">
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg font-bold">{c.title} {!c.published && <span className="pill-gray ml-2">Hidden</span>}</p>
              <p className="text-sm text-dusty">{count(lessons, c.id)} lessons · {count(progress, c.id)} students finished · {c.contest_url ? 'contest set' : 'no contest link yet'}</p>
            </div>
            <Link href={`/admin/learn/${c.id}`} className="btn-outline btn-sm">Edit &amp; lessons</Link>
            <form action={deleteCourse}>
              <input type="hidden" name="id" value={c.id} />
              <ConfirmButton message={`Delete “${c.title}” and all its lessons and certificate requests? Points students already earned are kept.`}>Delete</ConfirmButton>
            </form>
          </li>
        ))}
        {(data ?? []).length === 0 && <p className="text-dusty">No courses yet.</p>}
      </ul>
    </div>
  );
}
