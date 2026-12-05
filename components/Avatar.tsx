import { cx, initials } from '@/lib/utils';

export function Avatar({
  url, first, last, size = 40, className,
}: { url?: string | null; first: string; last?: string; size?: number; className?: string }) {
  const style = { width: size, height: size };
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="" style={style} className={cx('rounded-full border-2 border-purple object-cover', className)} />;
  }
  return (
    <span
      style={{ ...style, fontSize: Math.max(12, size / 2.6) }}
      className={cx('inline-flex items-center justify-center rounded-full border-2 border-purple bg-lime font-display font-bold text-purple', className)}
      aria-hidden
    >
      {initials(first, last)}
    </span>
  );
}
