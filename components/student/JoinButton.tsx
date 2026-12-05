'use client';

import { useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { joinProblemSet } from '@/app/(student)/actions';

/** "I'm in" with a confirmation pop-up asking the student to commit to the deadline. */
export function JoinButton({ setId, title, deadlineText, count, points, goToDetails = false }: {
  setId: string; title: string; deadlineText: string; count: number; points: number; goToDetails?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState('');

  function confirm() {
    setError('');
    start(async () => {
      const res = await joinProblemSet(setId);
      if (!res.ok) {
        setError(res.message ?? 'Could not join.');
        return;
      }
      dialog.current?.close();
      if (goToDetails) router.push(`/practice/${setId}`);
      else router.refresh();
    });
  }

  return (
    <>
      <button type="button" className="btn-primary btn-sm" onClick={() => dialog.current?.showModal()}>I&apos;m in</button>
      <dialog ref={dialog} className="w-[min(92vw,28rem)] rounded-3xl border-2 border-purple p-0 shadow-hard-lime backdrop:bg-purple/60">
        <div className="p-7">
          <h2 className="font-display text-2xl font-bold">Ready to commit?</h2>
          <p className="mt-3 text-dusty">
            You&apos;re joining <strong className="text-purple">{title}</strong>. Can you solve all {count} problem{count === 1 ? '' : 's'} by{' '}
            <strong className="text-purple">{deadlineText}</strong>?
          </p>
          <p className="mt-2 text-sm text-dusty">Tick every problem before the deadline to earn {points} points.</p>
          {error && <p className="mt-3 text-sm font-bold text-red-700" role="alert">{error}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="btn-primary" disabled={pending} onClick={confirm}>{pending ? 'Joining…' : 'Yes, I’m in!'}</button>
            <button type="button" className="btn-outline" onClick={() => dialog.current?.close()}>Not yet</button>
          </div>
        </div>
      </dialog>
    </>
  );
}
