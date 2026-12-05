import { cx } from '@/lib/utils';

/** Shows a photo if one is set in content/site.ts, otherwise a branded pattern (no "add photo" text). */
export function PhotoSlot({
  src, alt, dark = false, className, icon = '</>',
}: { src: string | null; alt: string; dark?: boolean; className?: string; icon?: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className={cx('h-full w-full rounded-3xl object-cover', className)} />;
  }
  return (
    <div
      aria-hidden
      className={cx(
        'relative flex h-full w-full items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed',
        dark ? 'border-lime/70 bg-plum' : 'border-pink/50 bg-pink-soft',
        className,
      )}
    >
      <div className={cx('absolute -right-6 -top-6 h-24 w-24 rounded-full', dark ? 'bg-olive/70' : 'bg-sun/70')} />
      <div className={cx('absolute -bottom-8 -left-8 h-28 w-28 rounded-full', dark ? 'bg-pink/30' : 'bg-lime/60')} />
      <span className={cx('relative font-display text-4xl font-bold', dark ? 'text-lime' : 'text-pink-deep')}>{icon}</span>
    </div>
  );
}
