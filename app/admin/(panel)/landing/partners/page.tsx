import { requireAdmin } from '@/lib/auth';
import { AdminHeader } from '@/components/admin/Flash';
import { LandingFlash, LandingTabs } from '@/components/admin/LandingTabs';
import { Text, TextArea, Check, FormCard } from '@/components/admin/fields';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { ConfirmButton } from '@/components/admin/ConfirmButton';
import { deletePartner, movePartner, savePartner } from '../actions';

export const metadata = { title: 'Partners' };

type Partner = { id: string; name: string; description: string; logo_url: string | null; website_url: string | null; visible: boolean };

function PartnerFields({ p }: { p?: Partner }) {
  const k = p?.id ?? 'new';
  return (
    <>
      {p && <input type="hidden" name="id" value={p.id} />}
      <Text id={`${k}-name`} name="name" label="Name" required defaultValue={p?.name} maxLength={150} />
      <TextArea id={`${k}-description`} name="description" label="Description" rows={2} defaultValue={p?.description} />
      <ImageUpload key={`logo-${k}`} name="logo_url" label="Logo" defaultValue={p?.logo_url} />
      <Text id={`${k}-website`} name="website_url" label="Website (optional)" type="url" defaultValue={p?.website_url} placeholder="https://…" help="If set, the partner card links to it." />
      <Check name="visible" label="Show on the landing page" defaultChecked={p?.visible ?? true} />
    </>
  );
}

export default async function PartnersPage({ searchParams }: { searchParams: { saved?: string; error?: string } }) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from('partners').select('id, name, description, logo_url, website_url, visible').order('position').order('created_at');
  const list = (data ?? []) as Partner[];
  return (
    <div className="max-w-3xl">
      <AdminHeader title="Landing page" intro="Partner and sponsor cards. Changes show on the live page straight away." />
      <LandingTabs />
      <LandingFlash saved={searchParams.saved} error={searchParams.error} />
      <div className="space-y-6">
        {list.map((p, i) => (
          <div key={p.id} className="card-flat space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="flex-1 text-lg font-extrabold">{p.name} {!p.visible && <span className="pill-gray ml-1">Hidden</span>}</h2>
              <form action={movePartner}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="dir" value="up" />
                <button className="btn-outline btn-sm" disabled={i === 0} aria-label={`Move ${p.name} up`}>↑</button></form>
              <form action={movePartner}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="dir" value="down" />
                <button className="btn-outline btn-sm" disabled={i === list.length - 1} aria-label={`Move ${p.name} down`}>↓</button></form>
              <form action={deletePartner}><input type="hidden" name="id" value={p.id} />
                <ConfirmButton message={`Remove ${p.name} from the website?`}>Remove</ConfirmButton></form>
            </div>
            <form action={savePartner} className="space-y-5">
              <PartnerFields p={p} />
              <SubmitButton className="btn-primary btn-sm">Save</SubmitButton>
            </form>
          </div>
        ))}
        <form action={savePartner}>
          <FormCard title="Add a partner">
            <PartnerFields />
            <SubmitButton>Add partner</SubmitButton>
          </FormCard>
        </form>
      </div>
    </div>
  );
}
