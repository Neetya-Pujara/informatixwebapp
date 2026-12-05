import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { saveLesson, deleteLesson } from '../../actions';
import { AdminHeader, Flash, type SP } from '@/components/admin/Flash';
import { CourseForm } from '@/components/admin/CourseForm';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { ConfirmButton } from '@/components/admin/ConfirmButton';
import { youtubeId } from '@/lib/utils';
import type { Course, Lesson } from '@/lib/types';

function LessonFields({ l, courseId, nextPos }: { l?: Lesson; courseId: string; nextPos: number }) {
  const k = l?.id ?? 'new';
  return (
    <>
      {l && <input type="hidden" name="id" value={l.id} />}
      <input type="hidden" name="course_id" value={courseId} />
      <div className="grid gap-3 md:grid-cols-[4rem_1fr]">
        <div><label className="label text-xs" htmlFor={`pos-${k}`}>Order</label><input id={`pos-${k}`} name="position" type="number" defaultValue={l?.position ?? nextPos} className="input px-2" /></div>
        <div><label className="label text-xs" htmlFor={`t-${k}`}>Lesson title</label><input id={`t-${k}`} name="title" required defaultValue={l?.title} className="input" /></div>
      </div>
      <div><label className="label text-xs" htmlFor={`y-${k}`}>YouTube link</label><input id={`y-${k}`} name="youtube_url" type="url" required defaultValue={l?.youtube_url} className="input" placeholder="https://www.youtube.com/watch?v=…" /></div>
      <div><label className="label text-xs" htmlFor={`p-${k}`}>Practice problem link (optional)</label><input id={`p-${k}`} name="problem_url" type="url" defaultValue={l?.problem_url ?? ''} className="input" placeholder="https://dmoj.ca/problem/…" /></div>
      <div><label className="label text-xs" htmlFor={`d-${k}`}>Notes (optional)</label><textarea id={`d-${k}`} name="description" rows={2} defaultValue={l?.description} className="input" /></div>
    </>
  );
}

export default async function EditCourse({ params, searchParams }: { params: { id: string }; searchParams: SP }) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from('courses').select('*').eq('id', params.id).maybeSingle();
  if (!data) notFound();
  const c = data as Course;
  const { data: ls } = await supabase.from('lessons').select('*').eq('course_id', c.id).order('position').order('created_at').order('id');
  const lessons = (ls ?? []) as Lesson[];
  const nextPos = (lessons.at(-1)?.position ?? 0) + 1;

  return (
    <div className="max-w-3xl">
      <Link href="/admin/learn" className="link text-sm">← Courses</Link>
      <AdminHeader title={c.title} />
      <Flash sp={searchParams} />
      <CourseForm c={c} />

      <section className="card-flat mt-10 space-y-5">
        <h2 className="font-display text-xl font-bold">Lessons ({lessons.length})</h2>
        <p className="-mt-3 text-sm text-dusty">Students unlock lessons in this order. Adding a lesson after students finished the course does not take their completion away.</p>
        {lessons.map((l, i) => (
          <details key={l.id} className="rounded-2xl border-2 border-purple/10 p-4">
            <summary className="cursor-pointer font-bold">
              {i + 1}. {l.title} {!youtubeId(l.youtube_url) && <span className="pill-pink ml-2">video link not recognised</span>}
            </summary>
            <form action={saveLesson} className="mt-4 space-y-3">
              <LessonFields l={l} courseId={c.id} nextPos={nextPos} />
              <SubmitButton className="btn-outline btn-sm">Save lesson</SubmitButton>
            </form>
            <form action={deleteLesson} className="mt-2 text-right">
              <input type="hidden" name="id" value={l.id} />
              <input type="hidden" name="course_id" value={c.id} />
              <ConfirmButton message={`Delete lesson “${l.title}”?`} className="link text-xs text-red-700">Delete lesson</ConfirmButton>
            </form>
          </details>
        ))}
        <form action={saveLesson} className="space-y-3 rounded-2xl bg-sun/40 p-4">
          <p className="font-bold">Add a lesson</p>
          <LessonFields courseId={c.id} nextPos={nextPos} />
          <SubmitButton className="btn-primary btn-sm">+ Add lesson</SubmitButton>
        </form>
      </section>
    </div>
  );
}
