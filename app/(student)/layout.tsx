import { requireStudent } from '@/lib/auth';
import { StudentNav } from '@/components/student/StudentNav';
import { Logo } from '@/components/Logo';
import { Avatar } from '@/components/Avatar';
import { LEVEL_LABEL, displayName } from '@/lib/utils';

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const { supabase, profile } = await requireStudent();
  const { count: unread } = await supabase
    .from('notifications').select('id', { count: 'exact', head: true }).is('read_at', null);

  return (
    <div className="min-h-screen bg-cream md:flex">
      <aside className="border-b-2 border-purple bg-purple text-cream md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col md:border-b-0">
        <div className="flex items-center justify-between px-5 py-4 md:block md:py-6">
          <Logo light href="/dashboard" />
          <form action="/auth/signout" method="post" className="md:hidden">
            <button className="text-sm font-bold text-cream/80">Sign out</button>
          </form>
        </div>
        <div className="hidden items-center gap-3 px-5 pb-6 md:flex">
          <Avatar url={profile.avatar_url} first={profile.first_name} last={profile.last_name} size={48} className="border-lime" />
          <div className="min-w-0">
            <p className="truncate font-display text-lg font-bold leading-tight">{displayName(profile)}</p>
            <p className="text-sm text-lime">{profile.points} pts · {LEVEL_LABEL[profile.level]}</p>
          </div>
        </div>
        <StudentNav unread={unread ?? 0} />
        <form action="/auth/signout" method="post" className="mt-auto hidden px-5 py-6 md:block">
          <button className="text-sm font-bold text-cream/70 hover:text-cream">Sign out</button>
        </form>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-8 md:px-10 md:py-10">{children}</main>
    </div>
  );
}
