'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isHttpsUrl } from '@/lib/utils';
import type { SignupQuestion } from '@/lib/types';
import { locationFromForm } from '@/lib/countries';

export type OnboardingState = { error?: string };

const MESSAGES: Record<string, string> = {
  missing_fields: 'Please fill in every required field.',
  too_long: 'One of your answers is too long. Please shorten it.',
  missing_answers: 'Please answer all the required questions.',
  invalid_answers: 'Something went wrong with your answers. Please try again.',
  consent_required: 'A parent or guardian needs to tick the consent box before you can join.',
  already_registered: '',
  admin_account: 'This is an admin account. Use the admin login instead.',
  not_authenticated: 'Your session expired. Please sign in again.',
};

export async function completeOnboarding(_prev: OnboardingState, form: FormData): Promise<OnboardingState> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: questions } = await supabase
    .from('signup_questions').select('*').eq('active', true).order('position');

  const answers: Record<string, string | string[]> = {};
  for (const q of (questions ?? []) as SignupQuestion[]) {
    if (q.kind === 'multi_choice') {
      const values = form.getAll(`q_${q.id}`).map(String).filter((v) => q.options.includes(v));
      if (values.length) answers[q.id] = values;
    } else {
      const value = String(form.get(`q_${q.id}`) ?? '').trim().slice(0, 2000);
      if (!value) continue;
      if (q.kind === 'single_choice' && !q.options.includes(value)) continue;
      if (q.kind === 'url' && !isHttpsUrl(value)) {
        return { error: `“${q.label}” needs to be a full link starting with https://` };
      }
      answers[q.id] = value;
    }
  }

  const pronounChoice = String(form.get('pronouns') ?? '');
  const pronouns = pronounChoice === 'self' ? String(form.get('pronouns_self') ?? '').trim() : pronounChoice;

  const location = locationFromForm(String(form.get('country') ?? ''), String(form.get('province') ?? ''));
  if (!location) return { error: 'Please choose your country (and province or territory if you live in Canada).' };

  const { data: result, error } = await supabase.rpc('complete_onboarding', {
    p_first_name: String(form.get('first_name') ?? ''),
    p_last_name: String(form.get('last_name') ?? ''),
    p_nickname: String(form.get('nickname') ?? ''),
    p_pronouns: pronouns,
    p_city: String(form.get('city') ?? ''),
    p_province: location, // stored as "Ontario, Canada" or the country name
    p_grade: Number(form.get('grade') ?? 0),
    p_parental_consent: form.get('parental_consent') === 'on',
    p_answers: answers,
  });

  if (error) return { error: 'Something went wrong on our side. Please try again in a moment.' };
  if (result === 'ok' || result === 'already_registered') redirect('/dashboard');
  if (result === 'grade_ineligible' || result === 'pronouns_ineligible') redirect(`/not-eligible?reason=${result}`);
  return { error: MESSAGES[result as string] || 'Please check your answers and try again.' };
}
