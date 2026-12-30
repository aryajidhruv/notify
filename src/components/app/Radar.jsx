// Decorative radar for the Overview header. It takes its colour from the text colour.
const RINGS = [28, 56, 84, 112, 140];
const DOTS = [[62, 52], [208, 68], [248, 50], [40, 166], [228, 182]];

export default function Radar({ className = "" }) {
  return (
    <svg viewBox="0 0 300 240" className={className} fill="none" stroke="currentColor" aria-hidden="true">
      {RINGS.map((r) => (
        <circle key={r} cx="150" cy="120" r={r} opacity="0.18" />
      ))}
      <path d="M51 21l198 198M249 21L51 219M150 0v240" opacity="0.12" strokeDasharray="3 5" />

      {/* Rotating sweep */}
      <g className="origin-[150px_120px] animate-[spin_8s_linear_infinite] motion-reduce:animate-none">
        <path d="M150 120V8A112 112 0 01229 41z" fill="currentColor" stroke="none" opacity="0.1" />
        <path d="M150 120l79-79" opacity="0.6" />
      </g>

      <path d="M10 120h60l10-16 12 26 14-48 16 66 12-28h16M184 120h16l10-16 12 28 10-12h58" opacity="0.7" />

      {DOTS.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="7" opacity="0.35" />
          <circle cx={x} cy={y} r="2.5" fill="currentColor" stroke="none" />
        </g>
      ))}

      <circle cx="150" cy="120" r="18" className="fill-ink stroke-none" />
      <path
        d="M144 125v-7a6 6 0 1112 0v7l2 2h-16zM148 130h4"
        className="stroke-inverse"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
