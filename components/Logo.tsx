import Link from 'next/link';
import { cx } from '@/lib/utils';

export function Logo({ light = false, href = '/', className, label = 'Informatix Girls' }: { light?: boolean; href?: string; className?: string; label?: string }) {
  return (
    <Link href={href} className={cx('inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight', light ? 'text-white' : 'text-purple', className)}>
      <span aria-hidden className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-brand font-mono text-sm font-bold text-white">&lt;/&gt;</span>
      {label}
    </Link>
  );
}
