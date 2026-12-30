import { useState } from "react";
import { Link } from "react-router-dom";
import { addInterests } from "../api/interests";
import { useSources } from "../context/SourcesContext";
import Input from "../components/Input";
import Button from "../components/Button";
import InterestChips from "../components/InterestChips";
import Icon from "../components/app/Icon";
import { CARD, TEXT_LINK } from "../components/app/styles";

// The [&_...] rules restyle the shared Input for the card
const FORM_CARD =
  `${CARD} p-5 sm:p-8 ` +
  "[&_label]:text-ink/80 " +
  "[&_input]:border-ink/20 [&_input]:bg-ink/5 [&_input]:text-ink [&_input]:caret-ink " +
  "[&_input]:placeholder:text-ink/40";

// Filled pill for the main action, outlined pill for the secondary one
// (the trailing ! makes these win over Button's own colours)
const PRIMARY = "w-full rounded-full! bg-ink! text-inverse! hover:bg-ink/90!";
const SECONDARY =
  "w-full rounded-full! border! border-ink/25! bg-transparent! text-ink! hover:bg-ink/10!";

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

export default function AddSource() {
  const { sourceAdded } = useSources();
  const [sourceUrl, setSourceUrl] = useState("");
  const [interests, setInterests] = useState([]);
  const [urlError, setUrlError] = useState("");
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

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
      sourceAdded(); // reload the list and start polling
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
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Add a source</h1>
      <p className="mt-2 text-sm text-ink/60">
        Paste a notice-board link and describe what you care about. We'll email you when
        something matches.
      </p>

      {submitted ? (
        // Processing is async on the backend, so we confirm and set expectations
        <div className={`mt-6 ${FORM_CARD} text-center`}>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300 light:text-emerald-700">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="mt-4 text-lg font-semibold">Source added</h2>
          <p className="mt-1 text-sm text-ink/60">
            We're setting it up in the background. Track it under Sources, and
            you'll get an email when something matches your interests.
          </p>
          <Button variant="secondary" onClick={reset} className={`mt-6 ${SECONDARY}`}>
            Add another source
          </Button>
          <Link to="/sources" className={`mt-4 ${TEXT_LINK}`}>
            View sources
            <Icon name="arrow" />
          </Link>
        </div>
      ) : (
        // noValidate: show our own error message instead of the browser's popup
        <form onSubmit={handleSubmit} noValidate className={`mt-6 space-y-5 ${FORM_CARD}`}>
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
            className="[&_p]:text-red-300 light:[&_p]:text-red-700"
          />

          <InterestChips interests={interests} onChange={setInterests} />

          {/* Small example so the user knows what a good interest looks like */}
          <p className="text-xs text-ink/50">
            Example: "Tell me when driving licence renewal appointments open up."
            {interests.length > 0 && ` · ${interests.length} added`}
          </p>

          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200 light:text-red-700"
            >
              {formError}
            </div>
          )}

          <Button type="submit" loading={loading} className={PRIMARY}>
            Start watching
          </Button>
        </form>
      )}
    </div>
  );
}
