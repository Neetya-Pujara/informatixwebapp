'use client';

import { useTransition } from 'react';
import { markNotificationsRead } from '@/app/(student)/actions';

export function MarkReadButton() {
  const [pending, start] = useTransition();
  return (
    <button className="link text-sm" disabled={pending} onClick={() => start(() => markNotificationsRead())}>
      {pending ? 'Saving…' : 'Mark all read'}
    </button>
  );
}
