'use client';

import { useRef, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

const TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

async function upload(file: File): Promise<string> {
  if (!TYPES.includes(file.type)) throw new Error('Use a PNG, JPG, WebP or GIF image.');
  if (file.size > 5 * 1024 * 1024) throw new Error('Images must be under 5 MB.');
  const supabase = createClient();
  const ext = file.type.split('/')[1].replace('jpeg', 'jpg');
  const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from('media').upload(path, file, { contentType: file.type });
  if (error) throw new Error('Upload failed. Check you are logged in as admin.');
  return supabase.storage.from('media').getPublicUrl(path).data.publicUrl;
}

/** Single image -> hidden input with its public URL. */
export function ImageUpload({ name, label, defaultValue }: { name: string; label: string; defaultValue?: string | null }) {
  const [url, setUrl] = useState(defaultValue ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const ref = useRef<HTMLInputElement>(null);

  async function onFile(f?: File) {
    if (!f) return;
    setError('');
    setBusy(true);
    try { setUrl(await upload(f)); } catch (e) { setError((e as Error).message); }
    setBusy(false);
    if (ref.current) ref.current.value = '';
  }

  return (
    <div>
      <span className="label">{label}</span>
      <input type="hidden" name={name} value={url} />
      <div className="flex flex-wrap items-center gap-4">
        {url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" className="h-20 w-32 rounded-xl border-2 border-purple/20 object-cover" />
        )}
        <input ref={ref} type="file" accept={TYPES.join(',')} className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} aria-label={label} />
        <button type="button" className="btn-outline btn-sm" disabled={busy} onClick={() => ref.current?.click()}>
          {busy ? 'Uploading…' : url ? 'Replace image' : 'Upload image'}
        </button>
        {url && <button type="button" className="link text-sm" onClick={() => setUrl('')}>Remove</button>}
      </div>
      {error && <p className="mt-1 text-sm font-bold text-red-700">{error}</p>}
    </div>
  );
}

/** Several images -> one hidden input per URL (same name). */
export function MultiImageUpload({ name, label, defaultValue = [] }: { name: string; label: string; defaultValue?: string[] }) {
  const [urls, setUrls] = useState<string[]>(defaultValue);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const ref = useRef<HTMLInputElement>(null);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setError('');
    setBusy(true);
    const added: string[] = [];
    for (const f of Array.from(files)) {
      try { added.push(await upload(f)); } catch (e) { setError((e as Error).message); }
    }
    setUrls((u) => [...u, ...added]);
    setBusy(false);
    if (ref.current) ref.current.value = '';
  }

  return (
    <div>
      <span className="label">{label}</span>
      {urls.map((u) => <input key={u} type="hidden" name={name} value={u} />)}
      <ul className="mb-3 flex flex-wrap gap-3">
        {urls.map((u) => (
          <li key={u} className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={u} alt="" className="h-20 w-20 rounded-xl border-2 border-purple/20 object-cover" />
            <button type="button" aria-label="Remove photo" onClick={() => setUrls((x) => x.filter((y) => y !== u))}
              className="absolute -right-2 -top-2 h-6 w-6 rounded-full bg-purple text-xs font-bold text-cream">×</button>
          </li>
        ))}
      </ul>
      <input ref={ref} type="file" multiple accept={TYPES.join(',')} className="sr-only" onChange={(e) => onFiles(e.target.files)} aria-label={label} />
      <button type="button" className="btn-outline btn-sm" disabled={busy} onClick={() => ref.current?.click()}>
        {busy ? 'Uploading…' : 'Add photos'}
      </button>
      {error && <p className="mt-1 text-sm font-bold text-red-700">{error}</p>}
    </div>
  );
}
