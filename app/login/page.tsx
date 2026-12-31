import { redirect } from 'next/navigation';
import { getContext } from '@/lib/auth';
import { PublicShell } from '@/components/site/PublicShell';
import { LoginForm } from './LoginForm';
import { LINK_NOTICES, type LinkNotice } from '@/lib/authLinks';

export const metadata = { title: 'Log in' };

// Full log-in page: where signed-out students are sent, and where email links
// land with a message (see lib/authLinks.ts) when they can't sign in directly.
export default async function LoginPage({ searchParams }: { searchParams: { notice?: string; error?: string } }) {
  const { user, isAdmin } = await getContext();
  if (user) redirect(isAdmin ? '/admin' : '/dashboard');
  // Older links used ?error=callback / ?error=reset.
  const raw = searchParams.notice ?? (searchParams.error === 'reset' ? 'reset_other_device' : searchParams.error ? 'link' : undefined);
  const notice = raw && raw in LINK_NOTICES ? (raw as LinkNotice) : undefined;

  return (
    <PublicShell>
      {() => (
        <main className="bg-hero px-4 py-16 sm:py-24">
          <div className="mx-auto w-full max-w-[480px] rounded-2xl border border-violet-line bg-white p-7 shadow-[0_24px_60px_rgba(22,13,51,.35)] sm:p-8">
            <span className="pill-purple">Informatix Garden</span>
            <h1 className="mb-2 mt-3 text-2xl font-extrabold tracking-tight">Welcome Back. Ready for Your Next Challenge?</h1>
            <p className="mb-5 text-sm leading-relaxed text-dusty">Pick up where you left off, explore new learning opportunities, and keep building your skills.</p>
            <LoginForm notice={notice} />
          </div>
        </main>
      )}
    </PublicShell>
  );
}
