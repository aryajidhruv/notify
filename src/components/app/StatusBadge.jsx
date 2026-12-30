const STYLES = {
  verified: ["Verified", "bg-emerald-400/15 text-emerald-200 light:text-emerald-800"],
  pending: ["Pending", "bg-amber-400/15 text-amber-200 light:text-amber-800"],
  processing: ["Processing", "bg-ink/10 text-ink/70"],
};

export default function StatusBadge({ status }) {
  const [label, style] = STYLES[status];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs ${style}`}>
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}
