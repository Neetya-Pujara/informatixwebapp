import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { saveQuestion, deleteQuestion } from '../actions';
import { AdminHeader, Flash, type SP } from '@/components/admin/Flash';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { ConfirmButton } from '@/components/admin/ConfirmButton';
import type { SignupQuestion } from '@/lib/types';

export const metadata = { title: 'Sign-up form' };

const KINDS = [
  { value: 'short_text', label: 'Short answer' },
  { value: 'long_text', label: 'Paragraph' },
  { value: 'single_choice', label: 'Pick one' },
  { value: 'multi_choice', label: 'Pick any' },
  { value: 'url', label: 'Link (https://)' },
];

function QuestionFields({ q }: { q?: SignupQuestion }) {
  const k = q?.id ?? 'new';
  return (
    <div className="space-y-3">
      <div className="grid gap-3 md:grid-cols-[1fr_10rem_5rem]">
        <div><label className="label text-xs" htmlFor={`l-${k}`}>Question</label><input id={`l-${k}`} name="label" required maxLength={300} defaultValue={q?.label} className="input" /></div>
        <div>
          <label className="label text-xs" htmlFor={`k-${k}`}>Answer type</label>
          <select id={`k-${k}`} name="kind" defaultValue={q?.kind ?? 'short_text'} className="input">
            {KINDS.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}
          </select>
        </div>
        <div><label className="label text-xs" htmlFor={`p-${k}`}>Order</label><input id={`p-${k}`} name="position" type="number" defaultValue={q?.position ?? 0} className="input px-2" /></div>
      </div>
      <div><label className="label text-xs" htmlFor={`h-${k}`}>Help text (optional)</label><input id={`h-${k}`} name="help_text" maxLength={300} defaultValue={q?.help_text} className="input" /></div>
      <div>
        <label className="label text-xs" htmlFor={`o-${k}`}>Options (one per line, for “Pick one” / “Pick any”)</label>
        <textarea id={`o-${k}`} name="options" rows={4} defaultValue={q?.options.join('\n')} className="input" />
      </div>
      <div className="flex flex-wrap gap-6 text-sm font-bold">
        <label className="flex items-center gap-2"><input type="checkbox" name="required" defaultChecked={q?.required ?? false} className="h-5 w-5 accent-pink" /> Required</label>
        <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={q?.active ?? true} className="h-5 w-5 accent-pink" /> Shown on the form</label>
      </div>
    </div>
  );
}

export default async function SignupFormAdmin({ searchParams }: { searchParams: SP }) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from('signup_questions').select('*').order('position');
  const questions = (data ?? []) as SignupQuestion[];

  return (
    <div className="max-w-4xl">
      <AdminHeader title="Sign-up form"
        intro="Extra questions students answer when they create an account. Name, pronouns, city, country (and province for Canada), grade and parental consent are always asked, because eligibility depends on them." />
      <Flash sp={searchParams} />
      <p className="mb-6 text-sm text-dusty">Grade range, blocked pronouns and the consent form link are in <Link href="/admin/settings" className="link">Settings</Link>. Answers already given are kept if you edit or delete a question.</p>

      <div className="space-y-3">
        {questions.map((q) => (
          <details key={q.id} className="card-flat">
            <summary className="cursor-pointer font-bold">
              {q.position}. {q.label}
              <span className="ml-2 text-sm font-normal text-dusty">{KINDS.find((k) => k.value === q.kind)?.label}{q.required ? ' · required' : ''}{!q.active ? ' · hidden' : ''}</span>
            </summary>
            <form action={saveQuestion} className="mt-4 space-y-3">
              <input type="hidden" name="id" value={q.id} />
              <QuestionFields q={q} />
              <SubmitButton className="btn-outline btn-sm">Save question</SubmitButton>
            </form>
            <form action={deleteQuestion} className="mt-2 text-right">
              <input type="hidden" name="id" value={q.id} />
              <ConfirmButton message="Delete this question?" className="link text-xs text-red-700">Delete question</ConfirmButton>
            </form>
          </details>
        ))}
      </div>

      <form action={saveQuestion} className="card-flat mt-6 space-y-3 bg-sun/30">
        <h2 className="font-display text-xl font-bold">Add a question</h2>
        <QuestionFields />
        <SubmitButton className="btn-primary btn-sm">+ Add question</SubmitButton>
      </form>
    </div>
  );
}
