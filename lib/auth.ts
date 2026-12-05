import 'server-only';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Profile } from '@/lib/types';

export async function getContext() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, profile: null as Profile | null, isAdmin: false };

  const [{ data: isAdmin }, { data: profile }] = await Promise.all([
    supabase.rpc('is_admin'),
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
  ]);
  return { supabase, user, profile: (profile as Profile | null) ?? null, isAdmin: Boolean(isAdmin) };
}

/** Signed-in student with a completed profile. Redirects everyone else. */
export async function requireStudent() {
  const ctx = await getContext();
  if (!ctx.user) redirect('/login');
  if (ctx.isAdmin) redirect('/admin');
  if (!ctx.profile) redirect('/onboarding');
  return { supabase: ctx.supabase, user: ctx.user, profile: ctx.profile };
}

/** Signed-in admin. Redirects everyone else. */
export async function requireAdmin() {
  const ctx = await getContext();
  if (!ctx.user) redirect('/admin/login');
  if (!ctx.isAdmin) redirect('/admin/login?error=not_admin');
  return { supabase: ctx.supabase, user: ctx.user };
}
