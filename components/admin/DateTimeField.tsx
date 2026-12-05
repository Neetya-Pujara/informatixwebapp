'use client';

import { useEffect, useState } from 'react';

function toLocalInput(iso?: string | null) {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Date + time in the admin's own time zone; submits an exact ISO timestamp. */
export function DateTimeField({ name, label, defaultValue, required, help }: {
  name: string; label: string; defaultValue?: string | null; required?: boolean; help?: string;
}) {
  // Filled in after the page loads, so the time shown is in the admin's own time zone.
  const [local, setLocal] = useState('');
  const [zone, setZone] = useState('');
  useEffect(() => {
    setLocal(toLocalInput(defaultValue));
    setZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
  }, [defaultValue]);
  const iso = local ? new Date(local).toISOString() : '';
  return (
    <div>
      <label htmlFor={`${name}_local`} className="label">{label}{required && ' *'}</label>
      <input id={`${name}_local`} type="datetime-local" required={required} value={local}
        onChange={(e) => setLocal(e.target.value)} className="input" />
      <input type="hidden" name={name} value={iso} />
      <p className="help">{help ? `${help} ` : ''}{zone && `Your time zone: ${zone}`}</p>
    </div>
  );
}
