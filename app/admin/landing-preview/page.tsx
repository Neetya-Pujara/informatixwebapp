import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { getLanding } from '@/lib/landing';
import { resolveContent } from '@/content/landing';
import { DialogProvider } from '@/components/site/Dialogs';
import { SiteFooter, SiteHeader } from '@/components/site/SiteChrome';
import { Landing } from '@/components/site/Landing';

export const metadata = { title: 'Draft preview', robots: { index: false } };
export const dynamic = 'force-dynamic';

/** The landing page with the unpublished draft text. Admins only. */
export default async function LandingPreview() {
  const { supabase } = await requireAdmin();
  const [{ data: row }, live] = await Promise.all([
    supabase.from('site_content').select('draft').eq('id', 1).maybeSingle(),
    getLanding(),
  ]);
  const data = { ...live, content: resolveContent((row as { draft: unknown } | null)?.draft) };
  return (
    <DialogProvider contactEmail={data.contactEmail} consentUrl={data.consentUrl}>
      <div className="sticky top-0 z-40 flex flex-wrap items-center justify-center gap-3 bg-ember px-4 py-2 text-sm font-bold text-white">
        Draft preview: visitors don&apos;t see this until you publish.
        <Link href="/admin/landing" className="underline">Back to the editor</Link>
      </div>
      <SiteHeader onLanding account={{ href: '/admin/landing', label: 'Back to editor' }} />
      <Landing data={data} />
      <SiteFooter about={data.content.footer.about} tagline={data.content.footer.tagline} contactEmail={data.contactEmail} onLanding />
    </DialogProvider>
  );
}
