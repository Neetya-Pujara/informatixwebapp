import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { linkFailed } from '@/lib/authLinks';

// Password-reset links come back here (their own address, so they are never
// mistaken for sign-up confirmations). Add this address to Supabase ->
// Authentication -> URL Configuration -> Redirect URLs.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  if (linkFailed(searchParams)) return NextResponse.redirect(`${origin}/login?notice=reset_expired`);

  const code = searchParams.get('code');
  if (!code) return NextResponse.redirect(`${origin}/login?notice=reset_expired`);

  const supabase = createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (!error) return NextResponse.redirect(`${origin}/reset-password`);
  // The code only works in the browser that asked for the reset.
  return NextResponse.redirect(`${origin}/login?notice=reset_other_device`);
}
