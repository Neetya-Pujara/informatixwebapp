import Link from 'next/link';
import { requireStudent } from '@/lib/auth';
import { PageHeader } from '@/components/student/PageHeader';
import { ProgressBar } from '@/components/student/ProgressBar';
import type { Course } from '@/lib/types';

export const metadata = { title: 'Learn' };

export default async function LearnPage() {
  const { supabase } = await requireStudent();
  const [{ data: courses }, { data: lessons }, { data: done }, { data: certs }] = await Promise.all([
    supabase.from('courses').select('*').order('position').order('created_at'),
    supabase.from('lessons').select('id, course_id'),
    supabase.from('lesson_completions').select('lesson_id'),
    supabase.from('certificate_requests').select('course_id, status'),
  ]);
  const doneSet = new Set((done ?? []).map((d: { lesson_id: string }) => d.lesson_id));
  const certBy = new Map<string, string>((certs ?? []).map((c: { course_id: string; status: string }) => [c.course_id, c.status]));
  const byCourse = new Map<string, { total: number; done: number }>();
  (lessons ?? []).forEach((l: { id: string; course_id: string }) => {
    const v = byCourse.get(l.course_id) ?? { total: 0, done: 0 };
    v.total += 1;
    if (doneSet.has(l.id)) v.done += 1;
    byCourse.set(l.course_id, v);
  });

  const list = (courses ?? []) as Course[];
  return (
    <div>
      <PageHeader title="Learn" intro="Short video lessons that unlock one at a time. Finish a course to get invited to its contest and earn a certificate." />
      {list.length === 0 ? (
        <p className="card-flat text-dusty">Courses are coming soon.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {list.map((c) => {
            const p = byCourse.get(c.id) ?? { total: 0, done: 0 };
            const pct = p.total ? Math.round((p.done / p.total) * 100) : 0;
            const cert = certBy.get(c.id);
            return (
              <Link key={c.id} href={`/learn/${c.id}`} className="card flex flex-col transition hover:-translate-y-0.5">
                {c.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.image_url} alt="" className="mb-4 h-36 w-full rounded-2xl object-cover" />
                ) : (
                  <div aria-hidden className="mb-4 flex h-36 items-center justify-center rounded-2xl bg-hero-soft font-mono text-4xl font-bold text-pink-light">{'{ }'}</div>
                )}
                <div className="flex flex-wrap gap-2">
                  <span className="pill-gray">{p.total} lesson{p.total === 1 ? '' : 's'}</span>
                  {cert === 'distinction' && <span className="pill-lime">🏆 Distinction</span>}
                  {cert === 'completion' && <span className="pill-lime">🎓 Certified</span>}
                  {cert === 'pending' && <span className="pill-sun">Result pending</span>}
                </div>
                <h2 className="mt-3 font-display text-xl font-bold">{c.title}</h2>
                <p className="mt-1 line-clamp-3 flex-1 text-sm text-dusty">{c.description}</p>
                <div className="mt-4">
                  <ProgressBar pct={pct} label={`${c.title} progress`} />
                  <p className="mt-1 text-xs font-bold text-dusty">{p.done}/{p.total} done</p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
