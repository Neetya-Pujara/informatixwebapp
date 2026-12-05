import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireStudent } from '@/lib/auth';
import { LessonList } from '@/components/student/LessonList';
import { ContestPanel } from '@/components/student/ContestPanel';
import { youtubeId } from '@/lib/utils';
import type { Course, Lesson } from '@/lib/types';

export default async function CoursePage({ params }: { params: { id: string } }) {
  const { supabase, profile } = await requireStudent();
  const { data: course } = await supabase.from('courses').select('*').eq('id', params.id).maybeSingle();
  if (!course) notFound();
  const c = course as Course;

  const [{ data: lessons }, { data: done }, { data: completed }, { data: cert }] = await Promise.all([
    supabase.from('lessons').select('*').eq('course_id', c.id).order('position').order('created_at').order('id'),
    supabase.from('lesson_completions').select('lesson_id'),
    supabase.from('course_progress').select('completed_at').eq('course_id', c.id).eq('user_id', profile.id).maybeSingle(),
    supabase.from('certificate_requests').select('status').eq('course_id', c.id).eq('user_id', profile.id).maybeSingle(),
  ]);
  const doneSet = new Set((done ?? []).map((d: { lesson_id: string }) => d.lesson_id));
  const list = (lessons ?? []) as Lesson[];

  return (
    <div className="max-w-4xl">
      <Link href="/learn" className="link text-sm">← All courses</Link>
      <h1 className="h1 mt-4">{c.title}</h1>
      {c.description && <p className="lead mt-2">{c.description}</p>}
      <p className="mt-2 text-sm font-bold text-dusty">{list.filter((l) => doneSet.has(l.id)).length}/{list.length} lessons done</p>

      <div className="mt-8">
        {list.length === 0 ? (
          <p className="card-flat text-dusty">Lessons are being added. Check back soon.</p>
        ) : (
          <LessonList
            courseId={c.id}
            lessons={list.map((l) => ({
              id: l.id, title: l.title, description: l.description, youtubeUrl: l.youtube_url,
              videoId: youtubeId(l.youtube_url), problemUrl: l.problem_url, done: doneSet.has(l.id),
            }))}
          />
        )}
      </div>

      {completed && (
        <div className="mt-10">
          <ContestPanel
            courseId={c.id}
            contestUrl={c.contest_url}
            status={(cert?.status as 'pending' | 'completion' | 'distinction' | 'rejected' | undefined) ?? 'none'}
            pointsCompletion={c.points_completion}
            pointsDistinction={c.points_distinction}
          />
        </div>
      )}
    </div>
  );
}
