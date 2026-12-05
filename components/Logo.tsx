import Link from 'next/link';
import { cx } from '@/lib/utils';

export function Logo({ light = false, href = '/', className }: { light?: boolean; href?: string; className?: string }) {
  return (
    <Link href={href} className={cx('font-display text-2xl font-extrabold tracking-tight', className)}>
      <span className={light ? 'text-cream' : 'text-purple'}>Informatix</span>
      <span className="text-pink">Girls</span>
    </Link>
  );
}
