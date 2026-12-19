import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { awardPoints, awardBadge, revokeBadge, deleteStudent } from '../../actions';
import { AdminHeader, Flash, type SP } from '@/components/admin/Flash';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { ConfirmButton } from '@/components/admin/ConfirmButton';
import { Avatar } from '@/components/Avatar';
import { LocalTime } from '@/components/LocalTime';
import { LEVEL_LABEL } from '@/lib/utils';
import type { Badge, Profile } from '@/lib/types';

export default async function StudentDetail({ params, searchParams }: { params: { id: string }; searchParams: SP }) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from('profiles').select('*').eq('id', params.id).maybeSingle();
  if (!data) notFound();
  const s = data as Profile;
  const [{ data: ledger }, { data: ub }, { data: allBadges }] = await Promise.all([
    supabase.from('point_events').select('points, note, source_type, created_at').eq('user_id', s.id).order('created_at', { ascending: false }),
    supabase.from('user_badges').select('badge_id, awarded_at, badges(name, icon)').eq('user_id', s.id),
    supabase.from('badges').select('*').order('position'),
  ]);
  const badges = (ub ?? []) as unknown as { badge_id: string; awarded_at: string; badges: { name: string; icon: string } | null }[];
  const answers = Array.isArray(s.signup_answers) ? s.signup_answers : [];

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <Link href="/admin/students" className="link text-sm">← Students</Link>
        <div className="mt-4 flex items-center gap-5">
          <Avatar url={s.avatar_url} first={s.first_name} last={s.last_name} size={72} />
          <AdminHeader title={`${s.first_name} ${s.last_name}`} intro={`${s.nickname ? `“${s.nickname}” · ` : ''}${s.points} pts · ${LEVEL_LABEL[s.level]}`} />
        </div>
        <Flash sp={searchParams} />
      </div>

      <section className="card-flat">
        <h2 className="mb-4 font-display text-xl font-bold">Details</h2>
        <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
          <div><dt className="font-bold text-dusty">Email</dt><dd><a href={`mailto:${s.email}`} className="link">{s.email}</a></dd></div>
          <div><dt className="font-bold text-dusty">Pronouns</dt><dd>{s.pronouns}</dd></div>
          <div><dt className="font-bold text-dusty">Grade</dt><dd>{s.grade}</dd></div>
          <div><dt className="font-bold text-dusty">Location</dt><dd>{s.city}, {s.province}</dd></div>
          <div><dt className="font-bold text-dusty">Parental consent</dt><dd>{s.parental_consent ? 'Yes' : 'No'} · <LocalTime iso={s.parental_consent_at} /></dd></div>
          <div><dt className="font-bold text-dusty">Joined</dt><dd><LocalTime iso={s.created_at} /></dd></div>
        </dl>
        {answers.length > 0 && (
          <>
            <h3 className="mb-2 mt-6 font-display text-lg font-bold">Sign-up answers</h3>
            <dl className="space-y-3 text-sm">
              {answers.map((a, i) => (
                <div key={i}>
                  <dt className="font-bold text-dusty">{a.question}</dt>
                  <dd>{Array.isArray(a.answer) ? a.answer.join(', ') : String(a.answer ?? '—')}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </section>

      <section className="card-flat space-y-4">
        <h2 className="font-display text-xl font-bold">Points</h2>
        <form action={awardPoints} className="grid gap-3 md:grid-cols-[8rem_1fr_auto] md:items-end">
          <input type="hidden" name="user_id" value={s.id} />
          <div><label className="label text-xs" htmlFor="pts">Points</label><input id="pts" name="points" type="number" required className="input" placeholder="50 or -20" /></div>
          <div><label className="label text-xs" htmlFor="note">Reason (the student sees this)</label><input id="note" name="note" maxLength={200} className="input" placeholder="Student of the Month" /></div>
          <SubmitButton className="btn-primary btn-sm">Adjust points</SubmitButton>
        </form>
        <ul className="divide-y-2 divide-purple/10 text-sm">
          {(ledger ?? []).map((l: { points: number; note: string; source_type: string; created_at: string }, i: number) => (
            <li key={i} className="flex justify-between gap-4 py-2">
              <span>{l.note || l.source_type} <span className="text-xs text-dusty">· <LocalTime iso={l.created_at} mode="date" /></span></span>
              <span className="font-bold">{l.points > 0 ? '+' : ''}{l.points}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card-flat space-y-4">
        <h2 className="font-display text-xl font-bold">Badges</h2>
        <ul className="flex flex-wrap gap-2">
          {badges.map((b) => (
            <li key={b.badge_id} className="flex items-center gap-2 rounded-full border border-violet-line px-3 py-1 text-sm font-bold">
              {b.badges?.icon} {b.badges?.name}
              <form action={revokeBadge}>
                <input type="hidden" name="user_id" value={s.id} />
                <input type="hidden" name="badge_id" value={b.badge_id} />
                <ConfirmButton message="Remove this badge? Automatic badges come back if the student still qualifies the next time points change." className="text-xs text-red-700">×</ConfirmButton>
              </form>
            </li>
          ))}
          {badges.length === 0 && <li className="text-sm text-dusty">No badges yet.</li>}
        </ul>
        <form action={awardBadge} className="flex flex-wrap items-end gap-3">
          <input type="hidden" name="user_id" value={s.id} />
          <input type="hidden" name="back" value={`/admin/students/${s.id}`} />
          <div>
            <label className="label text-xs" htmlFor="badge">Give a badge</label>
            <select id="badge" name="badge_id" className="input">
              {((allBadges ?? []) as Badge[]).map((b) => <option key={b.id} value={b.id}>{b.icon} {b.name}</option>)}
            </select>
          </div>
          <SubmitButton className="btn-outline btn-sm">Give badge</SubmitButton>
        </form>
      </section>

      <section className="rounded-2xl border-2 border-red-700/30 bg-red-50 p-6">
        <h2 className="font-display text-xl font-bold text-red-800">Delete account data</h2>
        <p className="mt-1 text-sm text-red-900/80">
          Removes this student&apos;s profile, points, badges and progress. To also remove their sign-in, delete the user in Supabase
          (Authentication → Users); otherwise they could sign up again with the same email.
        </p>
        <form action={deleteStudent} className="mt-4">
          <input type="hidden" name="id" value={s.id} />
          <ConfirmButton message={`Permanently delete ${s.first_name} ${s.last_name}'s profile and progress? This cannot be undone.`}>Delete student data</ConfirmButton>
        </form>
      </section>
    </div>
  );
}
