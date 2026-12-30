import { useSources } from "../../context/SourcesContext";

export function RefreshButton() {
  const { loading, ready, refresh } = useSources();
  return (
    <button
      type="button"
      onClick={refresh}
      disabled={loading}
      className="shrink-0 rounded-full border border-ink/25 px-3 py-1 text-xs text-ink/80 hover:bg-ink/10 disabled:opacity-50"
    >
      {loading && ready ? "Refreshing..." : "Refresh"}
    </button>
  );
}

// The first-load and error messages for the sources list
export default function LoadState() {
  const { loading, ready, error } = useSources();
  return (
    <>
      {loading && !ready && <p className="animate-pulse text-sm text-ink/60">Loading...</p>}
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200 light:text-red-700"
        >
          {error}
        </div>
      )}
    </>
  );
}
