import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { AdminHeader } from '@/components/admin/Flash';
import { LandingFlash, LandingTabs } from '@/components/admin/LandingTabs';
import { Text, TextArea, FormCard } from '@/components/admin/fields';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { ConfirmButton } from '@/components/admin/ConfirmButton';
import { LocalTime } from '@/components/LocalTime';
import { editorSections, getPath, resolveContent } from '@/content/landing';
import { discardLandingDraft, publishLanding, restoreLandingVersion, saveLandingSection } from './actions';

export const metadata = { title: 'Landing page' };

type Row = { draft: unknown; published: unknown; published_at: string | null; published_by: string | null };

export default async function LandingEditor({ searchParams }: { searchParams: { section?: string; saved?: string; error?: string } }) {
  const { supabase } = await requireAdmin();
  const [{ data: row, error }, { data: versions }] = await Promise.all([
    supabase.from('site_content').select('draft, published, published_at, published_by').eq('id', 1).maybeSingle(),
    supabase.from('site_content_versions').select('id, published_at, published_by').order('id', { ascending: false }).limit(10),
  ]);
  const section = editorSections.find((x) => x.key === searchParams.section) ?? editorSections[0];

  if (error || !row) {
    return (
      <div className="max-w-3xl">
        <AdminHeader title="Landing page" />
        <p className="card-flat text-dusty">
          The landing page tables are missing. Run <code className="font-mono">supabase/migrations/0003_landing.sql</code> in the Supabase SQL Editor (see the README), then reload this page.
        </p>
      </div>
    );
  }

  const r = row as Row;
  const draft = resolveContent(r.draft);
  const live = resolveContent(r.published);
  const changed = JSON.stringify(draft) !== JSON.stringify(live);

  return (
    <div className="max-w-4xl">
      <AdminHeader title="Landing page" intro="Edit the text and photos on the public website. Changes are saved to a draft first; nothing changes for visitors until you publish." />
      <LandingTabs />
      <LandingFlash saved={searchParams.saved} error={searchParams.error} />

      <div className={`mb-6 flex flex-wrap items-center gap-3 rounded-2xl border p-4 ${changed ? 'border-[#FED7AA] bg-sun' : 'border-violet-line bg-white'}`}>
        <div className="min-w-0 flex-1 text-sm">
          {changed ? (
            <p className="font-bold text-ember">The draft has unpublished changes.</p>
          ) : (
            <p className="font-bold">The draft matches the live page.</p>
          )}
          <p className="text-dusty">
            {r.published_at ? <>Last published <LocalTime iso={r.published_at} />{r.published_by ? ` by ${r.published_by}` : ''}.</> : 'Showing the built-in text (nothing published yet).'}
          </p>
        </div>
        <Link href="/admin/landing-preview" target="_blank" className="btn-outline btn-sm">Preview draft ↗</Link>
        {changed && (
          <form action={discardLandingDraft}>
            <ConfirmButton message="Throw away all unpublished changes?" className="btn-outline btn-sm">Discard draft</ConfirmButton>
          </form>
        )}
        <form action={publishLanding}>
          <ConfirmButton message="Publish the draft to the live website?" className="btn-primary btn-sm">Publish changes</ConfirmButton>
        </form>
      </div>

      <nav aria-label="Sections" className="mb-4 flex flex-wrap gap-2 border-b border-violet-line pb-4">
        {editorSections.map((x) => (
          <Link key={x.key} href={`/admin/landing?section=${x.key}`} aria-current={x.key === section.key ? 'true' : undefined}
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${x.key === section.key ? 'bg-violet text-white' : 'bg-violet-soft text-purple hover:bg-violet-line'}`}>
            {x.title}
          </Link>
        ))}
      </nav>

      <form action={saveLandingSection} className="space-y-6">
        <input type="hidden" name="section" value={section.key} />
        {section.groups.map((g, gi) => (
          <FormCard key={gi} title={g.title}>
            {g.fields.map((field) => {
              const value = getPath(draft, field.path);
              if (field.kind === 'image') return <ImageUpload key={field.path} name={field.path} label={field.label} defaultValue={(value as string) || ''} />;
              if (field.kind === 'lines') return <TextArea key={field.path} name={field.path} label={field.label} help={field.help} rows={4} defaultValue={((value as string[]) ?? []).join('\n')} />;
              if (field.kind === 'textarea') return <TextArea key={field.path} name={field.path} label={field.label} help={field.help} rows={3} defaultValue={value as string} />;
              return <Text key={field.path} name={field.path} label={field.label} help={field.help} defaultValue={value as string} />;
            })}
          </FormCard>
        ))}
        <div className="sticky bottom-4 flex justify-end">
          <SubmitButton>Save draft</SubmitButton>
        </div>
      </form>

      <section className="mt-12">
        <h2 className="mb-1 text-xl font-extrabold">Version history</h2>
        <p className="mb-4 text-sm text-dusty">Every publish is saved. Restoring copies that version into the draft so you can check it before publishing.</p>
        <ul className="space-y-2">
          {((versions ?? []) as { id: number; published_at: string; published_by: string | null }[]).map((v) => (
            <li key={v.id} className="card-flat flex flex-wrap items-center gap-3 py-3">
              <span className="flex-1 text-sm"><LocalTime iso={v.published_at} />{v.published_by ? ` · ${v.published_by}` : ''}</span>
              <form action={restoreLandingVersion}>
                <input type="hidden" name="id" value={v.id} />
                <ConfirmButton message="Replace the current draft with this version?" className="btn-outline btn-sm">Restore to draft</ConfirmButton>
              </form>
            </li>
          ))}
          {(versions ?? []).length === 0 && <p className="text-sm text-dusty">Nothing published yet.</p>}
        </ul>
      </section>
    </div>
  );
}
