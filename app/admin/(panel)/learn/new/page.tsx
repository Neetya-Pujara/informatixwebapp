import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { AdminHeader, Flash, type SP } from '@/components/admin/Flash';
import { CourseForm } from '@/components/admin/CourseForm';

export default async function NewCourse({ searchParams }: { searchParams: SP }) {
  await requireAdmin();
  return (
    <div className="max-w-3xl">
      <Link href="/admin/learn" className="link text-sm">← Courses</Link>
      <AdminHeader title="New course" intro="Save the course first, then add lessons." />
      <Flash sp={searchParams} />
      <CourseForm />
    </div>
  );
}
