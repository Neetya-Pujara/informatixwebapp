import { requireAdmin } from '@/lib/auth';
import { saveBadge, deleteBadge, awardBadge } from '../actions';
import { AdminHeader, Flash, type SP } from '@/components/admin/Flash';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { ConfirmButton } from '@/components/admin/ConfirmButton';
import { badgeRule } from '@/lib/utils';
import type { Badge } from '@/lib/types';

export const metadata = { title: 'Badges' };

const CRITERIA = [
  { value: 'manual', label: 'Given by an admin' },
  { value: 'points', label: 'Points reached' },
  { value: 'problem_sets_completed', label: 'Problem sets completed' },
  { value: 'courses_completed', label: 'Courses finished' },
  { value: 'events_attended', label: 'Events attended' },
  { value: 'distinctions', label: 'Distinction certificates' },
];

function BadgeFields({ b }: { b?: Badge }) {
  const k = b?.id ?? 'new';
  return (
    <div className="grid gap-3 md:grid-cols-[5rem_1fr_1fr]">
      <div><label className="label text-xs" htmlFor={`i-${k}`}>Icon</label><input id={`i-${k}`} name="icon" defaultValue={b?.icon ?? '🏅'} maxLength={16} className="input text-center text-xl" /></div>
      <div><label className="label text-xs" htmlFor={`n-${k}`}>Name</label><input id={`n-${k}`} name="name" required defaultValue={b?.name} maxLength={80} className="input" /></div>
      <div><label className="label text-xs" htmlFor={`d-${k}`}>Description</label><input id={`d-${k}`} name="description" defaultValue={b?.description} maxLength={300} className="input" /></div>
      <div className="md:col-span-2 grid gap-3 sm:grid-cols-[1fr_7rem_7rem]">
        <div>
          <label className="label text-xs" htmlFor={`c-${k}`}>Unlocked by</label>
          <select id={`c-${k}`} name="criteria" defaultValue={b?.criteria ?? 'manual'} className="input">
            {CRITERIA.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </div>
        <div><label className="label text-xs" htmlFor={`t-${k}`}>At least</label><input id={`t-${k}`} name="threshold" type="number" min={0} defaultValue={b?.threshold ?? 1} className="input" /></div>
        <div><label className="label text-xs" htmlFor={`p-${k}`}>Order</label><input id={`p-${k}`} name="position" type="number" defaultValue={b?.position ?? 0} className="input" /></div>
      </div>
      <label className="flex items-center gap-2 self-end pb-3 text-sm font-bold">
        <input type="checkbox" name="active" defaultChecked={b?.active ?? true} className="h-5 w-5 accent-pink" /> Active
      </label>
    </div>
  );
}

export default async function AdminBadges({ searchParams }: { searchParams: SP }) {
  const { supabase } = await requireAdmin();
  const [{ data }, { data: earned }] = await Promise.all([
    supabase.from('badges').select('*').order('position'),
    supabase.from('user_badges').select('badge_id'),
  ]);
  const badges = (data ?? []) as Badge[];
  const counts = new Map<string, number>();
  (earned ?? []).forEach((e: { badge_id: string }) => counts.set(e.badge_id, (counts.get(e.badge_id) ?? 0) + 1));

  return (
    <div className="max-w-4xl">
      <AdminHeader title="Badges & achievements" intro="Automatic badges are awarded the moment a student meets the rule (and to everyone who already qualifies when you save). Manual badges are given below." />
      <Flash sp={searchParams} />

      <div className="space-y-3">
        {badges.map((b) => (
          <details key={b.id} className="card-flat">
            <summary className="flex cursor-pointer flex-wrap items-center gap-3">
              <span className="text-2xl" aria-hidden>{b.icon}</span>
              <span className="font-display text-lg font-bold">{b.name}</span>
              <span className="text-sm text-dusty">{badgeRule(b)} · earned by {counts.get(b.id) ?? 0}</span>
              {!b.active && <span className="pill-gray">Inactive</span>}
            </summary>
            <form action={saveBadge} className="mt-4 space-y-3">
              <input type="hidden" name="id" value={b.id} />
              <BadgeFields b={b} />
              <SubmitButton className="btn-outline btn-sm">Save badge</SubmitButton>
            </form>
            <form action={deleteBadge} className="mt-2 text-right">
              <input type="hidden" name="id" value={b.id} />
              <ConfirmButton message={`Delete “${b.name}”? Students who earned it will lose it.`} className="link text-xs text-red-700">Delete badge</ConfirmButton>
            </form>
          </details>
        ))}
      </div>

      <form action={saveBadge} className="card-flat mt-6 space-y-3 bg-sun/30">
        <h2 className="font-display text-xl font-bold">New badge</h2>
        <BadgeFields />
        <SubmitButton className="btn-primary btn-sm">+ Add badge</SubmitButton>
      </form>

      <form action={awardBadge} className="card-flat mt-6 space-y-3">
        <h2 className="font-display text-xl font-bold">Give a badge to a student</h2>
        <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto] md:items-end">
          <div><label className="label text-xs" htmlFor="award-email">Student email</label><input id="award-email" name="email" type="email" required className="input" /></div>
          <div>
            <label className="label text-xs" htmlFor="award-badge">Badge</label>
            <select id="award-badge" name="badge_id" required className="input">
              {badges.map((b) => <option key={b.id} value={b.id}>{b.icon} {b.name}</option>)}
            </select>
          </div>
          <SubmitButton className="btn-primary btn-sm">Give badge</SubmitButton>
        </div>
      </form>
    </div>
  );
}
