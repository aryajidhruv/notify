import { useCallback, useEffect, useRef, useState } from "react";
import { getUserDetails } from "../api/interests";

const POLL_MS = 10000; // re-check this often
const POLL_WINDOW_MS = 120000; // after an add, keep checking this long even if the list is empty
const SHOW_DEBUG = true; // TEMPORARY: shows the raw backend response. Set to false (or delete) when done.

// Known interest statuses. Any other value falls back to its raw text (underscores removed),
// so new backend statuses still show up without a code change.
const STATUS = {
  job_wait: { label: "Waiting in queue", style: "bg-amber-400/15 text-amber-200" },
};

function statusInfo(status = "") {
  return (
    STATUS[status] || {
      label: status.replace(/_/g, " ") || "Processing",
      style: "bg-white/10 text-white/70",
    }
  );
}

// Only make a clickable link out of real http(s) addresses
const isHttp = (u = "") => /^https?:\/\//i.test(u);

const CARD =
  "rounded-2xl border border-white/15 bg-white/[0.06] p-5 text-white shadow-2xl backdrop-blur-[2px] sm:p-6";

// One source (a website) with its status and interests underneath
function SourceCard({ source, pending }) {
  return (
    <li className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
      {/* Title row: site name on the left, overall status on the right */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="min-w-0 break-words font-medium">{source.domain || source.source_url}</p>
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs ${
            pending ? "bg-amber-400/15 text-amber-200" : "bg-emerald-400/15 text-emerald-200"
          }`}
        >
          {pending ? "Being set up" : "Active"}
        </span>
      </div>

      {isHttp(source.source_url) ? (
        <a
          href={source.source_url}
          target="_blank"
          rel="noreferrer"
          className="mt-0.5 block break-all text-xs text-white/50 underline-offset-4 hover:text-white hover:underline"
        >
          {source.source_url}
        </a>
      ) : (
        <p className="mt-0.5 break-all text-xs text-white/50">{source.source_url}</p>
      )}

      <ul className="mt-3 space-y-2">
        {(source.interests ?? []).map((interest, i) => {
          const info = pending ? statusInfo(interest.status) : null;
          return (
            <li
              key={interest.id ?? `${interest.description}-${i}`}
              className="flex flex-wrap items-start justify-between gap-2 text-sm text-white/80"
            >
              <span className="min-w-0 flex-1 break-words">{interest.description}</span>
              {pending ? (
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs ${info.style}`}>
                  {info.label}
                </span>
              ) : (
                <span className="shrink-0 rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-xs text-emerald-200">
                  Watching
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </li>
  );
}

// refreshKey: the Dashboard bumps this number after adding a source, to reload the list
export default function SourcesList({ refreshKey = 0 }) {
  const [data, setData] = useState(null); // { saved: [], non_saved: [] }
  const [raw, setRaw] = useState(null); // untouched backend response, for the debug box
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const pollUntil = useRef(0); // time (ms) until which we keep checking, even if empty

  // silent = background refresh: no spinner, and errors are ignored
  const load = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setError("");
    }
    try {
      const res = await getUserDetails();
      setRaw(res);
      setData({ saved: res?.saved ?? [], non_saved: res?.non_saved ?? [] });
    } catch (err) {
      if (!silent) {
        const status = err.response?.status;
        setError(
          !err.response
            ? "Can't reach the server. Check your connection."
            : status === 401
            ? "Your session expired. Please sign in again."
            : `Couldn't load your sources (error ${status}). Please try again.`
        );
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  // Load on mount (this is what shows previously added URLs), and again whenever the
  // Dashboard bumps refreshKey. After an add (refreshKey > 0) also start the polling window.
  useEffect(() => {
    load();
    if (refreshKey > 0) pollUntil.current = Date.now() + POLL_WINDOW_MS;
  }, [load, refreshKey]);

  // Keep re-checking while something is pending, or during the window after an add
  const hasPending = (data?.non_saved?.length ?? 0) > 0;
  useEffect(() => {
    if (!hasPending && refreshKey === 0) return;
    const id = setInterval(() => {
      const keepGoing = hasPending || Date.now() < pollUntil.current;
      if (!keepGoing) return clearInterval(id); // nothing pending and window over: stop
      if (!document.hidden) load(true); // skip while the tab is in the background
    }, POLL_MS);
    return () => clearInterval(id);
  }, [hasPending, refreshKey, load]);

  const activeCount = data?.saved.length ?? 0;
  const pendingCount = data?.non_saved.length ?? 0;
  const isEmpty = data && activeCount === 0 && pendingCount === 0;

  return (
    <section aria-label="Your sources" className={CARD}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Your sources</h2>
          {/* Summary, e.g. "1 active · 2 being set up" */}
          {data && !isEmpty && (
            <p className="mt-0.5 text-xs text-white/50">
              {activeCount} active · {pendingCount} being set up
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => load()}
          disabled={loading}
          className="shrink-0 rounded-full border border-white/25 px-3 py-1 text-xs text-white/80 hover:bg-white/10 disabled:opacity-50"
        >
          {loading && data ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* First load */}
      {loading && !data && <p className="mt-4 animate-pulse text-sm text-white/60">Loading...</p>}

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200"
        >
          {error}
        </div>
      )}

      {/* Nothing yet (different text right after an add) */}
      {isEmpty && (
        <p className="mt-4 text-sm text-white/60">
          {refreshKey > 0
            ? "Just added something? It can take a minute to show up. This list updates by itself."
            : "Nothing here yet. Add your first source above."}
        </p>
      )}

      {/* Still being set up (shown first) */}
      {pendingCount > 0 && (
        <div className="mt-5">
          <h3 className="text-sm font-medium text-white/70">Being set up</h3>
          <ul className="mt-2 space-y-3">
            {data.non_saved.map((source, i) => (
              <SourceCard key={`${source.source_url}-${i}`} source={source} pending />
            ))}
          </ul>
        </div>
      )}

      {/* Active */}
      {activeCount > 0 && (
        <div className="mt-5">
          <h3 className="text-sm font-medium text-white/70">Active</h3>
          <ul className="mt-2 space-y-3">
            {data.saved.map((source, i) => (
              <SourceCard key={`${source.source_url}-${i}`} source={source} />
            ))}
          </ul>
        </div>
      )}

      {/* TEMPORARY debug box: remove when the list works */}
      {SHOW_DEBUG && raw && (
        <details className="mt-5 text-xs text-white/50">
          <summary className="cursor-pointer">Debug: raw backend response</summary>
          <pre className="mt-2 max-h-64 overflow-auto rounded-lg bg-black/40 p-3 text-white/70">
            {JSON.stringify(raw, null, 2)}
          </pre>
        </details>
      )}
    </section>
  );
}