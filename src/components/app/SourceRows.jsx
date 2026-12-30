import { Link } from "react-router-dom";
import { detailPath } from "../../utils/sources";
import Icon from "./Icon";
import StatusBadge from "./StatusBadge";
import { CARD } from "./styles";

const MAX_CHIPS = 3;

function SourceRow({ source }) {
  const extra = source.interests.length - MAX_CHIPS;

  return (
    <li>
      <Link to={detailPath(source.url)} className="flex items-start gap-3 p-4 hover:bg-ink/5">
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-ink/10 text-sm font-semibold"
        >
          {source.name.charAt(0)}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{source.name}</p>
              <p className="truncate text-xs text-ink/60">{source.domain}</p>
            </div>
            <StatusBadge status={source.status} />
          </div>

          <ul className="mt-2 flex flex-wrap gap-1.5">
            {source.interests.slice(0, MAX_CHIPS).map((interest, i) => (
              <li
                key={interest.id ?? i}
                className="max-w-[14rem] truncate rounded-md bg-ink/10 px-2 py-0.5 text-xs text-ink/70"
              >
                {interest.description}
              </li>
            ))}
            {extra > 0 && <li className="rounded-md bg-ink/10 px-2 py-0.5 text-xs text-ink/70">+{extra}</li>}
          </ul>
        </div>

        <Icon name="arrowUp" className="mt-1 h-4 w-4 text-ink/50" />
      </Link>
    </li>
  );
}

export default function SourceRows({ sources }) {
  return (
    <ul className={`divide-y divide-ink/10 overflow-hidden ${CARD}`}>
      {sources.map((source) => (
        <SourceRow key={source.url} source={source} />
      ))}
    </ul>
  );
}
