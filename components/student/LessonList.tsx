'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { completeLesson } from '@/app/(student)/actions';
import { Notice } from '@/components/Notice';
import { cx } from '@/lib/utils';

type L = { id: string; title: string; description: string; videoId: string | null; youtubeUrl: string; problemUrl: string | null; done: boolean };

export function LessonList({ courseId, lessons }: { courseId: string; lessons: L[] }) {
  const router = useRouter();
  const firstOpen = lessons.findIndex((l) => !l.done);
  const [open, setOpen] = useState<string | null>(lessons[firstOpen === -1 ? 0 : firstOpen]?.id ?? null);
  const [pending, start] = useTransition();
  const [error, setError] = useState('');
  const [celebrate, setCelebrate] = useState(false);

  function complete(lesson: L, index: number) {
    setError('');
    start(async () => {
      const res = await completeLesson(lesson.id, courseId);
      if (!res.ok) {
        setError(res.message ?? 'Could not save.');
        return;
      }
      if (res.courseCompleted) setCelebrate(true);
      setOpen(lessons[index + 1]?.id ?? null);
      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      {error && <Notice kind="error">{error}</Notice>}
      {celebrate && <Notice kind="success">🎉 You finished the course! Your contest invitation is below and on its way to your email.</Notice>}
      {lessons.map((l, i) => {
        const locked = !l.done && i !== firstOpen;
        const isOpen = open === l.id && !locked;
        return (
          <section key={l.id} className={cx('overflow-hidden rounded-3xl border-2 bg-white', isOpen ? 'border-purple' : 'border-purple/15')}>
            <button type="button" disabled={locked} onClick={() => setOpen(isOpen ? null : l.id)} aria-expanded={isOpen}
              className="flex w-full items-center gap-4 px-5 py-4 text-left disabled:cursor-not-allowed">
              <span aria-hidden className={cx('flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display font-bold',
                l.done ? 'bg-lime text-purple' : locked ? 'bg-purple/10 text-dusty' : 'bg-pink text-white')}>
                {l.done ? '✓' : locked ? '🔒' : i + 1}
              </span>
              <span className={cx('flex-1 font-display text-lg font-bold', locked && 'text-dusty')}>{l.title}</span>
              <span className="text-xs font-bold text-dusty">{l.done ? 'Done' : locked ? 'Locked' : 'Up next'}</span>
            </button>
            {isOpen && (
              <div className="space-y-4 border-t-2 border-purple/10 px-5 py-5">
                {l.videoId ? (
                  <div className="aspect-video overflow-hidden rounded-2xl bg-purple">
                    <iframe
                      className="h-full w-full"
                      src={`https://www.youtube-nocookie.com/embed/${l.videoId}?rel=0`}
                      title={l.title}
                      allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <a href={l.youtubeUrl} target="_blank" rel="noopener noreferrer" className="link">Watch the video ↗</a>
                )}
                {l.description && <p className="text-dusty">{l.description}</p>}
                {l.problemUrl && (
                  <p className="rounded-2xl bg-sun/50 px-4 py-3 text-sm">
                    🧩 Practice problem:{' '}
                    <a href={l.problemUrl} target="_blank" rel="noopener noreferrer" className="link break-all">{l.problemUrl}</a>
                  </p>
                )}
                {!l.done && (
                  <button type="button" className="btn-primary" disabled={pending} onClick={() => complete(l, i)}>
                    {pending ? 'Saving…' : 'Mark lesson complete'}
                  </button>
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
