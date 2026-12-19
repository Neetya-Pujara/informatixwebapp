import Link from 'next/link';
import { Logo } from '@/components/Logo';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-hero px-4 text-center text-cream">
      <Logo light className="mb-8 text-3xl" />
      <p className="font-display text-7xl font-extrabold text-pink-light">404</p>
      <h1 className="mt-2 font-display text-3xl font-bold">This page took a wrong turn.</h1>
      <Link href="/" className="btn-primary-lime mt-8">Back to the website</Link>
    </main>
  );
}
