import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSources } from "../context/SourcesContext";
import { getNameFromEmail } from "../utils/getName";
import Icon from "../components/app/Icon";
import { CARD } from "../components/app/styles";

export default function Profile() {
  const { user, logout } = useAuth();
  const { sources, ready } = useSources();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  const name = getNameFromEmail(user?.email); // the backend has no name field

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      navigate("/signin", { replace: true });
    }
  };

  const stats = [
    ["Total sources", sources.length],
    ["Verified sources", sources.filter((s) => s.verified).length],
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Profile</h1>

      <section className={`p-6 sm:p-8 ${CARD}`}>
        <div className="flex items-center gap-4">
          <span
            aria-hidden="true"
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-ink text-2xl font-semibold text-inverse uppercase"
          >
            {name.charAt(0)}
          </span>
          <p className="min-w-0 text-xl font-semibold break-words">{name}</p>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-3">
          {stats.map(([label, value]) => (
            <div key={label} className="rounded-xl border border-ink/10 p-4">
              <dt className="text-sm text-ink/60">{label}</dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums">{ready ? value : "—"}</dd>
            </div>
          ))}
        </dl>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-ink/25 px-5 py-2.5 text-sm font-medium hover:bg-ink/10 disabled:opacity-50"
        >
          <Icon name="logout" />
          {loggingOut ? "Logging out..." : "Log out"}
        </button>
      </section>
    </div>
  );
}
