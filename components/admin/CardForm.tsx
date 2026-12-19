import Link from 'next/link';
import { Text, TextArea, Check, FormCard } from '@/components/admin/fields';
import { ImageUpload, MultiImageUpload } from '@/components/admin/ImageUpload';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { saveCard } from '@/app/admin/(panel)/landing/actions';

export type CardRow = {
  id?: string; kind: 'news' | 'event'; title: string; tag: string; date_label: string; summary: string; body: string;
  cta_label: string; link_url: string | null; image_url: string | null; image_alt: string; youtube_url: string | null;
  photos: string[]; visible: boolean; position: number;
};

export function CardForm({ card }: { card: CardRow }) {
  const isEvent = card.kind === 'event';
  return (
    <form action={saveCard} className="space-y-6">
      {card.id && <input type="hidden" name="id" value={card.id} />}
      <input type="hidden" name="kind" value={card.kind} />
      <FormCard title="On the landing page">
        <Text name="title" label="Title" required defaultValue={card.title} maxLength={200} />
        <div className="grid gap-5 md:grid-cols-2">
          <Text name="tag" label="Tag" defaultValue={card.tag} placeholder={isEvent ? 'Bootcamp' : 'Student of the Month'} maxLength={60} />
          <Text name="date_label" label="Date shown" defaultValue={card.date_label} placeholder={isEvent ? 'August 2026' : 'Dec 2026'} maxLength={60} />
        </div>
        <TextArea name="summary" label="Short description" defaultValue={card.summary} rows={3} />
        <Text name="cta_label" label="Link text" defaultValue={card.cta_label} placeholder={isEvent ? 'View event' : 'Read spotlight'} maxLength={40}
          help="The link only shows if the card has a full story or photos below, or an outside link." />
      </FormCard>
      <FormCard title={isEvent ? 'Photo or video' : 'Photo (optional)'}>
        {isEvent && (
          <Text name="youtube_url" label="YouTube video link" type="url" defaultValue={card.youtube_url} placeholder="https://youtu.be/…"
            help="Videos are never uploaded to our site: upload them to YouTube (public or unlisted) and paste the link. The video plays inside the card." />
        )}
        <ImageUpload name="image_url" label={isEvent ? 'Photo (or the video’s preview image)' : 'Photo'} defaultValue={card.image_url} />
        {isEvent && <p className="-mt-3 text-sm text-dusty">With a video and no photo, YouTube&apos;s own preview image is used.</p>}
        <Text name="image_alt" label="Photo description" defaultValue={card.image_alt} help="For screen readers: describe what is in the photo." maxLength={300} />
      </FormCard>
      <FormCard title="Full story page (optional)">
        <p className="-mt-3 text-sm text-dusty">If you add a story or photos here, the card links to its own page on the website.</p>
        <TextArea name="body" label="Story" defaultValue={card.body} rows={8} />
        <MultiImageUpload name="photos" label="More photos" defaultValue={card.photos} />
        <Text name="link_url" label="Outside link (optional)" type="url" defaultValue={card.link_url} placeholder="https://…" />
      </FormCard>
      <FormCard>
        <Check name="visible" label="Show on the landing page" defaultChecked={card.visible} />
        <Text name="position" label="Order" type="number" defaultValue={card.position} help="Lower numbers come first. You can also use the arrows on the list." />
      </FormCard>
      <div className="flex flex-wrap items-center gap-4">
        <SubmitButton>Save card</SubmitButton>
        <Link href="/admin/landing/cards" className="link text-sm">Cancel</Link>
      </div>
    </form>
  );
}
