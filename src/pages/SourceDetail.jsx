import { Link, useSearchParams } from "react-router-dom";
import { useSources } from "../context/SourcesContext";
import { isHttp } from "../utils/sources";
import Icon from "../components/app/Icon";
import LoadState, { RefreshButton } from "../components/app/LoadState";
import StatusBadge from "../components/app/StatusBadge";
import { CARD, TEXT_LINK } from "../components/app/styles";

// Status of one interest: saved ones are verified, the rest are still being set up
const statusOf = (interest) =>
  interest.saved ? "verified" : interest.status === "job_wait" ? "pending" : "processing";

export default function SourceDetail() {
  const [params] = useSearchParams();
  const { sources, ready } = useSources();
  const source = sources.find((s) => s.url === params.get("url"));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <Link to="/sources" className={TEXT_LINK}>
          <Icon name="back" />
          Back to sources
        </Link>
        <RefreshButton />
      </div>

      <LoadState />

      {ready && !source && (
        <p className={`p-6 text-center text-sm text-ink/60 ${CARD}`}>
          Source not found. If you just added it, it can take a minute to show up.
        </p>
      )}

      {source && (
        <article className={`p-5 sm:p-8 ${CARD}`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h1 className="min-w-0 text-2xl font-semibold tracking-tight break-words">{source.name}</h1>
            <StatusBadge status={source.status} />
          </div>

          {isHttp(source.url) ? (
            <a
              href={source.url}
              target="_blank"
              rel="noreferrer"
              className="mt-1 block text-sm break-all text-ink/60 underline-offset-4 hover:text-ink hover:underline"
            >
              {source.url}
            </a>
          ) : (
            <p className="mt-1 text-sm break-all text-ink/60">{source.url}</p>
          )}

          <h2 className="mt-6 text-sm font-medium text-ink/70">Interests</h2>
          <ul className="mt-2 divide-y divide-ink/10 border-y border-ink/10">
            {source.interests.map((interest, i) => (
              <li key={interest.id ?? i} className="flex flex-wrap items-start justify-between gap-2 py-3 text-sm">
                <span className="min-w-0 flex-1 break-words">{interest.description}</span>
                <StatusBadge status={statusOf(interest)} />
              </li>
            ))}
          </ul>
        </article>
      )}
    </div>
  );
}
