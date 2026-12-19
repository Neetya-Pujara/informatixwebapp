import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// Google sign-in, sign-up confirmation links and password-reset links all
// return here with a one-time code. A reset is recognised by the short-lived
// cookie the "Forgot password?" form sets in this browser.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const isReset = request.cookies.get('ig_pw_reset')?.value === '1';

  let dest = `${origin}/login?error=callback`;
  if (code) {
    const supabase = createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) dest = isReset ? `${origin}/reset-password` : `${origin}/dashboard`;
  }
  if (isReset && !dest.endsWith('/reset-password')) dest = `${origin}/login?error=reset`;

  const res = NextResponse.redirect(dest);
  if (isReset) res.cookies.set('ig_pw_reset', '', { path: '/', maxAge: 0 });
  return res;
}
