'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { requestCertificate } from '@/app/(student)/actions';

type Status = 'none' | 'pending' | 'completion' | 'distinction' | 'rejected';

export function ContestPanel({ courseId, contestUrl, status, pointsCompletion, pointsDistinction }: {
  courseId: string; contestUrl: string | null; status: Status; pointsCompletion: number; pointsDistinction: number;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState('');

  function done() {
    setError('');
    start(async () => {
      const res = await requestCertificate(courseId);
      if (!res.ok) setError(res.message ?? 'Could not submit.');
      router.refresh();
    });
  }

  return (
    <section className="rounded-2xl border border-violet-line bg-sun p-6 md:p-8">
      <h2 className="font-display text-2xl font-bold">🏁 Course contest</h2>
      {status === 'completion' || status === 'distinction' ? (
        <div className="mt-3 space-y-2">
          <p className="font-display text-xl font-bold">
            {status === 'distinction' ? '🏆 Approved for a certificate of Distinction!' : '🎓 Approved for a certificate of completion!'}
          </p>
          <p className="text-purple/80">Your points have been added. Your certificate will be emailed to you within a few weeks.</p>
        </div>
      ) : status === 'pending' ? (
        <div className="mt-3">
          <span className="pill-purple">Pending review</span>
          <p className="mt-3 text-purple/80">Thanks! Our team is checking your contest score. You&apos;ll get a notification when it&apos;s confirmed.</p>
        </div>
      ) : (
        <div className="mt-3 space-y-4">
          {status === 'rejected' && (
            <p className="rounded-2xl bg-white/70 px-4 py-3 text-sm">We couldn&apos;t confirm a score above 50% last time. If you&apos;ve since competed again, submit again below.</p>
          )}
          <p className="text-purple/85">
            Take the timed contest on DMOJ. Fully solve <strong>more than 50%</strong> of the problems for a certificate of completion
            (+{pointsCompletion} pts), or <strong>80%</strong> for a certificate of Distinction (+{pointsDistinction} pts).
          </p>
          <div className="flex flex-wrap gap-3">
            {contestUrl ? (
              <a href={contestUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">Open the contest ↗</a>
            ) : (
              <span className="text-sm font-bold">The contest link will be posted here soon.</span>
            )}
            <button type="button" className="btn-outline" disabled={pending} onClick={done}>{pending ? 'Submitting…' : 'Done contest'}</button>
          </div>
          {error && <p className="text-sm font-bold text-red-700" role="alert">{error}</p>}
        </div>
      )}
    </section>
  );
}
