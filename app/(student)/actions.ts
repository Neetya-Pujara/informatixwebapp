'use server';

import { revalidatePath } from 'next/cache';
import { requireStudent } from '@/lib/auth';
import { sendEmail } from '@/lib/email';
import { siteUrl } from '@/lib/utils';

type Result = { ok: boolean; message?: string };

const ERRORS: Record<string, string> = {
  not_found: 'This item is no longer available.',
  deadline_passed: 'The deadline for this problem set has passed.',
  not_enrolled: 'Click “I’m in” first to join this problem set.',
  already_completed: 'You already completed this problem set.',
  locked: 'Finish the previous lesson first.',
  course_not_completed: 'Finish every lesson in the course first.',
  not_a_student: 'Only student accounts can do this.',
};

export async function joinProblemSet(setId: string): Promise<Result> {
  const { supabase } = await requireStudent();
  const { data, error } = await supabase.rpc('join_problem_set', { p_set: setId });
  if (error) return { ok: false, message: 'Something went wrong. Please try again.' };
  revalidatePath('/practice');
  revalidatePath(`/practice/${setId}`);
  return data === 'ok' ? { ok: true } : { ok: false, message: ERRORS[data as string] ?? 'Could not join.' };
}

export async function setProblemCheck(problemId: string, setId: string, checked: boolean): Promise<Result & { completed?: boolean }> {
  const { supabase } = await requireStudent();
  const { data, error } = await supabase.rpc('set_problem_check', { p_problem: problemId, p_checked: checked });
  if (error) return { ok: false, message: 'Something went wrong. Please try again.' };
  const res = data as { ok?: boolean; error?: string; completed?: boolean };
  revalidatePath(`/practice/${setId}`);
  revalidatePath('/practice');
  if (res.completed) revalidatePath('/', 'layout');
  return res.ok ? { ok: true, completed: res.completed } : { ok: false, message: ERRORS[res.error ?? ''] ?? 'Could not save.' };
}

export async function completeLesson(lessonId: string, courseId: string): Promise<Result & { courseCompleted?: boolean }> {
  const { supabase, profile } = await requireStudent();
  const { data, error } = await supabase.rpc('complete_lesson', { p_lesson: lessonId });
  if (error) return { ok: false, message: 'Something went wrong. Please try again.' };
  const res = data as { ok?: boolean; error?: string; newly_completed?: boolean; course_completed?: boolean };
  if (!res.ok) return { ok: false, message: ERRORS[res.error ?? ''] ?? 'Could not save.' };

  if (res.newly_completed) {
    const { data: course } = await supabase.from('courses').select('title, contest_url').eq('id', courseId).single();
    if (course) {
      await sendEmail({
        to: profile.email,
        subject: `You finished ${course.title}! Here's your contest invitation`,
        heading: `Congratulations, ${profile.first_name}!`,
        paragraphs: [
          `You completed every lesson in ${course.title}. You're invited to take part in the course's timed DMOJ contest.`,
          'Solve more than 50% of the problems fully to earn a certificate of completion, or 80% for a certificate of Distinction. When you finish the contest, go back to the course page and click "Done contest" so our team can confirm your score.',
        ],
        button: course.contest_url
          ? { label: 'Open the contest', url: course.contest_url }
          : { label: 'Go to the course', url: `${siteUrl()}/learn/${courseId}` },
      });
    }
    revalidatePath('/', 'layout');
  }
  revalidatePath(`/learn/${courseId}`);
  revalidatePath('/learn');
  return { ok: true, courseCompleted: res.course_completed };
}

export async function requestCertificate(courseId: string): Promise<Result> {
  const { supabase } = await requireStudent();
  const { data, error } = await supabase.rpc('request_certificate', { p_course: courseId });
  if (error) return { ok: false, message: 'Something went wrong. Please try again.' };
  revalidatePath(`/learn/${courseId}`);
  return data === 'course_not_completed' ? { ok: false, message: ERRORS.course_not_completed } : { ok: true };
}

export async function updateNickname(form: FormData) {
  const { supabase, profile } = await requireStudent();
  const nickname = String(form.get('nickname') ?? '').trim().slice(0, 40);
  await supabase.from('profiles').update({ nickname: nickname || null }).eq('id', profile.id);
  revalidatePath('/', 'layout');
}

export async function setAvatar(url: string | null): Promise<Result> {
  const { supabase, profile } = await requireStudent();
  if (url !== null) {
    // Only accept files from this student's own folder in our storage bucket.
    const base = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${profile.id}/`;
    if (!url.startsWith(base)) return { ok: false, message: 'Invalid photo.' };
  }
  const { error } = await supabase.from('profiles').update({ avatar_url: url }).eq('id', profile.id);
  if (error) return { ok: false, message: 'Could not save your photo.' };
  revalidatePath('/', 'layout');
  return { ok: true };
}

export async function markNotificationsRead() {
  const { supabase } = await requireStudent();
  await supabase.rpc('mark_notifications_read');
  revalidatePath('/', 'layout');
}
