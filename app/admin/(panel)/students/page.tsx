import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { AdminHeader, Flash, type SP } from '@/components/admin/Flash';
import { LocalTime } from '@/components/LocalTime';
import { LEVEL_LABEL } from '@/lib/utils';
import type { Profile } from '@/lib/types';

export const metadata = { title: 'Students' };

export default async function AdminStudents({ searchParams }: { searchParams: SP & { q?: string } }) {
  const { supabase } = await requireAdmin();
  const q = (searchParams.q ?? '').trim().slice(0, 100);
  let query = supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(500);
  if (q) {
    const safe = q.replace(/[%_,()]/g, ' ');
    query = query.or(`first_name.ilike.%${safe}%,last_name.ilike.%${safe}%,email.ilike.%${safe}%,nickname.ilike.%${safe}%,city.ilike.%${safe}%`);
  }
  const { data } = await query;
  const students = (data ?? []) as Profile[];

  return (
    <div>
      <AdminHeader title="Students" intro="Private details are visible to admins only.">
        <a href="/admin/students/export" className="btn-outline btn-sm">Download CSV</a>
      </AdminHeader>
      <Flash sp={searchParams} />
      <form className="mb-6 flex max-w-xl gap-3">
        <input name="q" defaultValue={q} placeholder="Search name, email, city…" className="input" aria-label="Search students" />
        <button className="btn-primary btn-sm">Search</button>
      </form>
      <div className="overflow-x-auto rounded-2xl border border-violet-line bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-night text-white">
            <tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Grade</th><th className="p-3">Location</th><th className="p-3">Points</th><th className="p-3">Level</th><th className="p-3">Joined</th></tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id} className="border-t-2 border-purple/10 hover:bg-cream">
                <td className="p-3 font-bold"><Link href={`/admin/students/${s.id}`} className="hover:text-pink-deep">{s.first_name} {s.last_name}</Link></td>
                <td className="p-3">{s.email}</td>
                <td className="p-3">{s.grade}</td>
                <td className="p-3">{s.city}, {s.province}</td>
                <td className="p-3 font-bold">{s.points}</td>
                <td className="p-3">{LEVEL_LABEL[s.level]}</td>
                <td className="p-3 whitespace-nowrap"><LocalTime iso={s.created_at} mode="date" /></td>
              </tr>
            ))}
            {students.length === 0 && <tr><td colSpan={7} className="p-6 text-center text-dusty">No students found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
