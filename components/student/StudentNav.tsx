'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cx } from '@/lib/utils';

const ITEMS = [
  { href: '/dashboard', label: 'Home' },
  { href: '/attend', label: 'Attend' },
  { href: '/practice', label: 'Practice' },
  { href: '/learn', label: 'Learn' },
  { href: '/news', label: 'News' },
  { href: '/profile', label: 'My Profile' },
];

export function StudentNav({ unread }: { unread: number }) {
  const path = usePathname();
  return (
    <nav aria-label="Informatix Garden" className="order-3 -mx-1 flex w-full gap-1 overflow-x-auto text-sm font-semibold lg:order-2 lg:w-auto">
      {ITEMS.map((item) => {
        const active = path === item.href || path.startsWith(item.href + '/');
        return (
          <Link key={item.href} href={item.href} aria-current={active ? 'page' : undefined}
            className={cx('flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-[9px] transition',
              active ? 'bg-brand text-white' : 'text-violet-soft hover:bg-white/10 hover:text-white')}>
            {item.label}
            {item.href === '/dashboard' && unread > 0 && (
              <span className="rounded-full bg-pink-hot px-1.5 text-[11px] text-white" aria-label={`${unread} unread notifications`}>{unread}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
