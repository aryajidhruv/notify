import { Link } from "react-router-dom";
import { useSources } from "../context/SourcesContext";
import useAlerts from "../hooks/useAlerts";
import AlertRows from "../components/app/Alerts";
import Icon from "../components/app/Icon";
import LoadState, { RefreshButton } from "../components/app/LoadState";
import Radar from "../components/app/Radar";
import SourceRows from "../components/app/SourceRows";
import { CARD, PRIMARY_LINK, TEXT_LINK } from "../components/app/styles";

const PREVIEW = 3; // sources and alerts shown on the Overview

const twoDigits = (n) => String(n).padStart(2, "0");

function StatCard({ label, value, note, icon }) {
  return (
    <div className={`flex items-start justify-between gap-3 p-5 ${CARD}`}>
      <div>
        <p className="text-sm font-medium text-ink/70">{label}</p>
        <p className="mt-1 text-4xl font-semibold tabular-nums">{value}</p>
        <p className="mt-2 text-sm text-ink/60">{note}</p>
      </div>
      <span className="rounded-lg bg-ink/10 p-2.5">
        <Icon name={icon} className="h-5 w-5" />
      </span>
    </div>
  );
}

export default function Dashboard() {
  const { sources, ready, justAdded } = useSources();
  const alerts = useAlerts();
  const count = (n) => (ready ? twoDigits(n) : "—");

  return (
    <div className="space-y-6">
      <section className={`flex items-center justify-between gap-6 overflow-hidden p-6 sm:p-8 ${CARD}`}>
        <div>
          <p className="flex items-center gap-2 text-xs font-medium tracking-widest text-ink/70 uppercase">
            <Icon name="pulse" />
            Monitoring overview
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">Your signal desk.</h1>
          <p className="mt-3 max-w-md text-sm text-ink/60 sm:text-base">
            Keep an eye on your sources and see what matched your interests.
          </p>
          <Link to="/sources/new" className={`mt-6 ${PRIMARY_LINK}`}>
            <Icon name="plus" />
            Add source
          </Link>
        </div>
        <Radar className="-my-8 hidden w-72 shrink-0 md:block" />
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total sources" value={count(sources.length)} note="Across your workspace" icon="globe" />
        <StatCard
          label="Verified sources"
          value={count(sources.filter((s) => s.verified).length)}
          note="Ready for monitoring"
          icon="pulse"
        />
        {/* "—" until useAlerts() has a real API behind it */}
        <StatCard
          label="Alerts sent"
          value={alerts.length ? twoDigits(alerts.length) : "—"}
          note="In your history"
          icon="bell"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-5">
        <section className="min-w-0 space-y-3 xl:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Your sources</h2>
            <div className="flex items-center gap-3">
              <RefreshButton />
              <Link to="/sources" className={TEXT_LINK}>
                View all sources
                <Icon name="arrow" />
              </Link>
            </div>
          </div>
          <LoadState />
          {sources.length > 0 && <SourceRows sources={sources.slice(0, PREVIEW)} />}
          {ready && sources.length === 0 && (
            <p className={`p-6 text-center text-sm text-ink/60 ${CARD}`}>
              {justAdded
                ? "Just added something? It can take a minute to show up. This list updates by itself."
                : "Nothing here yet. Add your first source."}
            </p>
          )}
        </section>

        <section className="min-w-0 space-y-3 xl:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Recent alerts</h2>
            <Link to="/alerts" className={TEXT_LINK}>
              View history
              <Icon name="arrow" />
            </Link>
          </div>
          <AlertRows alerts={alerts.slice(0, PREVIEW)} />
        </section>
      </div>
    </div>
  );
}
