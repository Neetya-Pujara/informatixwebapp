import { redirect } from 'next/navigation';
import { Logo } from '@/components/Logo';
import { getContext } from '@/lib/auth';
import { OnboardingForm } from './OnboardingForm';
import type { SignupQuestion } from '@/lib/types';

export const metadata = { title: 'Finish signing up' };

export default async function OnboardingPage() {
  const { supabase, user, profile, isAdmin } = await getContext();
  if (!user) redirect('/login');
  if (isAdmin) redirect('/admin');
  if (profile) redirect('/dashboard');

  const [{ data: questions }, { data: settings }] = await Promise.all([
    supabase.from('signup_questions').select('*').eq('active', true).order('position'),
    supabase.from('app_settings').select('consent_form_url').eq('id', 1).single(),
  ]);

  const meta = (user.user_metadata ?? {}) as { given_name?: string; family_name?: string; full_name?: string };
  const [first = '', ...rest] = (meta.full_name ?? '').split(' ');

  return (
    <main className="min-h-screen bg-cream">
      <header className="bg-night text-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <Logo light label="Informatix Garden" />
          <form action="/auth/signout" method="post"><button className="rounded-xl border border-white/25 px-3.5 py-2 text-sm font-semibold hover:bg-white/10">Log out</button></form>
        </div>
      </header>
      <div className="mx-auto max-w-3xl px-4 py-10">
        <span className="pill-pink">Step 2 of 2 · About you</span>
        <h1 className="h1 mt-3">Tell us about you</h1>
        <p className="lead mb-8 mt-2">It takes about two minutes. Fields marked * are required.</p>
        <OnboardingForm
          email={user.email ?? ''}
          questions={(questions ?? []) as SignupQuestion[]}
          consentUrl={settings?.consent_form_url ?? ''}
          defaultFirst={meta.given_name ?? first}
          defaultLast={meta.family_name ?? rest.join(' ')}
        />
      </div>
    </main>
  );
}
