'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cx } from '@/lib/utils';

const ITEMS = [
  { href: '/dashboard', label: 'Home', icon: '🏠' },
  { href: '/attend', label: 'Attend', icon: '📅' },
  { href: '/practice', label: 'Practice', icon: '🧩' },
  { href: '/learn', label: 'Learn', icon: '🎓' },
  { href: '/news', label: 'News', icon: '📰' },
  { href: '/profile', label: 'My Profile', icon: '⭐' },
];

export function StudentNav({ unread }: { unread: number }) {
  const path = usePathname();
  return (
    <nav aria-label="Platform" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:px-3 md:pb-0">
      {ITEMS.map((item) => {
        const active = path === item.href || path.startsWith(item.href + '/');
        return (
          <Link key={item.href} href={item.href} aria-current={active ? 'page' : undefined}
            className={cx('flex shrink-0 items-center gap-3 rounded-full px-4 py-2.5 text-sm font-bold transition',
              active ? 'bg-lime text-purple' : 'text-cream/85 hover:bg-plum hover:text-cream')}>
            <span aria-hidden>{item.icon}</span>
            {item.label}
            {item.href === '/dashboard' && unread > 0 && (
              <span className="ml-auto rounded-full bg-pink px-2 py-0.5 text-xs text-white" aria-label={`${unread} unread notifications`}>
                {unread}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
