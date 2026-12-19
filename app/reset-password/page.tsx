import Link from 'next/link';
import { getContext } from '@/lib/auth';
import { PublicShell } from '@/components/site/PublicShell';
import { ResetPasswordForm } from './ResetPasswordForm';

export const metadata = { title: 'Choose a new password', robots: { index: false } };

export default async function ResetPasswordPage() {
  const { user } = await getContext();
  return (
    <PublicShell>
      {() => (
        <main className="bg-hero px-4 py-16 sm:py-24">
          <div className="mx-auto w-full max-w-[480px] rounded-2xl border border-violet-line bg-white p-7 shadow-[0_24px_60px_rgba(22,13,51,.35)] sm:p-8">
            <span className="pill-purple">Informatix Garden</span>
            <h1 className="mb-2 mt-3 text-2xl font-extrabold tracking-tight">Choose a new password</h1>
            {user ? (
              <>
                <p className="mb-5 text-sm text-dusty">For {user.email}. At least 8 characters, with letters and numbers.</p>
                <ResetPasswordForm />
              </>
            ) : (
              <p className="text-sm leading-relaxed text-dusty">
                This page opens from the link in a password-reset email. If your link expired or was opened in a different browser,{' '}
                <Link href="/login" className="link">go to log in</Link> and click <strong>Forgot password?</strong> to get a new one.
              </p>
            )}
          </div>
        </main>
      )}
    </PublicShell>
  );
}
