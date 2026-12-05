'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { setProblemCheck } from '@/app/(student)/actions';
import { Notice } from '@/components/Notice';
import { cx } from '@/lib/utils';

type Item = { id: string; title: string; url: string; checked: boolean };

export function ProblemChecklist({ setId, items, canCheck, reason }: { setId: string; items: Item[]; canCheck: boolean; reason?: string }) {
  const router = useRouter();
  const [state, setState] = useState(() => Object.fromEntries(items.map((i) => [i.id, i.checked])));
  const [pending, start] = useTransition();
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  function toggle(id: string, value: boolean) {
    setError('');
    setState((s) => ({ ...s, [id]: value }));
    start(async () => {
      const res = await setProblemCheck(id, setId, value);
      if (!res.ok) {
        setState((s) => ({ ...s, [id]: !value }));
        setError(res.message ?? 'Could not save.');
        return;
      }
      if (res.completed) {
        setDone(true);
        router.refresh();
      }
    });
  }

  return (
    <div className="space-y-4">
      {!canCheck && reason && <Notice>{reason}</Notice>}
      {error && <Notice kind="error">{error}</Notice>}
      {done && <Notice kind="success">🎉 Problem set complete! Your points have been added.</Notice>}
      <ol className="space-y-3">
        {items.map((item, i) => (
          <li key={item.id} className={cx('flex items-center gap-4 rounded-2xl border-2 bg-white px-4 py-3', state[item.id] ? 'border-olive/40' : 'border-purple/15')}>
            <input
              id={`p-${item.id}`} type="checkbox" className="h-6 w-6 shrink-0 accent-pink disabled:cursor-not-allowed"
              checked={state[item.id]} disabled={!canCheck || pending}
              onChange={(e) => toggle(item.id, e.target.checked)}
              aria-label={`Mark “${item.title}” as accepted`}
            />
            <span className="w-6 font-display font-bold text-dusty">{i + 1}</span>
            <a href={item.url} target="_blank" rel="noopener noreferrer" className={cx('flex-1 font-bold hover:text-pink-deep', state[item.id] && 'text-dusty line-through')}>
              {item.title} <span aria-hidden className="text-sm">↗</span>
            </a>
            <span className="hidden text-xs text-dusty sm:inline">{new URL(item.url).hostname.replace('www.', '')}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
