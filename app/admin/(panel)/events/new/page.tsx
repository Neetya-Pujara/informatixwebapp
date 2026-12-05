import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { AdminHeader, Flash, type SP } from '@/components/admin/Flash';
import { EventForm } from '@/components/admin/EventForm';

export default async function NewEvent({ searchParams }: { searchParams: SP }) {
  await requireAdmin();
  return (
    <div className="max-w-3xl">
      <Link href="/admin/events" className="link text-sm">← Events</Link>
      <AdminHeader title="New event" />
      <Flash sp={searchParams} />
      <EventForm />
    </div>
  );
}
