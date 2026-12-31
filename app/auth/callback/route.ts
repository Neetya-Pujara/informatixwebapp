import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { linkFailed } from '@/lib/authLinks';

// Google sign-in and sign-up confirmation links come back here.
//
// A confirmation link works in two steps: Supabase confirms the email (always,
// on any device), then sends the browser here with a one-time code to sign it
// in. That second step only works in the browser where the student signed up.
// So if the code arrives but can't be used, the email IS confirmed: we say so
// and ask them to log in. Only a link Supabase rejected gets a warning.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  if (linkFailed(searchParams)) return NextResponse.redirect(`${origin}/login?notice=confirm_expired`);

  const code = searchParams.get('code');
  if (!code) return NextResponse.redirect(`${origin}/login?notice=link`);

  const supabase = createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (!error) return NextResponse.redirect(`${origin}/dashboard`);
  return NextResponse.redirect(`${origin}/login?notice=confirmed`);
}
