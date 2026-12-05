import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { markAttendance, unmarkAttendance } from '../../actions';
import { AdminHeader, Flash, type SP } from '@/components/admin/Flash';
import { EventForm } from '@/components/admin/EventForm';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { Notice } from '@/components/Notice';
import type { EventRow } from '@/lib/types';

export default async function EditEvent({ params, searchParams }: { params: { id: string }; searchParams: SP }) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from('events').select('*').eq('id', params.id).maybeSingle();
  if (!data) notFound();
  const e = data as EventRow;
  const { data: att } = await supabase
    .from('event_attendance').select('user_id, marked_at, profiles(first_name, last_name, email)').eq('event_id', e.id);
  const attendees = (att ?? []) as unknown as { user_id: string; profiles: { first_name: string; last_name: string; email: string } | null }[];

  return (
    <div className="max-w-3xl">
      <Link href="/admin/events" className="link text-sm">← Events</Link>
      <AdminHeader title={e.title} />
      {searchParams.marked !== undefined ? (
        <div className="mb-6 space-y-2">
          <Notice kind="success">Marked {searchParams.marked} new attendee(s) and added their points.</Notice>
          {searchParams.notfound && <Notice kind="error">No student account for: {searchParams.notfound}</Notice>}
        </div>
      ) : (
        <Flash sp={searchParams} />
      )}
      <EventForm e={e} />

      <section className="card-flat mt-10 space-y-5">
        <h2 className="font-display text-xl font-bold">Attendance ({attendees.length})</h2>
        <form action={markAttendance} className="space-y-3">
          <input type="hidden" name="event_id" value={e.id} />
          <label htmlFor="emails" className="label">Paste attendee emails</label>
          <textarea id="emails" name="emails" rows={4} className="input" placeholder="One per line, or paste the email column from your Luma guest export" />
          <p className="help">Each matching student gets {e.points} points once. Emails without a student account are listed back to you.</p>
          <SubmitButton>Mark as attended</SubmitButton>
        </form>
        {attendees.length > 0 && (
          <ul className="divide-y-2 divide-purple/10">
            {attendees.map((a) => (
              <li key={a.user_id} className="flex items-center justify-between gap-4 py-2 text-sm">
                <span><strong>{a.profiles?.first_name} {a.profiles?.last_name}</strong> · {a.profiles?.email}</span>
                <form action={unmarkAttendance}>
                  <input type="hidden" name="event_id" value={e.id} />
                  <input type="hidden" name="user_id" value={a.user_id} />
                  <button className="link text-xs">Remove</button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
