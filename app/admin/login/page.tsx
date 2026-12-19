import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Logo } from '@/components/Logo';
import { getContext } from '@/lib/auth';
import { AdminLoginForm } from './AdminLoginForm';

export const metadata = { title: 'Admin log in', robots: { index: false } };

export default async function AdminLoginPage({ searchParams }: { searchParams: { error?: string } }) {
  const { user, isAdmin } = await getContext();
  if (user && isAdmin) redirect('/admin');

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-hero px-4 py-12">
      <Logo light className="mb-2 text-3xl" />
      <p className="mb-8 text-sm font-bold uppercase tracking-widest text-pink-light">Admin</p>
      <div className="w-full max-w-md rounded-2xl border border-violet-line bg-white p-8 shadow-soft">
        <h1 className="mb-6 font-display text-3xl font-bold">Log in as admin</h1>
        <AdminLoginForm
          initialError={
            searchParams.error === 'not_admin'
              ? 'You are signed in with an account that is not an admin. Sign out first, then log in with your admin account.'
              : undefined
          }
        />
        {user && !isAdmin && (
          <form action="/auth/signout" method="post" className="mt-4">
            <button className="link w-full text-center text-sm">Sign out of the current account</button>
          </form>
        )}
      </div>
      <Link href="/" className="mt-6 text-sm text-cream underline underline-offset-4">← Back to the website</Link>
    </main>
  );
}
