import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { AdminHeader } from '@/components/admin/Flash';
import { LandingFlash } from '@/components/admin/LandingTabs';
import { CardForm, type CardRow } from '@/components/admin/CardForm';

export const metadata = { title: 'Edit card' };

export default async function EditCard({ params, searchParams }: { params: { id: string }; searchParams: { error?: string; saved?: string } }) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from('landing_cards').select('*').eq('id', params.id).maybeSingle();
  if (!data) notFound();
  const card = data as CardRow;
  return (
    <div className="max-w-3xl">
      <AdminHeader title={`Edit ${card.kind === 'event' ? 'event' : 'news'} card`} />
      <LandingFlash error={searchParams.error} saved={searchParams.saved} />
      <CardForm card={card} />
    </div>
  );
}
