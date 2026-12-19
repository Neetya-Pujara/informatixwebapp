import { getContext } from '@/lib/auth';
import { getLanding } from '@/lib/landing';
import type { LandingData } from '@/content/landing';
import { DialogProvider } from './Dialogs';
import { SiteFooter, SiteHeader } from './SiteChrome';

/** Menu bar, footer and pop-ups shared by every public page. */
export async function PublicShell({ onLanding = false, children }: { onLanding?: boolean; children: (data: LandingData) => React.ReactNode }) {
  const [data, ctx] = await Promise.all([getLanding(), getContext()]);
  const account = !ctx.user ? null : ctx.isAdmin ? { href: '/admin', label: 'Admin panel' } : { href: '/dashboard', label: 'My Garden' };
  return (
    <DialogProvider contactEmail={data.contactEmail} consentUrl={data.consentUrl}>
      <SiteHeader onLanding={onLanding} account={account} />
      {children(data)}
      <SiteFooter about={data.content.footer.about} tagline={data.content.footer.tagline} contactEmail={data.contactEmail} onLanding={onLanding} />
    </DialogProvider>
  );
}
