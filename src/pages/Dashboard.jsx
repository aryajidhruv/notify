import { useState } from "react";
import { addInterests } from "../api/interests";
import { useAuth } from "../context/AuthContext";
import { getNameFromEmail } from "../utils/getName";
import Backdrop from "../components/Backdrop";
import Navbar from "../components/Navbar";
import Input from "../components/Input";
import Button from "../components/Button";
import SourcesList from "../components/SourcesList";
import InterestChips from "../components/InterestChips";

// Same glass card as the auth pages. The [&_...] rules restyle the shared
// Input / InterestChips for the dark card, so those files don't need to change.
const CARD =
  "rounded-2xl border border-white/15 bg-white/[0.06] p-5 text-white shadow-2xl backdrop-blur-[2px] sm:p-8 " +
  "[&_label]:text-white/80 " +
  "[&_input]:border-white/20 [&_input]:bg-white/5 [&_input]:text-white [&_input]:caret-white " +
  "[&_input]:placeholder:text-white/40";

// White pill for the main action, outlined pill for the secondary one
// (the trailing ! makes these win over Button's own colours)
const PRIMARY = "w-full rounded-full! bg-white! text-black! hover:bg-white/90!";
const SECONDARY =
  "w-full rounded-full! border! border-white/25! bg-transparent! text-white! hover:bg-white/10!";

// The three things the user does, shown above the form
const STEPS = [
  "Paste the page link",
  "Say what you care about",
  "Get an email when it matches",
];

// Accept only real http(s) URLs
function isValidUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

// 400 -> detail string, 422 -> detail array of { msg }
function getErrorMessage(err) {
  if (!err.response) return "Can't reach the server. Check your connection.";
  const detail = err.response.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map((d) => d.msg).join(", ");
  return "Something went wrong. Please try again.";
}

export default function Dashboard() {
  const { user } = useAuth();
  const [sourceUrl, setSourceUrl] = useState("");
  const [interests, setInterests] = useState([]);
  const [urlError, setUrlError] = useState("");
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0); // bump to reload "Your sources"

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUrlError("");
    setFormError("");

    // Client-side checks before hitting the API
    const url = sourceUrl.trim();
    if (!isValidUrl(url)) {
      setUrlError("Enter a full link, starting with http:// or https://");
      return;
    }
    if (interests.length === 0) {
      setFormError("Add at least one interest. Press Enter or click Add after typing.");
      return;
    }

    setLoading(true);
    try {
      await addInterests(url, interests);
      setSubmitted(true);
      setRefreshKey((k) => k + 1); // tell SourcesList to reload so the new source appears
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // Reset everything for another source
  const reset = () => {
    setSourceUrl("");
    setInterests([]);
    setFormError("");
    setSubmitted(false);
  };

  return (
    <div className="relative isolate min-h-dvh text-white">
      {/* Same background as the Signin / Signup pages */}
      <Backdrop />

      <Navbar variant="glass" />

      <main className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
        <p className="text-sm text-white/60">
          Hi, <span className="font-medium text-white">{getNameFromEmail(user?.email)}</span>
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Add a source</h1>
        <p className="mt-2 text-sm text-white/60">
          Paste a notice-board link and describe what you care about. We'll email you when
          something matches.
        </p>

        {/* How it works: stacked on phones, three columns from sm up */}
        <ol className="mt-6 grid gap-2 sm:grid-cols-3">
          {STEPS.map((text, i) => (
            <li
              key={text}
              className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white/70"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-medium text-white">
                {i + 1}
              </span>
              {text}
            </li>
          ))}
        </ol>

        {submitted ? (
          // Processing is async on the backend, so we confirm and set expectations
          <div className={`mt-6 ${CARD} text-center`}>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="mt-4 text-lg font-semibold">Source added</h2>
            <p className="mt-1 text-sm text-white/60">
              We're setting it up in the background. Track it under "Your sources" below, and
              you'll get an email when something matches your interests.
            </p>
            <Button variant="secondary" onClick={reset} className={`mt-6 ${SECONDARY}`}>
              Add another source
            </Button>
          </div>
        ) : (
          // noValidate: show our own error message instead of the browser's popup
          <form onSubmit={handleSubmit} noValidate className={`mt-6 space-y-5 ${CARD}`}>
            <Input
              label="Page URL"
              type="url"
              inputMode="url"
              autoCapitalize="off"
              autoCorrect="off"
              placeholder="https://example.com/announcements"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              error={urlError}
              className="[&_p]:text-red-300"
            />

            <InterestChips interests={interests} onChange={setInterests} />

            {/* Small example so the user knows what a good interest looks like */}
            <p className="text-xs text-white/50">
              Example: "Tell me when driving licence renewal appointments open up."
              {interests.length > 0 && ` · ${interests.length} added`}
            </p>

            {formError && (
              <div
                role="alert"
                className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200"
              >
                {formError}
              </div>
            )}

            <Button type="submit" loading={loading} className={PRIMARY}>
              Start watching
            </Button>
          </form>
        )}

        {/* The user's sources with their status; reloads whenever refreshKey changes */}
        <div className="mt-8">
          <SourcesList refreshKey={refreshKey} />
        </div>
      </main>
    </div>
  );
}