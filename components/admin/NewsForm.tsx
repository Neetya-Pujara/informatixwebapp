import { saveNews } from '@/app/admin/(panel)/actions';
import { Text, TextArea, Check, FormCard } from '@/components/admin/fields';
import { DateTimeField } from '@/components/admin/DateTimeField';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { SubmitButton } from '@/components/admin/SubmitButton';
import type { NewsPost } from '@/lib/types';

export function NewsForm({ p }: { p?: NewsPost }) {
  return (
    <form action={saveNews} className="space-y-6">
      {p && <input type="hidden" name="id" value={p.id} />}
      <FormCard>
        <Text name="title" label="Title" required defaultValue={p?.title} maxLength={200} />
        <div className="grid gap-5 md:grid-cols-2">
          <Text name="category" label="Category" defaultValue={p?.category ?? 'News'} help="e.g. Student of the Month, In the media, Announcement" />
          <Text name="slug" label="Web address (slug)" defaultValue={p?.slug} help="Leave blank to make one from the title." />
        </div>
        <TextArea name="excerpt" label="Short summary" defaultValue={p?.excerpt} rows={2} help="Shown on the news cards." />
        <TextArea name="body" label="Post" defaultValue={p?.body} rows={14}
          help="Blank line = new paragraph. Start a line with “## ” for a heading or “- ” for a bullet. Links starting with https:// become clickable." />
        <ImageUpload name="cover_image_url" label="Cover image (optional)" defaultValue={p?.cover_image_url} />
        <DateTimeField name="published_at" label="Publish date" defaultValue={p?.published_at ?? new Date().toISOString()} help="Posts with a future date stay hidden until then." />
        <Check name="published" label="Published (visible to students)" defaultChecked={p?.published ?? false} />
      </FormCard>
      <SubmitButton>{p ? 'Save changes' : 'Create post'}</SubmitButton>
    </form>
  );
}
