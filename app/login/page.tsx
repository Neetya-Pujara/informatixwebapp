import { redirect } from 'next/navigation';
import { getContext } from '@/lib/auth';
import { PublicShell } from '@/components/site/PublicShell';
import { LoginForm } from './LoginForm';

export const metadata = { title: 'Log in' };

// Full log-in page: where email sign-in links and Google sign-in come back to
// if something goes wrong, and where signed-out students are sent.
const MESSAGES: Record<string, string> = {
  callback: 'That link didn’t work. It may have expired, been used already, or been opened in a different browser. If you were confirming your email, it may already be confirmed, so try logging in below.',
  reset: 'That password-reset link didn’t work. It may have expired or been opened in a different browser. Click “Forgot password?” to get a new one, and open it on this device.',
};

export default async function LoginPage({ searchParams }: { searchParams: { error?: string } }) {
  const { user, isAdmin } = await getContext();
  if (user) redirect(isAdmin ? '/admin' : '/dashboard');

  return (
    <PublicShell>
      {() => (
        <main className="bg-hero px-4 py-16 sm:py-24">
          <div className="mx-auto w-full max-w-[480px] rounded-2xl border border-violet-line bg-white p-7 shadow-[0_24px_60px_rgba(22,13,51,.35)] sm:p-8">
            <span className="pill-purple">Informatix Garden</span>
            <h1 className="mb-2 mt-3 text-2xl font-extrabold tracking-tight">Welcome Back. Ready for Your Next Challenge?</h1>
            <p className="mb-5 text-sm leading-relaxed text-dusty">Pick up where you left off, explore new learning opportunities, and keep building your skills.</p>
            <LoginForm initialError={searchParams.error ? MESSAGES[searchParams.error] ?? 'Sign-in did not finish. Please try again.' : undefined} />
          </div>
        </main>
      )}
    </PublicShell>
  );
}
