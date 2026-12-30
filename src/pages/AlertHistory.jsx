import { useSearchParams } from "react-router-dom";
import { useSources } from "../context/SourcesContext";
import useAlerts from "../hooks/useAlerts";
import AlertRows from "../components/app/Alerts";
import { FIELD } from "../components/app/styles";

export default function AlertHistory() {
  const alerts = useAlerts();
  const { sources } = useSources();
  const [params, setParams] = useSearchParams();
  const source = params.get("source") ?? "";
  const query = params.get("q") ?? "";

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const q = query.trim().toLowerCase();
  const shown = alerts
    .filter(
      (a) =>
        (!source || a.sourceUrl === source) &&
        [a.title, a.sourceUrl, a.interest].some((text) => text?.toLowerCase().includes(q))
    )
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); // newest first

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Alert history</h1>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          aria-label="Search alerts"
          placeholder="Search alerts"
          value={query}
          onChange={(e) => setParam("q", e.target.value)}
          className={`min-w-0 flex-1 ${FIELD}`}
        />
        <select
          aria-label="Filter by source"
          value={source}
          onChange={(e) => setParam("source", e.target.value)}
          className={`${FIELD} sm:max-w-xs [&_option]:bg-panel`}
        >
          <option value="">All sources</option>
          {sources.map((s) => (
            <option key={s.url} value={s.url}>
              {s.domain}
            </option>
          ))}
        </select>
      </div>

      <AlertRows alerts={shown} emptyText={alerts.length ? "No alerts match." : "No alerts yet"} />
    </div>
  );
}
