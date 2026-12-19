import { requireAdmin } from '@/lib/auth';
import { AdminHeader } from '@/components/admin/Flash';
import { LandingFlash } from '@/components/admin/LandingTabs';
import { CardForm } from '@/components/admin/CardForm';

export const metadata = { title: 'New card' };

export default async function NewCard({ searchParams }: { searchParams: { kind?: string; error?: string } }) {
  const { supabase } = await requireAdmin();
  const kind = searchParams.kind === 'event' ? 'event' : 'news';
  const { data } = await supabase.from('landing_cards').select('position').eq('kind', kind).order('position', { ascending: false }).limit(1);
  const next = (((data ?? []) as { position: number }[])[0]?.position ?? 0) + 1;
  return (
    <div className="max-w-3xl">
      <AdminHeader title={kind === 'event' ? 'New past-event card' : 'New news card'} />
      <LandingFlash error={searchParams.error} />
      <CardForm card={{ kind, title: '', tag: '', date_label: '', summary: '', body: '', cta_label: '', link_url: null, image_url: null, image_alt: '', youtube_url: null, photos: [], visible: true, position: next }} />
    </div>
  );
}
