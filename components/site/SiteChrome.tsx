'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useDialogs } from './Dialogs';

export function BrandMark({ className = 'h-9 w-9 text-sm' }: { className?: string }) {
  return (
    <span aria-hidden className={`flex flex-none items-center justify-center rounded-xl bg-brand font-mono font-bold text-white ${className}`}>
      &lt;/&gt;
    </span>
  );
}

const NAV = [
  ['mission', 'Mission'],
  ['about', 'About Us'],
  ['garden', 'Informatix Garden'],
  ['news', 'Events & News'],
  ['partners', 'Partners'],
  ['faq', 'FAQ'],
] as const;

/**
 * Public site menu bar. On the landing page the links scroll (#mission);
 * on other pages they go back to the landing page (/#mission).
 */
export function SiteHeader({ onLanding = false, account }: { onLanding?: boolean; account?: { href: string; label: string } | null }) {
  const { openLogin, openSignup } = useDialogs();
  const [menu, setMenu] = useState(false);
  const base = onLanding ? '' : '/';
  return (
    <header className="sticky top-0 z-30 border-b border-white/15 bg-night/95 text-white backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-6 px-4 sm:px-8">
        <Link href={onLanding ? '#top' : '/'} className="flex items-center gap-2.5 text-lg font-extrabold">
          <BrandMark />
          Informatix Girls
        </Link>
        <nav aria-label="Primary" className="mx-auto hidden gap-6 text-sm font-medium lg:flex">
          {NAV.map(([id, label]) => (
            <a key={id} href={`${base}#${id}`} className="text-violet-soft/95 hover:text-white">{label}</a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          {account ? (
            <Link href={account.href} className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold">{account.label}</Link>
          ) : (
            <>
              <button type="button" onClick={openLogin} className="rounded-xl px-3.5 py-2 text-sm font-semibold hover:bg-white/10">Log In</button>
              <button type="button" onClick={openSignup} className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold">Sign Up</button>
            </>
          )}
          <button type="button" className="ml-1 rounded-xl p-2 hover:bg-white/10 lg:hidden" aria-expanded={menu} aria-controls="site-menu"
            aria-label="Menu" onClick={() => setMenu((m) => !m)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
        </div>
      </div>
      {menu && (
        <nav id="site-menu" aria-label="Primary" className="border-t border-white/10 px-4 pb-4 lg:hidden">
          {NAV.map(([id, label]) => (
            <a key={id} href={`${base}#${id}`} onClick={() => setMenu(false)} className="block rounded-lg px-3 py-2.5 text-sm font-medium text-violet-soft hover:bg-white/10">{label}</a>
          ))}
        </nav>
      )}
    </header>
  );
}

export function SiteFooter({ about, tagline, contactEmail, onLanding = false }: { about: string; tagline: string; contactEmail: string; onLanding?: boolean }) {
  const { openSignup, openContact } = useDialogs();
  const base = onLanding ? '' : '/';
  const item = 'block text-left text-sm leading-8 text-violet-soft hover:text-white';
  return (
    <footer className="bg-hero-soft text-white">
      <div className="mx-auto max-w-[1280px] px-4 pb-10 pt-14 sm:px-8">
        <div className="grid gap-8 rounded-2xl border border-white/20 bg-white/5 p-8 [grid-template-columns:repeat(auto-fit,minmax(240px,1fr))]">
          <div>
            <p className="mb-3 text-lg font-extrabold">Informatix Girls</p>
            <p className="mb-3 max-w-[440px] text-sm leading-relaxed text-violet-soft">{about}</p>
            <a href={`mailto:${contactEmail}`} className="text-sm font-semibold text-pink-light hover:text-white">{contactEmail}</a>
            <div className="mt-4 flex gap-4">
              <a href="https://www.instagram.com/informatix_girls/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="text-violet-soft hover:text-white">
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.5A4.25 4.25 0 0 0 3.5 7.75v8.5A4.25 4.25 0 0 0 7.75 20.5h8.5a4.25 4.25 0 0 0 4.25-4.25v-8.5A4.25 4.25 0 0 0 16.25 3.5h-8.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm5.25-2.5a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z"/></svg>
              </a>
              <a href="https://www.linkedin.com/company/informatix-girls/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="text-violet-soft hover:text-white">
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14ZM8.34 18.5v-7.86H5.8V18.5h2.54ZM7.07 9.57a1.47 1.47 0 1 0 0-2.94 1.47 1.47 0 0 0 0 2.94ZM18.5 18.5v-4.3c0-2.3-.5-4.07-3.18-4.07a2.79 2.79 0 0 0-2.52 1.39h-.04v-1.17H10.3V18.5h2.55v-3.88c0-1.02.2-2.01 1.46-2.01 1.25 0 1.27 1.17 1.27 2.08v3.81h2.54l-.62.01Z"/></svg>
              </a>
            </div>
          </div>
          <div>
            <p className="mb-3 text-xs font-extrabold uppercase tracking-[.1em] text-pink-light">Platform</p>
            <a className={item} href={`${base}#mission`}>Mission</a>
            <a className={item} href={`${base}#about`}>About Us</a>
            <a className={item} href={`${base}#news`}>Events &amp; News</a>
            <a className={item} href={`${base}#partners`}>Partners &amp; Sponsors</a>
          </div>
          <div>
            <p className="mb-3 text-xs font-extrabold uppercase tracking-[.1em] text-pink-light">Get Started</p>
            <button type="button" className={item} onClick={openSignup}>Create Student Account</button>
            <button type="button" className={item} onClick={() => openContact('partner')}>Support Informatix Girls</button>
            <a className={item} href={`${base}#faq`}>FAQ &amp; Consent Info</a>
          </div>
        </div>
        <div className="flex flex-wrap justify-between gap-3 pt-5 text-xs text-violet-edge">
          <span>© {new Date().getFullYear()} Informatix Girls. All rights reserved.</span>
          <span><Link href="/privacy" className="text-pink-light hover:text-white">Privacy Policy</Link> · {tagline}</span>
        </div>
      </div>
    </footer>
  );
}
