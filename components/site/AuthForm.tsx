'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Notice } from '@/components/Notice';

export type AuthMode = 'signup' | 'login';

// Must match Supabase -> Authentication -> Sign In / Providers -> Email
// (minimum length 8, letters and digits).
export function passwordProblem(pw: string): string | null {
  if (pw.length < 8) return 'Use at least 8 characters.';
  if (!/[a-zA-Z]/.test(pw) || !/[0-9]/.test(pw)) return 'Use at least one letter and one number.';
  return null;
}

/** Set before asking for a reset email; /auth/callback reads it to open the new-password page. */
function markResetRequested() {
  document.cookie = `ig_pw_reset=1; Max-Age=3600; Path=/; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
}

function GoogleButton({ busy, onClick }: { busy: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} disabled={busy} className="btn w-full border border-violet-edge bg-white py-3 text-purple hover:border-violet">
      <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
        <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
      </svg>
      Continue with Google
    </button>
  );
}

/**
 * Sign up: email + password (or Google) -> confirmation email -> /onboarding.
 * Log in: email + password (or Google). Forgot password: reset email -> /reset-password.
 */
export function AuthForm({ mode, initialError, initialInfo, onSwitch }: {
  mode: AuthMode; initialError?: string; initialInfo?: string; onSwitch?: (m: AuthMode) => void;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [view, setView] = useState<'form' | 'forgot' | 'sent'>('form');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError ?? '');
  const [info, setInfo] = useState(initialInfo ?? '');
  const [unconfirmed, setUnconfirmed] = useState(false);
  const callback = () => `${window.location.origin}/auth/callback`;
  const reset = () => { setError(''); setInfo(''); setUnconfirmed(false); };

  async function google() {
    reset();
    setBusy(true);
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: callback() } });
    if (error) {
      setError('Google sign-in is not available right now. Please use your email and password instead.');
      setBusy(false);
    }
  }

  async function signUp(e: React.FormEvent) {
    e.preventDefault();
    reset();
    const problem = passwordProblem(password);
    if (problem) return setError(problem);
    if (password !== confirm) return setError('The two passwords don’t match.');
    setBusy(true);
    const { error } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: callback() } });
    setBusy(false);
    if (error) {
      if (error.status === 429) return setError('Too many attempts. Please wait a few minutes and try again.');
      if ((error as { code?: string }).code === 'weak_password') return setError('That password is too easy to guess. Use at least 8 characters with letters and numbers.');
      return setError('We could not create the account. Check the email address and try again.');
    }
    // Supabase answers the same way for an email that already has an account, so this
    // message stays neutral (it never reveals whether an email is registered).
    setView('sent');
    setInfo(`We sent a confirmation email to ${email.trim()}. Click the link in it to confirm your account (open it on this device). It can take a minute to arrive, so check your spam folder too.`);
  }

  async function logIn(e: React.FormEvent) {
    e.preventDefault();
    reset();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      setBusy(false);
      const code = (error as { code?: string }).code;
      if (code === 'email_not_confirmed' || /not confirmed/i.test(error.message)) {
        setUnconfirmed(true);
        return setError('Please confirm your email first: click the link in the email we sent when you signed up.');
      }
      if (error.status === 429) return setError('Too many attempts. Please wait a few minutes and try again.');
      return setError('Email or password is incorrect.');
    }
    router.replace('/dashboard');
    router.refresh();
  }

  async function resendConfirmation() {
    reset();
    setBusy(true);
    await supabase.auth.resend({ type: 'signup', email: email.trim(), options: { emailRedirectTo: callback() } });
    setBusy(false);
    setInfo(`If ${email.trim()} has an account waiting for confirmation, we sent a new confirmation email.`);
  }

  async function sendReset(e: React.FormEvent) {
    e.preventDefault();
    reset();
    setBusy(true);
    markResetRequested();
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: callback() });
    setBusy(false);
    if (error?.status === 429) return setError('Too many emails requested. Please wait a few minutes and try again.');
    setView('sent');
    setInfo(`If ${email.trim()} has an account, we sent it a link to choose a new password. Open it on this device. Check your spam folder too.`);
  }

  const id = (k: string) => `${mode}-${k}`;
  const switchLink = (target: AuthMode, label: string) =>
    onSwitch ? <button type="button" className="link" onClick={() => onSwitch(target)}>{label}</button>
      : <a className="link" href={target === 'signup' ? '/?join=1' : '/login'}>{label}</a>;

  return (
    <div className="space-y-4">
      {error && <Notice kind="error">{error}</Notice>}
      {info && <Notice kind="success">{info}</Notice>}

      {view === 'sent' && (
        <button type="button" className="link block w-full text-center text-sm" onClick={() => { setView('form'); reset(); setPassword(''); setConfirm(''); }}>
          ← Back
        </button>
      )}

      {view === 'forgot' && (
        <form onSubmit={sendReset} className="space-y-4">
          <p className="text-sm text-dusty">Enter your account email and we&apos;ll send you a link to choose a new password.</p>
          <div>
            <label htmlFor={id('reset-email')} className="label">Email</label>
            <input id={id('reset-email')} type="email" required autoComplete="email" placeholder="you@example.ca"
              value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
          </div>
          <button type="submit" disabled={busy} className="btn-primary w-full py-3">{busy ? 'Sending…' : 'Send reset link'}</button>
          <button type="button" className="link block w-full text-center text-sm" onClick={() => { setView('form'); reset(); }}>← Back to log in</button>
        </form>
      )}

      {view === 'form' && (
        <>
          <GoogleButton busy={busy} onClick={google} />
          <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-dusty">
            <span className="h-px flex-1 bg-violet-line" /> or use your email <span className="h-px flex-1 bg-violet-line" />
          </div>
          <form onSubmit={mode === 'signup' ? signUp : logIn} className="space-y-4">
            <div>
              <label htmlFor={id('email')} className="label">Email</label>
              <input id={id('email')} type="email" required autoComplete="email" placeholder="you@example.ca"
                value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
            </div>
            <div>
              <div className="mb-1 flex items-baseline justify-between gap-3">
                <label htmlFor={id('password')} className="text-sm font-bold">Password</label>
                {mode === 'login' && (
                  <button type="button" className="link text-xs" onClick={() => { setView('forgot'); reset(); }}>Forgot password?</button>
                )}
              </div>
              <input id={id('password')} type="password" required minLength={mode === 'signup' ? 8 : undefined}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                value={password} onChange={(e) => setPassword(e.target.value)} className="input"
                aria-describedby={mode === 'signup' ? id('pw-help') : undefined} />
              {mode === 'signup' && <p id={id('pw-help')} className="help">At least 8 characters, with letters and numbers.</p>}
            </div>
            {mode === 'signup' && (
              <div>
                <label htmlFor={id('confirm')} className="label">Confirm password</label>
                <input id={id('confirm')} type="password" required autoComplete="new-password"
                  value={confirm} onChange={(e) => setConfirm(e.target.value)} className="input" />
              </div>
            )}
            <button type="submit" disabled={busy} className="btn-primary w-full py-3">
              {busy ? 'Please wait…' : mode === 'signup' ? 'Create My Free Account' : 'Continue My Journey'}
            </button>
          </form>
          {unconfirmed && (
            <button type="button" disabled={busy} onClick={resendConfirmation} className="link block w-full text-center text-sm">
              Send the confirmation email again
            </button>
          )}
          <p className="text-center text-sm text-dusty">
            {mode === 'signup' ? (
              <>Free to join. No prior coding experience required. Already have an account? {switchLink('login', 'Log in')}</>
            ) : (
              <>New to Informatix Garden? {switchLink('signup', 'Sign up')}</>
            )}
          </p>
        </>
      )}
    </div>
  );
}
