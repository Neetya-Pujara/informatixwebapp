'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AuthForm, type AuthMode } from './AuthForm';

type Open = { kind: 'signup' } | { kind: 'login' } | { kind: 'contact'; topic: 'volunteer' | 'partner' } | null;
type Ctx = {
  openSignup: () => void;
  openLogin: () => void;
  openContact: (topic: 'volunteer' | 'partner') => void;
};

const DialogCtx = createContext<Ctx>({ openSignup: () => {}, openLogin: () => {}, openContact: () => {} });
export const useDialogs = () => useContext(DialogCtx);

/** Holds the site's pop-ups: Join Informatix Garden, Log in, and the two email-us pop-ups. */
export function DialogProvider({ contactEmail, consentUrl, children }: { contactEmail: string; consentUrl?: string; children: React.ReactNode }) {
  const [open, setOpen] = useState<Open>(null);
  const ctx: Ctx = {
    openSignup: useCallback(() => setOpen({ kind: 'signup' }), []),
    openLogin: useCallback(() => setOpen({ kind: 'login' }), []),
    openContact: useCallback((topic: 'volunteer' | 'partner') => setOpen({ kind: 'contact', topic }), []),
  };

  // /?join=1 (used by links on other pages) opens the sign-up pop-up.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('join') === '1') setOpen({ kind: 'signup' });
    else if (params.get('login') === '1') setOpen({ kind: 'login' });
  }, []);

  const close = () => setOpen(null);
  return (
    <DialogCtx.Provider value={ctx}>
      {children}
      {open && (open.kind === 'signup' || open.kind === 'login') && (
        <AuthDialog mode={open.kind} consentUrl={consentUrl} onClose={close} onSwitch={(m) => setOpen({ kind: m })} />
      )}
      {open && open.kind === 'contact' && <ContactDialog topic={open.topic} email={contactEmail} onClose={close} />}
    </DialogCtx.Provider>
  );
}

function Modal({ labelledBy, onClose, children }: { labelledBy: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => d?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className="w-[min(560px,calc(100vw-32px))] max-h-[calc(100vh-32px)] overflow-y-auto rounded-2xl border border-violet-line bg-white p-0 text-purple shadow-[0_24px_60px_rgba(22,13,51,.35)] backdrop:bg-purple/60 backdrop:backdrop-blur-sm"
    >
      <div className="relative p-7 sm:p-8">
        <button type="button" onClick={onClose} aria-label="Close"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl text-xl text-dusty hover:bg-violet-soft">×</button>
        {children}
      </div>
    </dialog>
  );
}

function AuthDialog({ mode, consentUrl, onClose, onSwitch }: { mode: AuthMode; consentUrl?: string; onClose: () => void; onSwitch: (m: AuthMode) => void }) {
  const id = `${mode}-title`;
  return (
    <Modal labelledBy={id} onClose={onClose}>
      {mode === 'signup' ? (
        <>
          <span className="pill-pink">Informatix Garden Access</span>
          <h2 id={id} className="mt-3 pr-8 text-2xl font-extrabold tracking-tight">Your Coding Journey Starts Here.</h2>
          <p className="mt-2 text-sm leading-relaxed text-dusty">Join a community of curious minds, future innovators, and aspiring problem-solvers.</p>
          <p className="mt-2 text-sm leading-relaxed text-dusty">Whether you&apos;re completely new to programming or ready for your next challenge, there&apos;s a place for you at Informatix Girls.</p>
          <p className="mt-4 rounded-xl bg-violet-soft px-4 py-3 text-sm font-semibold text-violet">
            Open to girls and gender-diverse students in Grades 6–12, with parent or guardian{' '}
            {consentUrl ? <a href={consentUrl} target="_blank" rel="noopener noreferrer" className="underline">consent</a> : 'consent'}. Everyone starts at Beginner.
          </p>
          <ol className="mb-5 mt-4 flex gap-2 text-xs font-bold">
            <li className="rounded-full bg-brand px-3 py-1.5 text-white">1. Create account</li>
            <li className="rounded-full bg-violet-soft px-3 py-1.5 text-dusty">2. About you</li>
          </ol>
        </>
      ) : (
        <>
          <span className="pill-purple">Informatix Garden</span>
          <h2 id={id} className="mb-2 mt-3 pr-8 text-2xl font-extrabold tracking-tight">Welcome Back. Ready for Your Next Challenge?</h2>
          <p className="mb-5 text-sm leading-relaxed text-dusty">Pick up where you left off, explore new learning opportunities, and keep building your skills.</p>
        </>
      )}
      <AuthForm key={mode} mode={mode} onSwitch={onSwitch} />
    </Modal>
  );
}

const CONTACT = {
  volunteer: {
    badge: 'High School & University Students',
    badgeClass: 'pill-lime',
    title: 'Volunteer with us',
    text: 'High school and university students can volunteer to create coding lessons, lead workshops, organize events, and handle logistics. Email us and our team will get back to you.',
    include: 'your name, school or university, your grade or year, and how you’d like to help.',
    subject: 'Volunteering',
  },
  partner: {
    badge: 'Schools, Libraries & Sponsors',
    badgeClass: 'pill-gray',
    title: 'Support Informatix Girls',
    text: 'Partner with us on workshops, community events, hackathons, or sponsorships for Grades 6–12 learners. Email us and we’ll set up a time to talk.',
    include: 'your organization, how you’d like to support us, and the best way to reach you.',
    subject: 'Partnership',
  },
};

function ContactDialog({ topic, email, onClose }: { topic: 'volunteer' | 'partner'; email: string; onClose: () => void }) {
  const c = CONTACT[topic];
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the address is visible to copy by hand */
    }
  }
  const id = `contact-${topic}`;
  return (
    <Modal labelledBy={id} onClose={onClose}>
      <span className={c.badgeClass}>{c.badge}</span>
      <h2 id={id} className="mb-2 mt-3 pr-8 text-2xl font-extrabold tracking-tight">{c.title}</h2>
      <p className="text-sm leading-relaxed text-dusty">{c.text}</p>
      <div className="my-5 flex items-center gap-3 rounded-xl border border-violet-line bg-cream px-4 py-3">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6D28D9" strokeWidth="2" aria-hidden><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
        <span className="min-w-0 flex-1 truncate font-semibold">{email}</span>
        <button type="button" onClick={copy} className="btn-outline btn-sm" aria-live="polite">{copied ? 'Copied' : 'Copy'}</button>
      </div>
      <p className="text-sm text-dusty"><strong className="text-purple">Please include:</strong> {c.include}</p>
      <a href={`mailto:${email}?subject=${encodeURIComponent(c.subject)}`} className="btn-primary mt-5 w-full py-3">
        Email us: subject “{c.subject}” ↗
      </a>
    </Modal>
  );
}
