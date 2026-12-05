export function ProgressBar({ pct, label }: { pct: number; label: string }) {
  const v = Math.max(0, Math.min(100, pct));
  return (
    <div>
      <div className="h-4 overflow-hidden rounded-full border-2 border-purple bg-white" role="progressbar"
        aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className="h-full rounded-full bg-lime" style={{ width: `${v}%` }} />
      </div>
    </div>
  );
}
