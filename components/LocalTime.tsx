'use client';

import { useEffect, useState } from 'react';

type Props = { iso: string; mode?: 'datetime' | 'date' | 'relative' };

function format(iso: string, mode: Props['mode'], timeZone?: string) {
  const d = new Date(iso);
  if (mode === 'date') {
    return d.toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric', timeZone });
  }
  return d.toLocaleString('en-CA', {
    weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
    timeZoneName: 'short', timeZone,
  });
}

/** Renders a date in the viewer's own time zone (Toronto time before the page loads). */
export function LocalTime({ iso, mode = 'datetime' }: Props) {
  const [text, setText] = useState(() => format(iso, mode, 'America/Toronto'));
  useEffect(() => setText(format(iso, mode)), [iso, mode]);
  return (
    <time dateTime={iso} suppressHydrationWarning>
      {text}
    </time>
  );
}
