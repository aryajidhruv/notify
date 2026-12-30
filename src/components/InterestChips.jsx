import { useId, useState } from "react";
import { INTEREST_MIN, INTEREST_MAX } from "../api/interests";

export default function InterestChips({ interests, onChange }) {
  const id = useId(); // links the label to the input
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  // Add the typed sentence as a new interest
  const addInterest = () => {
    const value = text.trim();
    if (value.length < INTEREST_MIN) {
      setError(`Use at least ${INTEREST_MIN} characters.`);
      return;
    }
    if (interests.some((i) => i.toLowerCase() === value.toLowerCase())) {
      setError("You already added that one.");
      return;
    }
    onChange([...interests, value]);
    setText("");
    setError("");
  };

  const removeInterest = (value) => onChange(interests.filter((i) => i !== value));

  // Enter adds the interest instead of submitting the whole form
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addInterest();
    }
  };

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-ink/80">
        What should we look for?
      </label>

      <div className="flex gap-2">
        <input
          id={id}
          value={text}
          maxLength={INTEREST_MAX}
          onChange={(e) => {
            setText(e.target.value);
            setError("");
          }}
          onKeyDown={handleKeyDown}
          placeholder="e.g. Exam date sheet or result announcements"
          aria-invalid={!!error}
          className={`min-w-0 flex-1 rounded-lg border bg-ink/5 px-3 py-2.5 text-base text-ink caret-ink outline-none transition placeholder:text-ink/40 focus:ring-2 sm:text-sm ${
            error
              ? "border-red-400 focus:ring-red-300/30"
              : "border-ink/20 focus:border-ink/50 focus:ring-ink/20"
          }`}
        />

        {/* type="button" so it never submits the form; dimmed only while the box is empty */}
        <button
          type="button"
          onClick={addInterest}
          disabled={!text.trim()}
          className="shrink-0 rounded-full bg-ink px-5 text-sm font-medium text-inverse transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Add
        </button>
      </div>

      <p className="mt-1 text-xs text-ink/50">
        {text.length}/{INTEREST_MAX}
      </p>
      {error && (
        <p role="alert" className="mt-1 text-sm text-red-300 light:text-red-700">
          {error}
        </p>
      )}

      {/* Added interests: translucent chips, readable in both themes */}
      {interests.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {interests.map((value) => (
            <li
              key={value}
              className="inline-flex max-w-full items-center gap-1 rounded-full border border-ink/20 bg-ink/10 py-1.5 pl-3 pr-1.5 text-sm text-ink"
            >
              <span className="min-w-0 break-words">{value}</span>
              <button
                type="button"
                onClick={() => removeInterest(value)}
                aria-label={`Remove ${value}`}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-ink/70 hover:bg-ink/20 hover:text-ink"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}