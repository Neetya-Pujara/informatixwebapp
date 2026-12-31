// What to tell someone who arrives back from an email link. Shared by the
// /auth/callback routes (which choose a notice) and the log-in page (which shows it).

export type LinkNotice = 'confirmed' | 'confirm_expired' | 'reset_expired' | 'reset_other_device' | 'link';

export const LINK_NOTICES: Record<LinkNotice, { kind: 'success' | 'error'; text: string }> = {
  confirmed: {
    kind: 'success',
    text: 'Your email is confirmed! 🎉 Log in with your email and password to get started.',
  },
  confirm_expired: {
    kind: 'error',
    text: 'This confirmation link has expired or was already used. Log in below: if your email still needs confirming, we’ll offer to send a new link.',
  },
  reset_expired: {
    kind: 'error',
    text: 'This password-reset link has expired or was already used. Click “Forgot password?” below to get a new one.',
  },
  reset_other_device: {
    kind: 'error',
    text: 'Password-reset links only work on the device and browser where you asked for them. Click “Forgot password?” below to get a new link sent from this device, or open the email on the device where you asked for it.',
  },
  link: {
    kind: 'error',
    text: 'Sign-in didn’t finish. Please log in below.',
  },
};

// Supabase reports a failed or expired link with error / error_code in the address.
export function linkFailed(params: URLSearchParams) {
  return params.has('error') || params.has('error_code');
}
