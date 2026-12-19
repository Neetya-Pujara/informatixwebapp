import { requireAdmin } from '@/lib/auth';
import { AdminHeader } from '@/components/admin/Flash';
import { LandingFlash, LandingTabs } from '@/components/admin/LandingTabs';
import { Text, TextArea, Check, FormCard } from '@/components/admin/fields';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { ConfirmButton } from '@/components/admin/ConfirmButton';
import { deleteFaq, moveFaq, saveFaq } from '../actions';

export const metadata = { title: 'FAQ' };

type Faq = { id: string; question: string; answer: string; visible: boolean };

export default async function FaqPage({ searchParams }: { searchParams: { saved?: string; error?: string } }) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from('faqs').select('id, question, answer, visible').order('position').order('created_at');
  const list = (data ?? []) as Faq[];
  return (
    <div className="max-w-3xl">
      <AdminHeader title="Landing page" intro="Frequently asked questions. They are numbered automatically in this order. Changes show on the live page straight away." />
      <LandingTabs />
      <LandingFlash saved={searchParams.saved} error={searchParams.error} />
      <div className="space-y-6">
        {list.map((q, i) => (
          <div key={q.id} className="card-flat space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <p className="flex-1 font-mono text-sm font-bold text-violet">Question {i + 1} {!q.visible && <span className="pill-gray ml-1 font-sans">Hidden</span>}</p>
              <form action={moveFaq}><input type="hidden" name="id" value={q.id} /><input type="hidden" name="dir" value="up" />
                <button className="btn-outline btn-sm" disabled={i === 0} aria-label="Move up">↑</button></form>
              <form action={moveFaq}><input type="hidden" name="id" value={q.id} /><input type="hidden" name="dir" value="down" />
                <button className="btn-outline btn-sm" disabled={i === list.length - 1} aria-label="Move down">↓</button></form>
              <form action={deleteFaq}><input type="hidden" name="id" value={q.id} />
                <ConfirmButton message="Remove this question from the website?">Remove</ConfirmButton></form>
            </div>
            <form action={saveFaq} className="space-y-4">
              <input type="hidden" name="id" value={q.id} />
              <Text id={`q-${q.id}`} name="question" label="Question" required defaultValue={q.question} maxLength={300} />
              <TextArea id={`a-${q.id}`} name="answer" label="Answer" rows={3} defaultValue={q.answer} />
              <Check name="visible" label="Show on the landing page" defaultChecked={q.visible} />
              <SubmitButton className="btn-primary btn-sm">Save</SubmitButton>
            </form>
          </div>
        ))}
        <form action={saveFaq}>
          <FormCard title="Add a question">
            <Text name="question" label="Question" required maxLength={300} />
            <TextArea name="answer" label="Answer" rows={3} />
            <Check name="visible" label="Show on the landing page" defaultChecked />
            <SubmitButton>Add question</SubmitButton>
          </FormCard>
        </form>
      </div>
    </div>
  );
}
