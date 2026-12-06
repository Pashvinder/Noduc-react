/*
 * Notebook sticker doodles (star, scribble, arrow, pencil, cap, stamp) synced to music beat.
 * Course concept: Inline decorative SVGs, aria-hidden accessibility, CSS transform rotation.
 */
function DoodleSvg({ kind }) {
  if (kind === 'star') {
    return (
      <svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M24 4 L28 19 L44 24 L28 29 L24 44 L20 29 L4 24 L20 19 Z" />
      </svg>
    );
  }
  if (kind === 'scribble') {
    return (
      <svg viewBox="0 0 80 28" width="76" height="26" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        <path d="M4 18 Q20 6 38 17 T76 12" />
      </svg>
    );
  }
  if (kind === 'arrow') {
    return (
      <svg viewBox="0 0 56 44" width="52" height="40" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 34 Q22 10 48 16" />
        <path d="M38 9 L50 16 L40 25" />
      </svg>
    );
  }
  if (kind === 'pencil') {
    return (
      <svg viewBox="0 0 48 48" width="42" height="42" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M32 8 L40 16 L16 40 L6 42 L8 32 Z" />
        <path d="M27 13 L35 21" />
      </svg>
    );
  }
  if (kind === 'cap') {
    return (
      <svg viewBox="0 0 56 44" width="50" height="40" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 18 L28 8 L52 18 L28 28 Z" />
        <path d="M14 23 V34 Q28 40 42 34 V23" />
        <path d="M48 20 V33" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 52 52" width="46" height="46" fill="none" stroke="currentColor" strokeWidth="2.4" strokeDasharray="5 4">
      <circle cx="26" cy="26" r="20" />
      <circle cx="26" cy="26" r="13" />
    </svg>
  );
}

const SETS = [
  [
    { kind: 'star', style: { top: '14%', right: '7%', '--sticker-rot': '12deg' } },
    { kind: 'scribble', style: { bottom: '12%', left: '6%', '--sticker-rot': '-8deg' } },
  ],
  [
    { kind: 'arrow', style: { top: '16%', left: '6%', '--sticker-rot': '-14deg' } },
    { kind: 'pencil', style: { bottom: '10%', right: '8%', '--sticker-rot': '16deg' } },
  ],
  [
    { kind: 'cap', style: { top: '14%', right: '6%', '--sticker-rot': '9deg' } },
    { kind: 'stamp', style: { bottom: '12%', left: '7%', '--sticker-rot': '-10deg' } },
    { kind: 'star', style: { bottom: '24%', right: '10%', '--sticker-rot': '22deg' } },
  ],
];

function WrapDoodles({ variant = 0 }) {
  const stickers = SETS[Math.abs(variant) % SETS.length];

  return (
    <div aria-hidden="true">
      {stickers.map((item, idx) => (
        <span key={`${item.kind}-${idx}`} className="wrap-doodle" style={item.style}>
          <DoodleSvg kind={item.kind} />
        </span>
      ))}
    </div>
  );
}

export default WrapDoodles;
