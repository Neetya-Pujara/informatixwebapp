import { saveEvent } from '@/app/admin/(panel)/actions';
import { Text, TextArea, FormCard } from '@/components/admin/fields';
import { DateTimeField } from '@/components/admin/DateTimeField';
import { ImageUpload, MultiImageUpload } from '@/components/admin/ImageUpload';
import { SubmitButton } from '@/components/admin/SubmitButton';
import type { EventRow } from '@/lib/types';

export function EventForm({ e }: { e?: EventRow }) {
  return (
    <form action={saveEvent} className="space-y-6">
      {e && <input type="hidden" name="id" value={e.id} />}
      <FormCard title="Event card">
        <Text name="title" label="Title" required defaultValue={e?.title} maxLength={200} />
        <TextArea name="description" label="Description" defaultValue={e?.description} />
        <div className="grid gap-5 md:grid-cols-2">
          <DateTimeField name="starts_at" label="Starts" required defaultValue={e?.starts_at} />
          <DateTimeField name="ends_at" label="Ends" defaultValue={e?.ends_at} />
          <Text name="location" label="Location" defaultValue={e?.location} placeholder="Aurora Public Library, or Zoom" />
          <Text name="points" label="Points for attending" type="number" defaultValue={e?.points ?? 0} help="Given when you mark someone as attended, not on RSVP." />
          <Text name="organizers" label="Organizers" defaultValue={e?.organizers} placeholder="Felicia Aung, Rachel Dai" />
          <Text name="organizer_emails" label="Organizer emails" defaultValue={e?.organizer_emails} help="Shown to students on past events for questions. Separate with commas." />
        </div>
        <Text name="rsvp_url" label="RSVP link (Luma)" type="url" defaultValue={e?.rsvp_url} placeholder="https://lu.ma/…" />
        <ImageUpload name="image_url" label="Card image (optional)" defaultValue={e?.image_url} />
      </FormCard>
      <FormCard title="After the event">
        <p className="-mt-3 text-sm text-dusty">Shown on the card once the event is over. Events disappear from the student site one month after they end.</p>
        <TextArea name="recap" label="Brief review of the session" defaultValue={e?.recap} />
        <MultiImageUpload name="recap_photos" label="Photos" defaultValue={e?.recap_photos ?? []} />
      </FormCard>
      <SubmitButton>{e ? 'Save changes' : 'Create event'}</SubmitButton>
    </form>
  );
}
