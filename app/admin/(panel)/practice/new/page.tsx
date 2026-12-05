import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { AdminHeader, Flash, type SP } from '@/components/admin/Flash';
import { ProblemSetForm } from '@/components/admin/ProblemSetForm';

export default async function NewProblemSet({ searchParams }: { searchParams: SP }) {
  await requireAdmin();
  return (
    <div className="max-w-3xl">
      <Link href="/admin/practice" className="link text-sm">← Problem sets</Link>
      <AdminHeader title="New problem set" intro="Save the card first, then add problems to it." />
      <Flash sp={searchParams} />
      <ProblemSetForm />
    </div>
  );
}
