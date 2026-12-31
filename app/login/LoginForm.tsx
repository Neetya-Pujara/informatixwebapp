'use client';

import { useEffect, useState } from 'react';
import { AuthForm } from '@/components/site/AuthForm';
import { useDialogs } from '@/components/site/Dialogs';
import { LINK_NOTICES, type LinkNotice } from '@/lib/authLinks';

export function LoginForm({ notice }: { notice?: LinkNotice }) {
  const { openSignup } = useDialogs();
  const [n, setN] = useState<LinkNotice | undefined>(notice);

  // Supabase sometimes reports an expired link after "#" in the address,
  // which the server can't see; check it here.
  useEffect(() => {
    if (n) return;
    const hash = new URLSearchParams(window.location.hash.slice(1));
    if (hash.has('error_code') || hash.has('error')) {
      setN('confirm_expired');
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, [n]);

  const msg = n ? LINK_NOTICES[n] : undefined;
  return (
    <AuthForm
      key={n ?? 'none'}
      mode="login"
      initialError={msg?.kind === 'error' ? msg.text : undefined}
      initialInfo={msg?.kind === 'success' ? msg.text : undefined}
      onSwitch={(m) => m === 'signup' && openSignup()}
    />
  );
}
