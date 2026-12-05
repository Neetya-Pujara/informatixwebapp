import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireStudent } from '@/lib/auth';
import { LocalTime } from '@/components/LocalTime';
import { JoinButton } from '@/components/student/JoinButton';
import { ProblemChecklist } from '@/components/student/ProblemChecklist';
import { LEVEL_LABEL } from '@/lib/utils';
import type { Problem, ProblemSet } from '@/lib/types';

export default async function ProblemSetPage({ params }: { params: { id: string } }) {
  const { supabase, profile } = await requireStudent();
  const { data: set } = await supabase.from('problem_sets').select('*').eq('id', params.id).maybeSingle();
  if (!set) notFound();
  const s = set as ProblemSet;

  const [{ data: problems }, { data: enr }, { data: checks }] = await Promise.all([
    supabase.from('problems').select('*').eq('problem_set_id', s.id).order('position').order('created_at'),
    supabase.from('problem_set_enrollments').select('*').eq('problem_set_id', s.id).eq('user_id', profile.id).maybeSingle(),
    supabase.from('problem_checks').select('problem_id'),
  ]);
  const checked = new Set((checks ?? []).map((c: { problem_id: string }) => c.problem_id));
  const list = (problems ?? []) as Problem[];
  const isClosed = new Date(s.deadline).getTime() <= Date.now();
  const completed = Boolean(enr?.completed_at);
  const canCheck = Boolean(enr) && !isClosed && !completed;
  const reason = completed
    ? 'You completed this problem set. Nice work!'
    : isClosed
      ? 'The deadline has passed, so problems can no longer be ticked off.'
      : !enr
        ? 'Click “I’m in” to join this problem set before ticking off problems.'
        : undefined;
  const deadlineText = new Date(s.deadline).toLocaleString('en-CA', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/Toronto', timeZoneName: 'short' });

  return (
    <div className="max-w-3xl">
      <Link href="/practice" className="link text-sm">← All problem sets</Link>
      <div className="mt-4 flex flex-wrap gap-2">
        <span className="pill-lime">{LEVEL_LABEL[s.difficulty]}</span>
        <span className="pill-purple">{s.points} pts</span>
      </div>
      <h1 className="h1 mt-3">{s.title}</h1>
      {s.description && <p className="lead mt-2">{s.description}</p>}
      <p className="mt-3 text-sm text-dusty">
        Deadline: <strong className="text-purple"><LocalTime iso={s.deadline} /></strong>
        {s.maker && <> · Set by {s.maker}</>}
      </p>
      {!enr && !isClosed && list.length > 0 && (
        <div className="mt-5"><JoinButton setId={s.id} title={s.title} deadlineText={deadlineText} count={list.length} points={s.points} /></div>
      )}
      <div className="mt-8">
        <ProblemChecklist
          setId={s.id}
          canCheck={canCheck}
          reason={reason}
          items={list.map((p) => ({ id: p.id, title: p.title, url: p.url, checked: checked.has(p.id) }))}
        />
      </div>
      <p className="mt-6 text-sm text-dusty">Only tick a problem once your solution is fully accepted on the site. Our team may spot-check submissions.</p>
    </div>
  );
}
