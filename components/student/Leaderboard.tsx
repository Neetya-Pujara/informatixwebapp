import { Avatar } from '@/components/Avatar';
import { LEVEL_LABEL, cx } from '@/lib/utils';
import type { LeaderboardRow } from '@/lib/types';

export function Leaderboard({ rows }: { rows: LeaderboardRow[] }) {
  if (rows.length === 0) return <p className="text-sm text-dusty">No one is on the board yet.</p>;
  return (
    <ol className="space-y-2">
      {rows.map((r, i) => {
        const [first, last] = r.display_name.split(' ');
        const gap = i > 0 && r.rank - rows[i - 1].rank > 1;
        return (
          <li key={`${r.rank}-${i}`}>
            {gap && <p className="py-1 text-center text-dusty" aria-hidden>⋯</p>}
            <div className={cx('flex items-center gap-3 rounded-2xl px-3 py-2', r.is_me ? 'border-2 border-pink bg-pink-soft' : 'bg-cream')}>
              <span className="w-7 text-center font-display text-lg font-bold text-purple">{r.rank}</span>
              <Avatar url={r.avatar_url} first={first ?? ''} last={last ?? ''} size={32} />
              <span className="min-w-0 flex-1 truncate font-bold">{r.display_name}{r.is_me && ' (you)'}</span>
              <span className="hidden text-xs text-dusty sm:inline">{LEVEL_LABEL[r.level]}</span>
              <span className="font-display font-bold text-pink-deep">{r.points}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
