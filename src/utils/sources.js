// Helpers that turn the backend's { saved, non_saved } response into one list

export function hostOf(url = "") {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

// Second-level parts such as "co" in example.co.in
const SECOND_LEVEL = ["ac", "co", "com", "edu", "gov", "net", "nic", "org"];

// "news.example.co.in" -> "Example"
export function nameFromDomain(domain = "") {
  const parts = domain.split(".");
  let i = Math.max(0, parts.length - 2);
  if (i > 0 && parts.at(-1).length === 2 && SECOND_LEVEL.includes(parts[i])) i -= 1;
  const name = parts[i] || domain;
  return name.charAt(0).toUpperCase() + name.slice(1);
}

// One entry per URL. Those still being set up come first, then the saved ones,
// each in the API's order (the API gives no dates).
// status: "verified" (in saved), else "pending" (job_wait) or "processing"
export function mergeSources(saved = [], nonSaved = []) {
  const byUrl = new Map();

  const add = (source, isSaved) => {
    let entry = byUrl.get(source.source_url);
    if (!entry) {
      const domain = hostOf(source.domain || source.source_url) || hostOf(source.source_url);
      entry = {
        url: source.source_url,
        domain,
        name: nameFromDomain(domain),
        verified: false,
        interests: [],
      };
      byUrl.set(source.source_url, entry);
    }
    if (isSaved) entry.verified = true;
    for (const interest of source.interests ?? []) {
      entry.interests.push({ ...interest, saved: isSaved });
    }
  };

  nonSaved.forEach((s) => add(s, false));
  saved.forEach((s) => add(s, true));

  return [...byUrl.values()].map((s) => {
    const waiting = s.interests.length > 0 && s.interests.every((i) => i.status === "job_wait");
    return { ...s, status: s.verified ? "verified" : waiting ? "pending" : "processing" };
  });
}

// The detail page is addressed by URL, because sources have no id
export const detailPath = (url) => `/sources/detail?url=${encodeURIComponent(url)}`;

export const isHttp = (url = "") => /^https?:\/\//i.test(url);
