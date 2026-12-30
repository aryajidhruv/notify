import { Link } from "react-router-dom";
import { hostOf, nameFromDomain } from "../../utils/sources";
import Icon from "./Icon";
import { CARD } from "./styles";

// Shows alerts from useAlerts(), newest first
export default function AlertRows({ alerts, emptyText = "No alerts yet" }) {
  if (alerts.length === 0) {
    return <p className={`p-6 text-center text-sm text-ink/60 ${CARD}`}>{emptyText}</p>;
  }

  return (
    <ul className={`divide-y divide-ink/10 overflow-hidden ${CARD}`}>
      {alerts.map((alert) => (
        <li key={alert.id}>
          <Link
            to={`/alerts?source=${encodeURIComponent(alert.sourceUrl)}`}
            className="flex items-start gap-3 p-4 hover:bg-ink/5"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-ink/10">
              <Icon name="mail" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold break-words">{alert.title}</span>
              <span className="block text-xs text-ink/60">{nameFromDomain(hostOf(alert.sourceUrl))}</span>
              <span className="mt-2 inline-block rounded-md bg-ink/10 px-2 py-0.5 text-xs text-ink/70">
                {alert.interest}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
