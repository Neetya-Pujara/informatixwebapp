import { requireStudent } from '@/lib/auth';
import { updateNickname } from '../actions';
import { AvatarUpload } from '@/components/student/AvatarUpload';
import { ProgressBar } from '@/components/student/ProgressBar';
import { LocalTime } from '@/components/LocalTime';
import { LEVEL_LABEL, badgeRule, levelProgress } from '@/lib/utils';
import type { Badge, Settings } from '@/lib/types';

export const metadata = { title: 'My Profile' };

export default async function ProfilePage() {
  const { supabase, profile } = await requireStudent();
  const [{ data: settings }, { data: allBadges }, { data: mine }, { data: ledger }] = await Promise.all([
    supabase.from('app_settings').select('*').eq('id', 1).single(),
    supabase.from('badges').select('*').order('position'),
    supabase.from('user_badges').select('badge_id, awarded_at'),
    supabase.from('point_events').select('points, note, source_type, created_at').order('created_at', { ascending: false }).limit(15),
  ]);
  const earned = new Map<string, string>((mine ?? []).map((m: { badge_id: string; awarded_at: string }) => [m.badge_id, m.awarded_at]));
  const badges = (allBadges ?? []) as Badge[];
  const got = badges.filter((b) => earned.has(b.id));
  const locked = badges.filter((b) => !earned.has(b.id));
  const progress = levelProgress(profile.points, settings as Settings);

  return (
    <div className="space-y-8">
      <h1 className="h1">My Profile</h1>

      <section className="card grid gap-8 md:grid-cols-[auto_1fr]">
        <AvatarUpload userId={profile.id} url={profile.avatar_url} first={profile.first_name} last={profile.last_name} />
        <div className="space-y-5">
          <div>
            <p className="text-sm font-bold text-dusty">Full name</p>
            <p className="font-display text-3xl font-bold">{profile.first_name} {profile.last_name}</p>
            <p className="text-sm text-dusty">{profile.pronouns} · Grade {profile.grade} · {profile.city}, {profile.province}</p>
          </div>
          <div>
            <p className="text-sm font-bold text-dusty">Email</p>
            <p className="font-semibold">{profile.email}</p>
            <p className="text-xs text-dusty">🔒 Only you and the Informatix Girls team can see this.</p>
          </div>
          <form action={updateNickname} className="flex flex-wrap items-end gap-3">
            <div className="min-w-[14rem] flex-1">
              <label htmlFor="nickname" className="label">Nickname</label>
              <input id="nickname" name="nickname" maxLength={40} defaultValue={profile.nickname ?? ''} className="input" placeholder="Shown on the leaderboard" />
            </div>
            <button className="btn-primary btn-sm">Save</button>
          </form>
          <div>
            <p className="text-sm font-bold text-dusty">Current level</p>
            <p className="font-display text-2xl font-bold">{LEVEL_LABEL[profile.level]} · {profile.points} pts</p>
            <div className="mt-2 max-w-md"><ProgressBar pct={progress.pct} label="Progress to next level" /></div>
            <p className="mt-1 text-sm text-dusty">
              {progress.next ? `${progress.needed} more points to reach ${LEVEL_LABEL[progress.next]}.` : 'You reached the top level!'}
            </p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-4 font-display text-2xl font-bold">Badges &amp; achievements</h2>
        {got.length === 0 ? (
          <p className="text-dusty">No badges yet — your first one is close!</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {got.map((b) => (
              <li key={b.id} className="rounded-2xl border border-violet-line bg-white p-5 text-center shadow-soft">
                <p className="text-4xl" aria-hidden>{b.icon}</p>
                <p className="mt-2 font-display text-lg font-bold">{b.name}</p>
                <p className="text-sm text-dusty">{b.description}</p>
                <p className="mt-2 text-xs text-dusty">Earned <LocalTime iso={earned.get(b.id)!} mode="date" /></p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {locked.length > 0 && (
        <section>
          <h2 className="mb-4 font-display text-2xl font-bold">Badges you can unlock</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {locked.map((b) => (
              <li key={b.id} className="rounded-2xl border-2 border-dashed border-purple/25 bg-white/60 p-5 text-center">
                <p className="text-4xl opacity-40 grayscale" aria-hidden>{b.icon}</p>
                <p className="mt-2 font-display text-lg font-bold text-dusty">{b.name}</p>
                <p className="text-sm font-bold text-pink-deep">{badgeRule(b)}</p>
                {b.description && <p className="text-xs text-dusty">{b.description}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {(ledger ?? []).length > 0 && (
        <section className="card-flat">
          <h2 className="mb-3 font-display text-2xl font-bold">Recent points</h2>
          <ul className="divide-y-2 divide-purple/10">
            {(ledger ?? []).map((l: { points: number; note: string; created_at: string }, i: number) => (
              <li key={i} className="flex items-center justify-between gap-4 py-2 text-sm">
                <span>{l.note || 'Points'}</span>
                <span className="shrink-0 font-display font-bold text-pink-deep">{l.points > 0 ? '+' : ''}{l.points}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
