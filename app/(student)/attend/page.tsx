import { requireStudent } from '@/lib/auth';
import { LocalTime } from '@/components/LocalTime';
import { PageHeader } from '@/components/student/PageHeader';
import { RichText } from '@/components/RichText';
import type { EventRow } from '@/lib/types';

export const metadata = { title: 'Attend' };

export default async function AttendPage() {
  const { supabase } = await requireStudent();
  const [{ data }, { data: att }] = await Promise.all([
    // The database only returns events that ended less than a month ago.
    supabase.from('events').select('*').order('starts_at'),
    supabase.from('event_attendance').select('event_id'),
  ]);
  const events = (data ?? []) as EventRow[];
  const attended = new Set((att ?? []).map((a: { event_id: string }) => a.event_id));
  const now = Date.now();
  const endOf = (e: EventRow) => new Date(e.ends_at ?? e.starts_at).getTime();
  const upcoming = events.filter((e) => endOf(e) >= now);
  const past = events.filter((e) => endOf(e) < now).reverse();

  return (
    <div>
      <PageHeader title="Attend" intro="Workshops, info sessions and meetups. Points are added after you attend, not when you RSVP." />

      <h2 className="mb-4 font-display text-2xl font-bold">Upcoming events</h2>
      {upcoming.length === 0 ? (
        <p className="card-flat text-dusty">No upcoming events yet. Check back soon!</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {upcoming.map((e) => <EventCard key={e.id} e={e} attended={attended.has(e.id)} />)}
        </div>
      )}

      {past.length > 0 && (
        <>
          <h2 className="mb-4 mt-14 font-display text-2xl font-bold">Past events</h2>
          <div className="grid gap-6 lg:grid-cols-2">
            {past.map((e) => <EventCard key={e.id} e={e} past attended={attended.has(e.id)} />)}
          </div>
        </>
      )}
    </div>
  );
}

function EventCard({ e, past = false, attended }: { e: EventRow; past?: boolean; attended: boolean }) {
  const emails = e.organizer_emails.split(/[\s,;]+/).filter((x) => x.includes('@'));
  return (
    <article className={past ? 'card-flat' : 'card'}>
      {e.image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={e.image_url} alt="" className="mb-4 h-44 w-full rounded-2xl object-cover" />
      )}
      <div className="flex flex-wrap items-center gap-2">
        <span className="pill-sun">{e.points} points</span>
        {attended && <span className="pill-lime">✓ Attended</span>}
      </div>
      <h3 className="mt-3 font-display text-2xl font-bold">{e.title}</h3>
      <dl className="mt-3 space-y-1 text-sm">
        <div className="flex gap-2"><dt aria-label="When">🕒</dt><dd><LocalTime iso={e.starts_at} />{e.ends_at && <> – <LocalTime iso={e.ends_at} /></>}</dd></div>
        {e.location && <div className="flex gap-2"><dt aria-label="Where">📍</dt><dd>{e.location}</dd></div>}
        {e.organizers && <div className="flex gap-2"><dt aria-label="Organizers">👩‍💻</dt><dd>{e.organizers}</dd></div>}
      </dl>
      {e.description && <RichText text={e.description} className="mt-3 text-sm" />}

      {!past && e.rsvp_url && (
        <a href={e.rsvp_url} target="_blank" rel="noopener noreferrer" className="btn-primary mt-2">RSVP on Luma ↗</a>
      )}

      {past && (
        <div className="mt-4 border-t-2 border-purple/10 pt-4">
          {e.recap ? <RichText text={e.recap} className="text-sm" /> : <p className="text-sm text-dusty">Recap coming soon.</p>}
          {e.recap_photos.length > 0 && (
            <ul className="mt-3 grid grid-cols-3 gap-2">
              {e.recap_photos.map((src) => (
                <li key={src}>
                  <a href={src} target="_blank" rel="noopener noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={`Photo from ${e.title}`} className="aspect-square w-full rounded-xl object-cover" />
                  </a>
                </li>
              ))}
            </ul>
          )}
          {emails.length > 0 && (
            <p className="mt-3 text-sm text-dusty">
              Questions? Email the organizers:{' '}
              {emails.map((m, i) => (
                <span key={m}>{i > 0 && ', '}<a href={`mailto:${m}`} className="link">{m}</a></span>
              ))}
            </p>
          )}
        </div>
      )}
    </article>
  );
}
