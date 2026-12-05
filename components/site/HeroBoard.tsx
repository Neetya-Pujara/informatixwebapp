/** Decorative "leaderboard" card used in the hero until a real photo is added. */
export function HeroBoard() {
  const rows = [
    { name: 'Maya', pts: 1280, badge: '👑' },
    { name: 'Priya', pts: 1145, badge: '🏆' },
    { name: 'Zoë', pts: 990, badge: '🚀' },
    { name: 'You?', pts: 0, badge: '🌱', you: true },
  ];
  return (
    <div aria-hidden className="relative rounded-3xl border-2 border-dashed border-lime/80 bg-plum p-6 md:p-8">
      <p className="mb-4 font-display text-lg font-bold text-lime">Leaderboard</p>
      <ol className="space-y-3">
        {rows.map((r, i) => (
          <li key={r.name}
            className={`flex items-center gap-4 rounded-2xl px-4 py-3 ${r.you ? 'border-2 border-pink bg-pink/20' : 'bg-purple/70'}`}>
            <span className="w-6 font-display text-xl font-bold text-sun">{r.you ? '—' : i + 1}</span>
            <span className="text-2xl">{r.badge}</span>
            <span className="flex-1 font-bold text-cream">{r.name}</span>
            <span className="font-display font-bold text-lime">{r.you ? 'start here' : `${r.pts} pts`}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
