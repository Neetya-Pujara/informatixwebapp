'use client';

import { useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { setAvatar } from '@/app/(student)/actions';
import { Avatar } from '@/components/Avatar';

const TYPES = ['image/png', 'image/jpeg', 'image/webp'];

export function AvatarUpload({ userId, url, first, last }: { userId: string; url: string | null; first: string; last: string }) {
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState('');

  async function onFile(file: File | undefined) {
    setError('');
    if (!file) return;
    if (!TYPES.includes(file.type)) return setError('Please choose a PNG, JPG or WebP image.');
    if (file.size > 2 * 1024 * 1024) return setError('Please choose an image under 2 MB.');
    start(async () => {
      const supabase = createClient();
      const ext = file.type.split('/')[1].replace('jpeg', 'jpg');
      const path = `${userId}/${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage.from('avatars').upload(path, file, { contentType: file.type });
      if (upErr) return setError('Upload failed. Please try again.');
      const { data } = supabase.storage.from('avatars').getPublicUrl(path);
      const res = await setAvatar(data.publicUrl);
      if (!res.ok) return setError(res.message ?? 'Could not save your photo.');
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <Avatar url={url} first={first} last={last} size={128} className="border-4" />
      <input ref={input} type="file" accept={TYPES.join(',')} className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} aria-label="Upload a headshot" />
      <div className="flex gap-3">
        <button type="button" className="btn-outline btn-sm" disabled={pending} onClick={() => input.current?.click()}>
          {pending ? 'Uploading…' : url ? 'Change photo' : 'Add headshot'}
        </button>
        {url && (
          <button type="button" className="link text-sm" disabled={pending}
            onClick={() => start(async () => { await setAvatar(null); router.refresh(); })}>
            Remove
          </button>
        )}
      </div>
      {error && <p className="text-sm font-bold text-red-700" role="alert">{error}</p>}
      <p className="max-w-[16rem] text-center text-xs text-dusty">Your photo is shown on the leaderboard to other students.</p>
    </div>
  );
}
