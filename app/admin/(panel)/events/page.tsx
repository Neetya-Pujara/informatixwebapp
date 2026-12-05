import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { deleteEvent } from '../actions';
import { AdminHeader, Flash, type SP } from '@/components/admin/Flash';
import { ConfirmButton } from '@/components/admin/ConfirmButton';
import { LocalTime } from '@/components/LocalTime';
import type { EventRow } from '@/lib/types';

export const metadata = { title: 'Events' };

export default async function AdminEvents({ searchParams }: { searchParams: SP }) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from('events').select('*').order('starts_at', { ascending: false });
  const events = (data ?? []) as EventRow[];
  const monthAgo = Date.now() - 30 * 24 * 3600 * 1000;

  return (
    <div>
      <AdminHeader title="Events" intro="Cards on the student Attend page. RSVP goes to Luma; mark attendance here to give points.">
        <Link href="/admin/events/new" className="btn-primary">+ New event</Link>
      </AdminHeader>
      <Flash sp={searchParams} />
      <ul className="space-y-3">
        {events.map((e) => {
          const end = new Date(e.ends_at ?? e.starts_at).getTime();
          const status = end >= Date.now() ? 'Upcoming' : end >= monthAgo ? 'Past (visible)' : 'Hidden (over a month ago)';
          return (
            <li key={e.id} className="card-flat flex flex-wrap items-center gap-4">
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-bold">{e.title}</p>
                <p className="text-sm text-dusty"><LocalTime iso={e.starts_at} /> · {e.points} pts · {status}</p>
              </div>
              <Link href={`/admin/events/${e.id}`} className="btn-outline btn-sm">Edit &amp; attendance</Link>
              <form action={deleteEvent}>
                <input type="hidden" name="id" value={e.id} />
                <ConfirmButton message={`Delete “${e.title}”? Points students already earned from it are kept.`}>Delete</ConfirmButton>
              </form>
            </li>
          );
        })}
        {events.length === 0 && <p className="text-dusty">No events yet.</p>}
      </ul>
    </div>
  );
}
