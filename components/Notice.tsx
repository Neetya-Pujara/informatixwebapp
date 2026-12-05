import { cx } from '@/lib/utils';

export function Notice({ kind = 'info', children }: { kind?: 'info' | 'error' | 'success'; children: React.ReactNode }) {
  return (
    <div
      role={kind === 'error' ? 'alert' : 'status'}
      className={cx(
        'rounded-2xl border-2 px-4 py-3 text-sm font-medium',
        kind === 'error' && 'border-red-700/30 bg-red-50 text-red-800',
        kind === 'success' && 'border-olive/30 bg-lime/40 text-purple',
        kind === 'info' && 'border-purple/15 bg-sun/40 text-purple',
      )}
    >
      {children}
    </div>
  );
}
