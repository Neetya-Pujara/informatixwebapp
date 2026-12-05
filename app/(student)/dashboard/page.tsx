import Link from 'next/link';
import { requireStudent } from '@/lib/auth';
import { Avatar } from '@/components/Avatar';
import { LocalTime } from '@/components/LocalTime';
import { Leaderboard } from '@/components/student/Leaderboard';
import { ProgressBar } from '@/components/student/ProgressBar';
import { MarkReadButton } from '@/components/student/MarkReadButton';
import { LEVEL_LABEL, displayName, levelProgress } from '@/lib/utils';
import type { EventRow, LeaderboardRow, NewsPost, ProblemSet, Settings } from '@/lib/types';

export const metadata = { title: 'Home' };

export default async function DashboardPage() {
  const { supabase, profile } = await requireStudent();
  const now = new Date().toISOString();

  const [settingsQ, boardQ, badgesQ, eventsQ, setsQ, enrollQ, newsQ, notifQ, coursesDoneQ] = await Promise.all([
    supabase.from('app_settings').select('*').eq('id', 1).single(),
    supabase.rpc('get_leaderboard', { p_limit: 10 }),
    supabase.from('user_badges').select('awarded_at, badges(name, icon, description)').order('awarded_at', { ascending: false }).limit(4),
    supabase.from('events').select('*').gte('starts_at', now).order('starts_at').limit(3),
    supabase.from('problem_sets').select('*').gt('deadline', now).order('deadline').limit(6),
    supabase.from('problem_set_enrollments').select('problem_set_id, completed_at'),
    supabase.from('news_posts').select('id, title, slug, category, excerpt, published_at').order('published_at', { ascending: false }).limit(2),
    supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(5),
    supabase.from('course_progress').select('course_id', { count: 'exact', head: true }),
  ]);

  const settings = settingsQ.data as Settings;
  const progress = levelProgress(profile.points, settings);
  const enrolments = (enrollQ.data ?? []) as { problem_set_id: string; completed_at: string | null }[];
  const enrolled = new Map(enrolments.map((e) => [e.problem_set_id, e]));
  const setsDone = enrolments.filter((e) => e.completed_at).length;
  const openSets = ((setsQ.data ?? []) as ProblemSet[]).filter((s) => !enrolled.get(s.id)?.completed_at).slice(0, 3);
  const events = (eventsQ.data ?? []) as EventRow[];
  const news = (newsQ.data ?? []) as Pick<NewsPost, 'id' | 'title' | 'slug' | 'category' | 'excerpt' | 'published_at'>[];
  const notifications = (notifQ.data ?? []) as { id: string; title: string; body: string; link: string | null; read_at: string | null; created_at: string }[];
  const badges = (badgesQ.data ?? []) as unknown as { awarded_at: string; badges: { name: string; icon: string; description: string } | null }[];
  const hasUnread = notifications.some((n) => !n.read_at);

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-purple p-6 text-cream md:p-8">
        <div aria-hidden className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-olive" />
        <div className="relative flex flex-wrap items-center gap-6">
          <Avatar url={profile.avatar_url} first={profile.first_name} last={profile.last_name} size={84} className="border-lime" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-lime">Welcome back</p>
            <h1 className="font-display text-4xl font-extrabold">{displayName(profile)}</h1>
            <p className="mt-1 text-cream/80">{LEVEL_LABEL[profile.level]} · {profile.points} points</p>
          </div>
          <div className="w-full max-w-xs">
            <ProgressBar pct={progress.pct} label="Progress to next level" />
            <p className="mt-2 text-sm text-cream/85">
              {progress.next ? `${progress.needed} points to ${LEVEL_LABEL[progress.next]}` : 'You reached the top level!'}
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-8 xl:grid-cols-[3fr_2fr]">
        <div className="space-y-8">
          <section aria-labelledby="opps">
            <div className="mb-4 flex items-baseline justify-between">
              <h2 id="opps" className="font-display text-2xl font-bold">Latest opportunities</h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {events.map((e) => (
                <Link key={e.id} href="/attend" className="card-flat block transition hover:border-pink">
                  <span className="pill-sun">Event · {e.points} pts</span>
                  <h3 className="mt-2 font-display text-lg font-bold">{e.title}</h3>
                  <p className="text-sm text-dusty"><LocalTime iso={e.starts_at} /></p>
                </Link>
              ))}
              {openSets.map((s) => (
                <Link key={s.id} href={`/practice/${s.id}`} className="card-flat block transition hover:border-pink">
                  <span className="pill-lime">Problem set · {s.points} pts</span>
                  <h3 className="mt-2 font-display text-lg font-bold">{s.title}</h3>
                  <p className="text-sm text-dusty">
                    {enrolled.has(s.id) ? 'In progress · ' : ''}Due <LocalTime iso={s.deadline} mode="date" />
                  </p>
                </Link>
              ))}
              {news.map((n) => (
                <Link key={n.id} href={`/news/${n.slug}`} className="card-flat block transition hover:border-pink">
                  <span className="pill-pink">{n.category}</span>
                  <h3 className="mt-2 font-display text-lg font-bold">{n.title}</h3>
                  <p className="line-clamp-2 text-sm text-dusty">{n.excerpt}</p>
                </Link>
              ))}
              {events.length + openSets.length + news.length === 0 && (
                <p className="text-dusty">Nothing new right now. Start a course in <Link href="/learn" className="link">Learn</Link>.</p>
              )}
            </div>
          </section>

          <section aria-labelledby="progress" className="card-flat">
            <h2 id="progress" className="font-display text-2xl font-bold">Your progress</h2>
            <dl className="mt-4 grid grid-cols-3 gap-4 text-center">
              <div className="rounded-2xl bg-sun/60 p-4"><dd className="font-display text-3xl font-bold">{profile.points}</dd><dt className="text-sm text-dusty">points</dt></div>
              <div className="rounded-2xl bg-lime/50 p-4"><dd className="font-display text-3xl font-bold">{setsDone}</dd><dt className="text-sm text-dusty">problem sets</dt></div>
              <div className="rounded-2xl bg-pink-soft p-4"><dd className="font-display text-3xl font-bold">{coursesDoneQ.count ?? 0}</dd><dt className="text-sm text-dusty">courses</dt></div>
            </dl>
            <div className="mt-6 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Top badges</h3>
              <Link href="/profile" className="link text-sm">All badges →</Link>
            </div>
            {badges.length ? (
              <ul className="mt-3 flex flex-wrap gap-3">
                {badges.map((b, i) => b.badges && (
                  <li key={i} className="flex items-center gap-2 rounded-full border-2 border-purple bg-white px-4 py-2 text-sm font-bold" title={b.badges.description}>
                    <span aria-hidden className="text-lg">{b.badges.icon}</span>{b.badges.name}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-dusty">Complete a problem set or attend an event to earn your first badge.</p>
            )}
          </section>
        </div>

        <div className="space-y-8">
          <section aria-labelledby="board" className="card">
            <h2 id="board" className="mb-4 font-display text-2xl font-bold">Leaderboard</h2>
            <Leaderboard rows={(boardQ.data ?? []) as LeaderboardRow[]} />
          </section>

          <section aria-labelledby="notifs" className="card-flat">
            <div className="mb-3 flex items-center justify-between">
              <h2 id="notifs" className="font-display text-2xl font-bold">Notifications</h2>
              {hasUnread && <MarkReadButton />}
            </div>
            {notifications.length === 0 ? (
              <p className="text-sm text-dusty">You&apos;re all caught up.</p>
            ) : (
              <ul className="divide-y-2 divide-purple/10">
                {notifications.map((n) => (
                  <li key={n.id} className="py-3">
                    <div className="flex items-start gap-2">
                      {!n.read_at && <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-pink" aria-label="Unread" />}
                      <div className="min-w-0">
                        {n.link ? <Link href={n.link} className="font-bold hover:text-pink-deep">{n.title}</Link> : <p className="font-bold">{n.title}</p>}
                        {n.body && <p className="text-sm text-dusty">{n.body}</p>}
                        <p className="text-xs text-dusty/80"><LocalTime iso={n.created_at} mode="date" /></p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
