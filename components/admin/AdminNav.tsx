'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cx } from '@/lib/utils';

const ITEMS = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/approvals', label: 'Certificate approvals' },
  { href: '/admin/events', label: 'Events' },
  { href: '/admin/practice', label: 'Problem sets' },
  { href: '/admin/learn', label: 'Courses' },
  { href: '/admin/news', label: 'News' },
  { href: '/admin/badges', label: 'Badges' },
  { href: '/admin/students', label: 'Students' },
  { href: '/admin/signup-form', label: 'Sign-up form' },
  { href: '/admin/settings', label: 'Settings' },
];

export function AdminNav({ pending }: { pending: number }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
      {ITEMS.map((i) => {
        const active = i.href === '/admin' ? path === '/admin' : path.startsWith(i.href);
        return (
          <Link key={i.href} href={i.href} aria-current={active ? 'page' : undefined}
            className={cx('flex shrink-0 items-center rounded-full px-4 py-2 text-sm font-bold',
              active ? 'bg-lime text-purple' : 'text-cream/85 hover:bg-purple')}>
            {i.label}
            {i.href === '/admin/approvals' && pending > 0 && (
              <span className="ml-auto rounded-full bg-pink px-2 py-0.5 pl-2 text-xs text-white">{pending}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
