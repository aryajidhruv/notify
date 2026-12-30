import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { getUserDetails } from "../api/interests";
import { mergeSources } from "../utils/sources";

// Loads the user's sources once and shares them with every signed-in page,
// so polling carries on while the user moves between pages.
const SourcesContext = createContext(null);

const POLL_MS = 10000; // re-check this often
const POLL_WINDOW_MS = 120000; // after an add, keep checking this long even if the list is empty

export function SourcesProvider({ children }) {
  const [data, setData] = useState(null); // { saved: [], non_saved: [] }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addCount, setAddCount] = useState(0); // goes up after each added source
  const pollUntil = useRef(0); // time (ms) until which we keep checking, even if empty

  // silent = background refresh: no spinner, and errors are ignored
  const load = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setError("");
    }
    try {
      const res = await getUserDetails();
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

  useEffect(() => {
    load();
    if (addCount > 0) pollUntil.current = Date.now() + POLL_WINDOW_MS;
  }, [load, addCount]);

  // Keep re-checking while something is pending, or during the window after an add
  const hasPending = (data?.non_saved.length ?? 0) > 0;
  useEffect(() => {
    if (!hasPending && addCount === 0) return;
    const id = setInterval(() => {
      const keepGoing = hasPending || Date.now() < pollUntil.current;
      if (!keepGoing) return clearInterval(id); // nothing pending and window over: stop
      if (!document.hidden) load(true); // skip while the tab is in the background
    }, POLL_MS);
    return () => clearInterval(id);
  }, [hasPending, addCount, load]);

  const sources = useMemo(() => mergeSources(data?.saved, data?.non_saved), [data]);
  const sourceAdded = useCallback(() => setAddCount((n) => n + 1), []);

  const value = {
    sources,
    ready: data !== null, // true once one load has succeeded
    loading,
    error,
    justAdded: addCount > 0,
    refresh: () => load(),
    sourceAdded,
  };

  return <SourcesContext.Provider value={value}>{children}</SourcesContext.Provider>;
}

export const useSources = () => useContext(SourcesContext);
