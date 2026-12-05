import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { saveProblem, deleteProblem } from '../../actions';
import { AdminHeader, Flash, type SP } from '@/components/admin/Flash';
import { ProblemSetForm } from '@/components/admin/ProblemSetForm';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { ConfirmButton } from '@/components/admin/ConfirmButton';
import type { Problem, ProblemSet } from '@/lib/types';

export default async function EditProblemSet({ params, searchParams }: { params: { id: string }; searchParams: SP }) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from('problem_sets').select('*').eq('id', params.id).maybeSingle();
  if (!data) notFound();
  const s = data as ProblemSet;
  const { data: probs } = await supabase.from('problems').select('*').eq('problem_set_id', s.id).order('position').order('created_at');
  const problems = (probs ?? []) as Problem[];
  const nextPos = (problems.at(-1)?.position ?? 0) + 1;

  return (
    <div className="max-w-3xl">
      <Link href="/admin/practice" className="link text-sm">← Problem sets</Link>
      <AdminHeader title={s.title} />
      <Flash sp={searchParams} />
      <ProblemSetForm s={s} />

      <section className="card-flat mt-10 space-y-5">
        <h2 className="font-display text-xl font-bold">Problems ({problems.length})</h2>
        <p className="-mt-3 text-sm text-dusty">Adding a problem after students joined means they must also solve the new one to finish.</p>
        {problems.map((p) => (
          <div key={p.id} className="rounded-2xl border-2 border-purple/10 p-4">
            <form action={saveProblem} className="grid gap-3 md:grid-cols-[4rem_1fr_1.4fr_auto] md:items-end">
              <input type="hidden" name="id" value={p.id} />
              <input type="hidden" name="problem_set_id" value={s.id} />
              <div><label className="label text-xs" htmlFor={`pos-${p.id}`}>Order</label><input id={`pos-${p.id}`} name="position" type="number" defaultValue={p.position} className="input px-2" /></div>
              <div><label className="label text-xs" htmlFor={`t-${p.id}`}>Title</label><input id={`t-${p.id}`} name="title" required defaultValue={p.title} className="input" /></div>
              <div><label className="label text-xs" htmlFor={`u-${p.id}`}>Link</label><input id={`u-${p.id}`} name="url" type="url" required defaultValue={p.url} className="input" /></div>
              <SubmitButton className="btn-outline btn-sm">Save</SubmitButton>
            </form>
            <form action={deleteProblem} className="mt-2 text-right">
              <input type="hidden" name="id" value={p.id} />
              <input type="hidden" name="problem_set_id" value={s.id} />
              <ConfirmButton message={`Remove “${p.title}”?`} className="link text-xs text-red-700">Remove problem</ConfirmButton>
            </form>
          </div>
        ))}
        <form action={saveProblem} className="grid gap-3 rounded-2xl bg-sun/40 p-4 md:grid-cols-[4rem_1fr_1.4fr_auto] md:items-end">
          <input type="hidden" name="problem_set_id" value={s.id} />
          <div><label className="label text-xs" htmlFor="new-pos">Order</label><input id="new-pos" name="position" type="number" defaultValue={nextPos} className="input px-2" /></div>
          <div><label className="label text-xs" htmlFor="new-title">Title</label><input id="new-title" name="title" required className="input" placeholder="CCC '24 J1" /></div>
          <div><label className="label text-xs" htmlFor="new-url">Link</label><input id="new-url" name="url" type="url" required className="input" placeholder="https://dmoj.ca/problem/…" /></div>
          <SubmitButton className="btn-primary btn-sm">+ Add</SubmitButton>
        </form>
      </section>
    </div>
  );
}
