import { saveCourse } from '@/app/admin/(panel)/actions';
import { Text, TextArea, Check, FormCard } from '@/components/admin/fields';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { SubmitButton } from '@/components/admin/SubmitButton';
import type { Course } from '@/lib/types';

export function CourseForm({ c }: { c?: Course }) {
  return (
    <form action={saveCourse} className="space-y-6">
      {c && <input type="hidden" name="id" value={c.id} />}
      <FormCard title="Course card">
        <Text name="title" label="Title" required defaultValue={c?.title} maxLength={200} />
        <TextArea name="description" label="Description" defaultValue={c?.description} rows={3} />
        <ImageUpload name="image_url" label="Card image (optional)" defaultValue={c?.image_url} />
        <Text name="position" label="Order on the Learn page" type="number" defaultValue={c?.position ?? 0} />
        <Check name="published" label="Visible to students" defaultChecked={c?.published ?? true} />
      </FormCard>
      <FormCard title="Contest and certificates">
        <Text name="contest_url" label="DMOJ contest link" type="url" defaultValue={c?.contest_url} placeholder="https://dmoj.ca/contest/…"
          help="Emailed to students when they finish the last lesson, and shown on the course page." />
        <div className="grid gap-5 md:grid-cols-2">
          <Text name="points_completion" label="Points for a Completion certificate" type="number" defaultValue={c?.points_completion ?? 0} />
          <Text name="points_distinction" label="Points for a Distinction certificate" type="number" defaultValue={c?.points_distinction ?? 0} />
        </div>
      </FormCard>
      <SubmitButton>{c ? 'Save changes' : 'Create course'}</SubmitButton>
    </form>
  );
}
