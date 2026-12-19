import { requireAdmin } from '@/lib/auth';
import { Logo } from '@/components/Logo';
import { AdminNav } from '@/components/admin/AdminNav';

export const metadata = { title: { default: 'Admin', template: '%s · Admin · Informatix Girls' }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { supabase, user } = await requireAdmin();
  const { count } = await supabase
    .from('certificate_requests').select('id', { count: 'exact', head: true }).eq('status', 'pending');

  return (
    <div className="min-h-screen bg-cream md:flex">
      <aside className="bg-night text-white md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col">
        <div className="flex items-start justify-between px-5 py-5 md:block">
          <div>
            <Logo light href="/admin" />
            <p className="mt-1 text-xs font-bold uppercase tracking-widest text-pink-light">Admin</p>
            <a href="/" target="_blank" className="mt-2 block text-xs font-semibold text-violet-soft underline underline-offset-2 hover:text-white">View the website ↗</a>
          </div>
          <form action="/auth/signout" method="post" className="md:hidden"><button className="text-sm font-bold text-cream/80">Sign out</button></form>
        </div>
        <AdminNav pending={count ?? 0} />
        <div className="mt-auto hidden space-y-2 px-5 py-6 text-sm md:block">
          <p className="truncate text-cream/70">{user.email}</p>
          <form action="/auth/signout" method="post"><button className="font-bold text-cream/80 hover:text-cream">Sign out</button></form>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-8 md:px-10">{children}</main>
    </div>
  );
}
