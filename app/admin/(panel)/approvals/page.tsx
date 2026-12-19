import { requireAdmin } from '@/lib/auth';
import { reviewCertificate } from '../actions';
import { AdminHeader, Flash, type SP } from '@/components/admin/Flash';
import { LocalTime } from '@/components/LocalTime';

export const metadata = { title: 'Certificate approvals' };

type Row = {
  id: string; status: string; requested_at: string; reviewed_at: string | null;
  courses: { title: string; contest_url: string | null } | null;
  profiles: { first_name: string; last_name: string; email: string } | null;
};

function Decide({ id, outcome, className, children }: { id: string; outcome: string; className: string; children: React.ReactNode }) {
  return (
    <form action={reviewCertificate}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="outcome" value={outcome} />
      <button className={className}>{children}</button>
    </form>
  );
}

export default async function ApprovalsPage({ searchParams }: { searchParams: SP }) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from('certificate_requests')
    .select('id, status, requested_at, reviewed_at, courses(title, contest_url), profiles(first_name, last_name, email)')
    .order('requested_at', { ascending: false })
    .limit(300);
  const rows = (data ?? []) as unknown as Row[];
  const pending = rows.filter((r) => r.status === 'pending');
  const done = rows.filter((r) => r.status !== 'pending');

  return (
    <div>
      <AdminHeader title="Certificate approvals"
        intro="Students click “Done contest” after the course contest. Check their score on DMOJ, then grant Completion (more than 50% fully solved) or Distinction (80% or more). Points are added automatically." />
      <Flash sp={searchParams} />

      <h2 className="mb-3 font-display text-2xl font-bold">Waiting for review ({pending.length})</h2>
      {pending.length === 0 ? (
        <p className="card-flat text-dusty">Nothing to review.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-violet-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-night text-white">
              <tr><th className="p-3">Student</th><th className="p-3">Email</th><th className="p-3">Course</th><th className="p-3">Requested</th><th className="p-3">Decision</th></tr>
            </thead>
            <tbody>
              {pending.map((r) => (
                <tr key={r.id} className="border-t-2 border-purple/10 align-top">
                  <td className="p-3 font-bold">{r.profiles?.first_name} {r.profiles?.last_name}</td>
                  <td className="p-3"><a href={`mailto:${r.profiles?.email}`} className="link">{r.profiles?.email}</a></td>
                  <td className="p-3">
                    {r.courses?.title}
                    {r.courses?.contest_url && <a href={r.courses.contest_url} target="_blank" rel="noopener noreferrer" className="link ml-2 text-xs">contest ↗</a>}
                  </td>
                  <td className="p-3 whitespace-nowrap"><LocalTime iso={r.requested_at} mode="date" /></td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-2">
                      <Decide id={r.id} outcome="completion" className="btn-outline btn-sm">Completion</Decide>
                      <Decide id={r.id} outcome="distinction" className="btn-primary btn-sm">Distinction</Decide>
                      <Decide id={r.id} outcome="rejected" className="btn-danger btn-sm">Not met</Decide>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {done.length > 0 && (
        <>
          <h2 className="mb-3 mt-12 font-display text-2xl font-bold">Decided</h2>
          <div className="overflow-x-auto rounded-2xl border border-violet-line bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-purple/5"><tr><th className="p-3">Student</th><th className="p-3">Course</th><th className="p-3">Decision</th><th className="p-3">Change</th></tr></thead>
              <tbody>
                {done.map((r) => (
                  <tr key={r.id} className="border-t-2 border-purple/10">
                    <td className="p-3">{r.profiles?.first_name} {r.profiles?.last_name}<br /><span className="text-xs text-dusty">{r.profiles?.email}</span></td>
                    <td className="p-3">{r.courses?.title}</td>
                    <td className="p-3 font-bold capitalize">{r.status === 'rejected' ? 'Not met' : r.status}</td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-3">
                        {['completion', 'distinction', 'rejected'].filter((o) => o !== r.status).map((o) => (
                          <Decide key={o} id={r.id} outcome={o} className="link text-xs capitalize">{o === 'rejected' ? 'Not met' : o}</Decide>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
