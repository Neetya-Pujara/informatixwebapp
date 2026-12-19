import Link from 'next/link';
import { requireStudent } from '@/lib/auth';
import { StudentNav } from '@/components/student/StudentNav';
import { Logo } from '@/components/Logo';
import { Avatar } from '@/components/Avatar';
import { LEVEL_LABEL } from '@/lib/utils';

export const metadata = { title: { default: 'Informatix Garden', template: '%s · Informatix Garden' } };

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const { supabase, profile } = await requireStudent();
  const { count: unread } = await supabase
    .from('notifications').select('id', { count: 'exact', head: true }).is('read_at', null);
  const n = unread ?? 0;

  return (
    <div className="min-h-screen bg-cream">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-night text-white">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-8">
          <Logo light href="/dashboard" label="Informatix Garden" />
          <div className="order-2 ml-auto flex items-center gap-2.5 text-xs font-bold lg:order-3">
            <span className="hidden rounded-full bg-violet px-3 py-1.5 sm:inline">Level: {LEVEL_LABEL[profile.level]}</span>
            <span className="rounded-full bg-ember px-3 py-1.5 font-mono">{profile.points} pts</span>
            <Link href="/dashboard#notifications" aria-label={n ? `Notifications, ${n} unread` : 'Notifications'}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 hover:bg-white/10">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10 21a2 2 0 0 0 4 0" /></svg>
              {n > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-pink-hot" />}
            </Link>
            <Link href="/profile" aria-label="My profile">
              <Avatar url={profile.avatar_url} first={profile.first_name} last={profile.last_name} size={40} className="border-pink-hot" />
            </Link>
            <form action="/auth/signout" method="post">
              <button className="h-10 rounded-xl border border-white/25 px-3.5 text-[13px] font-semibold hover:bg-white/10">Log out</button>
            </form>
          </div>
          <StudentNav unread={n} />
        </div>
      </header>
      <main className="mx-auto min-w-0 max-w-[1320px] px-4 py-8 sm:px-8 md:py-10">{children}</main>
    </div>
  );
}
