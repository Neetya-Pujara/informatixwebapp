'use client';

import { AuthForm } from '@/components/site/AuthForm';
import { useDialogs } from '@/components/site/Dialogs';

export function LoginForm({ initialError }: { initialError?: string }) {
  const { openSignup } = useDialogs();
  return <AuthForm mode="login" initialError={initialError} onSwitch={(m) => m === 'signup' && openSignup()} />;
}
