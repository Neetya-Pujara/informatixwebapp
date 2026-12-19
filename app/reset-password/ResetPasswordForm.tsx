'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Notice } from '@/components/Notice';
import { passwordProblem } from '@/components/site/AuthForm';

export function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const problem = passwordProblem(password);
    if (problem) return setError(problem);
    if (password !== confirm) return setError('The two passwords don’t match.');
    setBusy(true);
    const { error } = await createClient().auth.updateUser({ password });
    if (error) {
      setBusy(false);
      const code = (error as { code?: string }).code;
      if (code === 'same_password') return setError('Choose a password different from your old one.');
      if (code === 'weak_password') return setError('That password is too easy to guess. Use at least 8 characters with letters and numbers.');
      return setError('We could not save the new password. Request a new reset link and try again.');
    }
    router.replace('/dashboard');
    router.refresh();
  }

  return (
    <form onSubmit={save} className="space-y-4">
      {error && <Notice kind="error">{error}</Notice>}
      <div>
        <label htmlFor="new-password" className="label">New password</label>
        <input id="new-password" type="password" required minLength={8} autoComplete="new-password"
          value={password} onChange={(e) => setPassword(e.target.value)} className="input" />
      </div>
      <div>
        <label htmlFor="new-password-2" className="label">Confirm new password</label>
        <input id="new-password-2" type="password" required autoComplete="new-password"
          value={confirm} onChange={(e) => setConfirm(e.target.value)} className="input" />
      </div>
      <button type="submit" disabled={busy} className="btn-primary w-full py-3">{busy ? 'Saving…' : 'Save new password'}</button>
    </form>
  );
}
