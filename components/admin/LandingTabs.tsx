'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cx } from '@/lib/utils';

const TABS = [
  { href: '/admin/landing', label: 'Text & photos' },
  { href: '/admin/landing/cards', label: 'News & event cards' },
  { href: '/admin/landing/partners', label: 'Partners' },
  { href: '/admin/landing/faq', label: 'FAQ' },
];

export function LandingTabs() {
  const path = usePathname();
  return (
    <nav aria-label="Landing page editor" className="mb-6 flex flex-wrap gap-2">
      {TABS.map((t) => {
        const active = t.href === '/admin/landing' ? path === t.href : path.startsWith(t.href);
        return (
          <Link key={t.href} href={t.href} aria-current={active ? 'page' : undefined}
            className={cx('rounded-xl px-4 py-2 text-sm font-semibold', active ? 'bg-brand text-white' : 'border border-violet-edge bg-white hover:border-violet')}>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function LandingFlash({ saved, error }: { saved?: string; error?: string }) {
  if (error) return <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">{error}</p>;
  const msg: Record<string, string> = {
    draft: 'Saved to the draft. Visitors still see the published version until you press Publish.',
    published: 'Published. The landing page now shows these changes.',
    discarded: 'Draft discarded. The draft now matches the live page.',
    restored: 'That version was copied into the draft. Check it with Preview, then Publish to make it live.',
    '1': 'Saved. Changes to cards, partners and FAQs show on the live page straight away.',
  };
  if (!saved || !msg[saved]) return null;
  return <p role="status" className="mb-6 rounded-xl border border-[#A7F3D0] bg-lime px-4 py-3 text-sm font-semibold text-leaf">{msg[saved]}</p>;
}
