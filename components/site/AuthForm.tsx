'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Notice } from '@/components/Notice';

export type AuthMode = 'signup' | 'login';

/**
 * Google or email sign-in. Sign-up and log-in work the same way (Supabase
 * creates the account on first sign-in, then /onboarding collects details);
 * only the wording differs.
 */
export function AuthForm({ mode, initialError, onSwitch }: { mode: AuthMode; initialError?: string; onSwitch?: (m: AuthMode) => void }) {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError ?? '');
  const [info, setInfo] = useState('');

  async function google() {
    setError('');
    setBusy(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setError('Google sign-in is not available right now. Please use your email instead.');
      setBusy(false);
    }
  }

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      // The email may contain a sign-in link (Supabase's default email) or a code
      // (custom template). The link comes back to /auth/callback; the code is typed below.
      options: { shouldCreateUser: true, emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setBusy(false);
    if (error) {
      setError(
        error.status === 429
          ? 'Too many emails requested. Please wait a few minutes and try again.'
          : 'We could not send an email to that address. Check it and try again.',
      );
      return;
    }
    setStep('code');
    setInfo(`We sent an email to ${email.trim()}. Click the sign-in link in it (open it on this device), or enter the code if it has one. It can take a minute to arrive, so check your spam folder too.`);
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'email' });
    if (error) {
      setBusy(false);
      setError('That code is not right or has expired. Try again or request a new one.');
      return;
    }
    router.replace('/dashboard');
    router.refresh();
  }

  const id = `${mode}-email`;
  return (
    <div className="space-y-4">
      {error && <Notice kind="error">{error}</Notice>}
      {info && <Notice kind="success">{info}</Notice>}

      {step === 'email' ? (
        <>
          <button type="button" onClick={google} disabled={busy} className="btn w-full border border-violet-edge bg-white py-3 text-purple hover:border-violet">
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
              <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
              <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
              <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
              <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
            </svg>
            Continue with Google
          </button>
          <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-dusty">
            <span className="h-px flex-1 bg-violet-line" /> or use your email <span className="h-px flex-1 bg-violet-line" />
          </div>
          <form onSubmit={sendCode} className="space-y-4">
            <div>
              <label htmlFor={id} className="label">Email</label>
              <input id={id} type="email" required autoComplete="email" placeholder="you@example.ca"
                value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
            </div>
            <button type="submit" disabled={busy} className="btn-primary w-full py-3">
              {busy ? 'Sending…' : mode === 'signup' ? 'Create My Free Account' : 'Continue My Journey'}
            </button>
          </form>
          <p className="text-center text-sm text-dusty">
            {mode === 'signup' ? (
              <>
                Free to join. No prior coding experience required. Already have an account?{' '}
                {onSwitch ? <button type="button" className="link" onClick={() => onSwitch('login')}>Log in</button> : <a className="link" href="/login">Log in</a>}
              </>
            ) : (
              <>
                New to Informatix Garden?{' '}
                {onSwitch ? <button type="button" className="link" onClick={() => onSwitch('signup')}>Sign up</button> : <a className="link" href="/?join=1">Sign up</a>}
              </>
            )}
          </p>
        </>
      ) : (
        <form onSubmit={verify} className="space-y-4">
          <div>
            <label htmlFor={`${mode}-code`} className="label">Verification code (if your email has one)</label>
            <input id={`${mode}-code`} inputMode="numeric" autoComplete="one-time-code" required pattern="[0-9]{6,10}"
              maxLength={10} placeholder="123456" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              className="input text-center font-mono text-2xl tracking-[0.4em]" />
          </div>
          <button type="submit" disabled={busy || code.length < 6} className="btn-primary w-full py-3">
            {busy ? 'Checking…' : 'Verify and continue'}
          </button>
          <button type="button" className="link block w-full text-center text-sm" onClick={() => { setStep('email'); setCode(''); setInfo(''); }}>
            Use a different email
          </button>
        </form>
      )}
    </div>
  );
}
