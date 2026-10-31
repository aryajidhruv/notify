// Same valley of columns as the Signin / Signup background
const HEIGHTS = [100, 84, 68, 56, 38, 56, 68, 84, 100];

// "fixed" keeps it in place while the page scrolls over it
export default function Backdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-neutral-800"
    >
      {/* Soft glow behind the content */}
      <div className="absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_85%,rgba(186,200,220,0.28),transparent)]" />

      {/* Columns along the bottom edge */}
      <div className="absolute inset-x-0 bottom-0 flex h-[40%] items-end">
        {HEIGHTS.map((h, i) => (
          <div
            key={i}
            className="relative flex-1 border-l border-white/15 bg-black"
            style={{ height: `${h}%` }}
          >
            {/* Thin light line on top of each column */}
            <span className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/70 to-transparent" />
          </div>
        ))}
      </div>
    </div>
  );
}