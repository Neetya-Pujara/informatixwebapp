import { requireAdmin } from '@/lib/auth';
import { saveSettings } from '../actions';
import { AdminHeader, Flash, type SP } from '@/components/admin/Flash';
import { Text, FormCard } from '@/components/admin/fields';
import { SubmitButton } from '@/components/admin/SubmitButton';
import type { Settings } from '@/lib/types';

export const metadata = { title: 'Settings' };

export default async function SettingsPage({ searchParams }: { searchParams: SP }) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from('app_settings').select('*').eq('id', 1).single();
  const s = data as Settings;
  return (
    <div className="max-w-3xl">
      <AdminHeader title="Settings" />
      <Flash sp={searchParams} />
      <form action={saveSettings} className="space-y-6">
        <FormCard title="Levels">
          <p className="-mt-3 text-sm text-dusty">Everyone starts as Beginner. Levels update automatically from points; saving here recalculates every student.</p>
          <div className="grid gap-5 md:grid-cols-2">
            <Text name="level_medium_points" label="Points to reach Medium" type="number" defaultValue={s.level_medium_points} />
            <Text name="level_advanced_points" label="Points to reach Advanced" type="number" defaultValue={s.level_advanced_points} />
          </div>
        </FormCard>
        <FormCard title="Who can create an account">
          <div className="grid gap-5 md:grid-cols-2">
            <Text name="min_grade" label="Lowest grade" type="number" defaultValue={s.min_grade} />
            <Text name="max_grade" label="Highest grade" type="number" defaultValue={s.max_grade} />
          </div>
          <Text name="blocked_pronouns" label="Pronouns that cannot register" defaultValue={s.blocked_pronouns.join(', ')}
            help="Comma-separated, e.g. he/him, he/they. Matching ignores capitals and spaces." />
          <Text name="consent_form_url" label="Parental consent form (Google Drive link)" type="url" defaultValue={s.consent_form_url}
            help="Linked next to the consent checkbox. Set the Drive file to “Anyone with the link can view”." />
        </FormCard>
        <FormCard title="Website">
          <Text name="contact_email" label="Contact email shown on the website" type="email" defaultValue={s.contact_email ?? 'informatixgirls@gmail.com'}
            help="Shown in the footer and in the Volunteer and Support Informatix Girls pop-ups." />
        </FormCard>
        <SubmitButton>Save settings</SubmitButton>
      </form>
    </div>
  );
}
