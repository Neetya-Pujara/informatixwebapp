import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { deleteProblemSet } from '../actions';
import { AdminHeader, Flash, type SP } from '@/components/admin/Flash';
import { ConfirmButton } from '@/components/admin/ConfirmButton';
import { LocalTime } from '@/components/LocalTime';
import { LEVEL_LABEL } from '@/lib/utils';
import type { ProblemSet } from '@/lib/types';

export const metadata = { title: 'Problem sets' };

export default async function AdminPractice({ searchParams }: { searchParams: SP }) {
  const { supabase } = await requireAdmin();
  const [{ data }, { data: enr }] = await Promise.all([
    supabase.from('problem_sets').select('*').order('deadline', { ascending: false }),
    supabase.from('problem_set_enrollments').select('problem_set_id, completed_at'),
  ]);
  const stats = new Map<string, { joined: number; done: number }>();
  (enr ?? []).forEach((e: { problem_set_id: string; completed_at: string | null }) => {
    const v = stats.get(e.problem_set_id) ?? { joined: 0, done: 0 };
    v.joined += 1;
    if (e.completed_at) v.done += 1;
    stats.set(e.problem_set_id, v);
  });

  return (
    <div>
      <AdminHeader title="Problem sets" intro="Cards on the student Practice page, each with a list of DMOJ / LeetCode problems.">
        <Link href="/admin/practice/new" className="btn-primary">+ New problem set</Link>
      </AdminHeader>
      <Flash sp={searchParams} />
      <ul className="space-y-3">
        {((data ?? []) as ProblemSet[]).map((s) => {
          const st = stats.get(s.id) ?? { joined: 0, done: 0 };
          return (
            <li key={s.id} className="card-flat flex flex-wrap items-center gap-4">
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-bold">{s.title} {!s.published && <span className="pill-gray ml-2">Hidden</span>}</p>
                <p className="text-sm text-dusty">
                  {LEVEL_LABEL[s.difficulty]} · {s.points} pts · due <LocalTime iso={s.deadline} mode="date" /> · {st.joined} joined, {st.done} completed
                </p>
              </div>
              <Link href={`/admin/practice/${s.id}`} className="btn-outline btn-sm">Edit &amp; problems</Link>
              <form action={deleteProblemSet}>
                <input type="hidden" name="id" value={s.id} />
                <ConfirmButton message={`Delete “${s.title}” and its problems? Points students already earned are kept.`}>Delete</ConfirmButton>
              </form>
            </li>
          );
        })}
        {(data ?? []).length === 0 && <p className="text-dusty">No problem sets yet.</p>}
      </ul>
    </div>
  );
}
