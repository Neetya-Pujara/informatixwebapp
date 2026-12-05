import Link from 'next/link';
import { Logo } from '@/components/Logo';

export const metadata = { title: 'Thanks for your interest' };

export default function NotEligiblePage({ searchParams }: { searchParams: { reason?: string } }) {
  const grade = searchParams.reason === 'grade_ineligible';
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-purple px-4 py-12 text-center">
      <Logo light className="mb-8 text-3xl" />
      <div className="w-full max-w-lg rounded-3xl border-2 border-purple bg-white p-8 shadow-hard-lime">
        <h1 className="font-display text-3xl font-bold">Thanks for your interest!</h1>
        <p className="mt-4 text-dusty">
          {grade
            ? 'Informatix Girls accounts are for students in grades 6 to 12, so we can’t create an account for you right now.'
            : 'Informatix Girls programs are for girls and non-binary students, so we can’t create an account for you.'}
        </p>
        <p className="mt-3 text-dusty">
          If you think this is a mistake, email us at{' '}
          <a href="mailto:informatixgirls@gmail.com" className="link">informatixgirls@gmail.com</a>.
        </p>
        <div className="mt-6 flex flex-col items-center gap-3">
          <form action="/auth/signout" method="post"><button className="btn-primary">Sign out</button></form>
          <Link href="/" className="link text-sm">Back to the website</Link>
        </div>
      </div>
    </main>
  );
}
