'use client';

import { useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { completeOnboarding, type OnboardingState } from './actions';
import { Notice } from '@/components/Notice';
import { COUNTRIES, CANADIAN_PROVINCES } from '@/lib/countries';
import type { SignupQuestion } from '@/lib/types';

const PRONOUNS = ['she/her', 'they/them', 'she/they'];

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary w-full md:w-auto">
      {pending ? 'Creating your account…' : 'Create My Account'}
    </button>
  );
}

function Required() {
  return <span className="text-pink-deep" aria-hidden> *</span>;
}

export function OnboardingForm({
  email, questions, consentUrl, defaultFirst, defaultLast,
}: { email: string; questions: SignupQuestion[]; consentUrl: string; defaultFirst: string; defaultLast: string }) {
  const [state, action] = useFormState<OnboardingState, FormData>(completeOnboarding, {});
  const [pronoun, setPronoun] = useState('');
  const [country, setCountry] = useState('');

  return (
    <form action={action} className="space-y-8">
      {state.error && <Notice kind="error">{state.error}</Notice>}

      <fieldset className="card-flat space-y-5">
        <legend className="px-2 font-display text-xl font-bold">About you</legend>
        <p className="text-sm text-dusty">Signed in as <strong className="text-purple">{email}</strong></p>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="label" htmlFor="first_name">First name<Required /></label>
            <input id="first_name" name="first_name" required maxLength={80} defaultValue={defaultFirst} className="input" autoComplete="given-name" />
          </div>
          <div>
            <label className="label" htmlFor="last_name">Last name<Required /></label>
            <input id="last_name" name="last_name" required maxLength={80} defaultValue={defaultLast} className="input" autoComplete="family-name" />
          </div>
          <div>
            <label className="label" htmlFor="nickname">Nickname</label>
            <input id="nickname" name="nickname" maxLength={40} className="input" placeholder="Shown on the leaderboard" />
            <p className="help">Optional. If you leave it blank, the leaderboard shows your first name and last initial.</p>
          </div>
          <div>
            <label className="label" htmlFor="pronouns">Pronouns<Required /></label>
            <select id="pronouns" name="pronouns" required value={pronoun} onChange={(e) => setPronoun(e.target.value)} className="input">
              <option value="" disabled>Choose…</option>
              {PRONOUNS.map((p) => <option key={p} value={p}>{p.replace(/(^|\/)([a-z])/g, (_m, s, c) => s + c.toUpperCase())}</option>)}
              <option value="self">Other</option>
            </select>
            {pronoun === 'self' && (
              <input name="pronouns_self" required maxLength={40} className="input mt-2" placeholder="Your pronouns" aria-label="Your pronouns" />
            )}
          </div>
          <div>
            <label className="label" htmlFor="city">City<Required /></label>
            <input id="city" name="city" required maxLength={80} className="input" autoComplete="address-level2" />
          </div>
          <div>
            <label className="label" htmlFor="country">Country<Required /></label>
            <select id="country" name="country" required value={country} onChange={(e) => setCountry(e.target.value)} className="input" autoComplete="country-name">
              <option value="" disabled>Choose…</option>
              <option value="Canada">Canada</option>
              <option disabled>──────────</option>
              {COUNTRIES.filter((c) => c !== 'Canada').map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          {country === 'Canada' && (
            <div>
              <label className="label" htmlFor="province">Province or territory<Required /></label>
              <select id="province" name="province" required defaultValue="" className="input" autoComplete="address-level1">
                <option value="" disabled>Choose…</option>
                {CANADIAN_PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          )}
          <div>
            <label className="label" htmlFor="grade">Grade (this school year)<Required /></label>
            <select id="grade" name="grade" required defaultValue="" className="input" aria-describedby="grade-help">
              <option value="" disabled>Choose…</option>
              {[6, 7, 8, 9, 10, 11, 12].map((g) => <option key={g} value={g}>Grade {g}</option>)}
            </select>
            <p id="grade-help" className="help">Or the equivalent in your country.</p>
          </div>
        </div>
      </fieldset>

      {questions.length > 0 && (
        <fieldset className="card-flat space-y-6">
          <legend className="px-2 font-display text-xl font-bold">A few more questions</legend>
          {questions.map((q) => {
            const id = `q_${q.id}`;
            return (
              <div key={q.id}>
                {q.kind === 'multi_choice' || q.kind === 'single_choice' ? (
                  <fieldset>
                    <legend className="label">{q.label}{q.required && <Required />}</legend>
                    {q.help_text && <p className="help mb-2 mt-0">{q.help_text}</p>}
                    <div className="grid gap-2 sm:grid-cols-2">
                      {q.options.map((opt) => (
                        <label key={opt} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-violet-line bg-white px-4 py-3 text-sm has-[:checked]:border-pink has-[:checked]:bg-pink-soft">
                          <input
                            type={q.kind === 'multi_choice' ? 'checkbox' : 'radio'}
                            name={id} value={opt}
                            required={q.required && q.kind === 'single_choice'}
                            className="accent-pink"
                          />
                          {opt}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ) : (
                  <>
                    <label className="label" htmlFor={id}>{q.label}{q.required && <Required />}</label>
                    {q.kind === 'long_text' ? (
                      <textarea id={id} name={id} required={q.required} rows={3} maxLength={2000} className="input" />
                    ) : (
                      <input id={id} name={id} required={q.required} maxLength={2000}
                        type={q.kind === 'url' ? 'url' : 'text'}
                        placeholder={q.kind === 'url' ? 'https://' : undefined} className="input" />
                    )}
                    {q.help_text && <p className="help">{q.help_text}</p>}
                  </>
                )}
              </div>
            );
          })}
        </fieldset>
      )}

      <fieldset className="rounded-2xl border border-violet-line bg-sun/50 p-6">
        <legend className="rounded-full bg-violet px-3 py-1 text-base font-bold text-white">For a parent or guardian</legend>
        <p className="mb-4 mt-2 text-sm text-purple">
          Please read the{' '}
          {consentUrl ? (
            <a href={consentUrl} target="_blank" rel="noopener noreferrer" className="link">parental consent form</a>
          ) : (
            'parental consent form'
          )}{' '}
          before ticking the box.
        </p>
        <label className="flex cursor-pointer items-start gap-3 text-sm font-medium text-purple">
          <input type="checkbox" name="parental_consent" required className="mt-1 h-5 w-5 accent-pink" />
          <span>
            I am this student&apos;s parent or guardian. I have read the consent form and I agree to my child having an
            Informatix Garden account.
          </span>
        </label>
      </fieldset>

      <Submit />
    </form>
  );
}
