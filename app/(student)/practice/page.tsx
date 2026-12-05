import Link from 'next/link';
import { requireStudent } from '@/lib/auth';
import { LocalTime } from '@/components/LocalTime';
import { PageHeader } from '@/components/student/PageHeader';
import { JoinButton } from '@/components/student/JoinButton';
import { LEVEL_LABEL, cx } from '@/lib/utils';
import type { Level, ProblemSet } from '@/lib/types';

export const metadata = { title: 'Practice' };

const DIFF_CLASS: Record<Level, string> = { beginner: 'pill-lime', medium: 'pill-sun', advanced: 'pill-pink' };

function deadlineLabel(iso: string) {
  return new Date(iso).toLocaleString('en-CA', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/Toronto', timeZoneName: 'short' });
}

export default async function PracticePage() {
  const { supabase } = await requireStudent();
  const [{ data: sets }, { data: enr }, { data: problems }] = await Promise.all([
    supabase.from('problem_sets').select('*').order('deadline', { ascending: false }),
    supabase.from('problem_set_enrollments').select('problem_set_id, completed_at'),
    supabase.from('problems').select('id, problem_set_id'),
  ]);
  const enrolled = new Map<string, { completed_at: string | null }>((enr ?? []).map((e: { problem_set_id: string; completed_at: string | null }) => [e.problem_set_id, e]));
  const counts = new Map<string, number>();
  (problems ?? []).forEach((p: { problem_set_id: string }) => counts.set(p.problem_set_id, (counts.get(p.problem_set_id) ?? 0) + 1));
  const now = Date.now();
  const all = (sets ?? []) as ProblemSet[];
  const open = all.filter((s) => new Date(s.deadline).getTime() > now).reverse();
  const closed = all.filter((s) => new Date(s.deadline).getTime() <= now);

  const card = (s: ProblemSet, isClosed: boolean) => {
    const e = enrolled.get(s.id);
    const count = counts.get(s.id) ?? 0;
    return (
      <article key={s.id} className={cx(isClosed ? 'card-flat opacity-80' : 'card', 'flex flex-col')}>
        <div className="flex flex-wrap gap-2">
          <span className={DIFF_CLASS[s.difficulty]}>{LEVEL_LABEL[s.difficulty]}</span>
          <span className="pill-purple">{s.points} pts</span>
          {e?.completed_at && <span className="pill-lime">✓ Completed</span>}
          {e && !e.completed_at && <span className="pill-gray">Joined</span>}
        </div>
        <h2 className="mt-3 font-display text-2xl font-bold">{s.title}</h2>
        {s.description && <p className="mt-1 text-sm text-dusty">{s.description}</p>}
        <dl className="mt-3 space-y-1 text-sm">
          <div><dt className="inline font-bold">Deadline: </dt><dd className="inline"><LocalTime iso={s.deadline} /></dd></div>
          {s.maker && <div><dt className="inline font-bold">Set by: </dt><dd className="inline">{s.maker}</dd></div>}
          <div><dt className="inline font-bold">Problems: </dt><dd className="inline">{count}</dd></div>
        </dl>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {!e && !isClosed && count > 0 && (
            <JoinButton setId={s.id} title={s.title} deadlineText={deadlineLabel(s.deadline)} count={count} points={s.points} goToDetails />
          )}
          <Link href={`/practice/${s.id}`} className="btn-outline btn-sm">Details</Link>
        </div>
      </article>
    );
  };

  return (
    <div>
      <PageHeader title="Practice" intro="Join a problem set, solve each problem on DMOJ or LeetCode, and tick it off once your solution is accepted." />
      {open.length === 0 ? (
        <p className="card-flat text-dusty">No open problem sets right now.</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">{open.map((s) => card(s, false))}</div>
      )}
      {closed.length > 0 && (
        <>
          <h2 className="mb-4 mt-14 font-display text-2xl font-bold">Closed problem sets</h2>
          <div className="grid gap-6 lg:grid-cols-2">{closed.map((s) => card(s, true))}</div>
        </>
      )}
    </div>
  );
}
