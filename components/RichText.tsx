import { Fragment } from 'react';

/** Safe, tiny text formatter for admin-written content (news posts, recaps).
 *  Blank line = new paragraph, "## " = heading, "- " = bullet, https links become clickable.
 *  No HTML is ever injected. */
function linkify(text: string) {
  const parts = text.split(/(https:\/\/[^\s)]+)/g);
  return parts.map((part, i) =>
    /^https:\/\//.test(part) ? (
      <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="link break-all">
        {part}
      </a>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

export function RichText({ text, className }: { text: string; className?: string }) {
  const blocks = text.replace(/\r\n/g, '\n').split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className={className}>
      {blocks.map((block, i) => {
        if (block.startsWith('## ')) {
          return <h3 key={i} className="mb-3 mt-8 font-display text-2xl font-bold text-purple">{block.slice(3)}</h3>;
        }
        const lines = block.split('\n');
        if (lines.every((l) => l.trim().startsWith('- '))) {
          return (
            <ul key={i} className="mb-4 list-disc space-y-1 pl-6 text-dusty">
              {lines.map((l, j) => <li key={j}>{linkify(l.trim().slice(2))}</li>)}
            </ul>
          );
        }
        return (
          <p key={i} className="mb-4 leading-relaxed text-dusty">
            {lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                {linkify(l)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
