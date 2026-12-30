import { Link, useSearchParams } from "react-router-dom";
import { useSources } from "../context/SourcesContext";
import Icon from "../components/app/Icon";
import LoadState, { RefreshButton } from "../components/app/LoadState";
import SourceRows from "../components/app/SourceRows";
import { CARD, FIELD, PRIMARY_LINK } from "../components/app/styles";

const FILTERS = [
  ["all", "All"],
  ["verified", "Verified"],
  ["pending", "Pending"],
  ["processing", "Processing"],
];

export default function Sources() {
  const { sources, ready, justAdded } = useSources();
  // Search and filter live in the address, so they survive refresh and "back"
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const status = params.get("status") ?? "all";

  const setParam = (key, value, empty) => {
    const next = new URLSearchParams(params);
    if (value === empty) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const q = query.trim().toLowerCase();
  const shown = sources.filter(
    (s) =>
      (status === "all" || s.status === status) &&
      [s.name, s.domain, s.url, ...s.interests.map((i) => i.description)].some((text) =>
        text?.toLowerCase().includes(q)
      )
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Sources</h1>
        <div className="flex items-center gap-3">
          <RefreshButton />
          <Link to="/sources/new" className={PRIMARY_LINK}>
            <Icon name="plus" />
            Add source
          </Link>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          aria-label="Search sources"
          placeholder="Search by name, URL or interest"
          value={query}
          onChange={(e) => setParam("q", e.target.value, "")}
          className={`min-w-0 flex-1 ${FIELD}`}
        />
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setParam("status", e.target.value, "all")}
          className={`${FIELD} [&_option]:bg-panel`}
        >
          {FILTERS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <LoadState />
      {shown.length > 0 && <SourceRows sources={shown} />}
      {ready && shown.length === 0 && (
        <p className={`p-6 text-center text-sm text-ink/60 ${CARD}`}>
          {sources.length > 0
            ? "No sources match your search or filter."
            : justAdded
            ? "Just added something? It can take a minute to show up. This list updates by itself."
            : "Nothing here yet. Add your first source."}
        </p>
      )}
    </div>
  );
}
