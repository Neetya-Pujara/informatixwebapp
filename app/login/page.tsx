import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Logo } from '@/components/Logo';
import { getContext } from '@/lib/auth';
import { LoginForm } from './LoginForm';

export const metadata = { title: 'Sign up or log in' };

export default async function LoginPage({ searchParams }: { searchParams: { error?: string } }) {
  const { user, isAdmin } = await getContext();
  if (user) redirect(isAdmin ? '/admin' : '/dashboard');

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-purple px-4 py-12">
      <div aria-hidden className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-olive" />
      <div aria-hidden className="absolute -bottom-20 -left-20 h-56 w-56 rounded-full bg-pink/40" />
      <Logo light className="relative mb-8 text-3xl" />
      <div className="relative w-full max-w-md rounded-3xl border-2 border-purple bg-white p-8 shadow-hard-lime">
        <h1 className="font-display text-3xl font-bold">Sign up or log in</h1>
        <p className="mb-6 mt-2 text-sm text-dusty">
          Continue with Google, or enter your email and we&apos;ll send you a verification code. No password needed.
        </p>
        <LoginForm initialError={searchParams.error ? 'Sign-in did not finish. Please try again.' : undefined} />
      </div>
      <Link href="/" className="relative mt-6 text-sm text-cream underline underline-offset-4">← Back to the website</Link>
    </main>
  );
}
