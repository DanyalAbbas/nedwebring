// ---------------------------------------------------------------------------
// Shared URL helpers for the directory, search and prev/next navigation.
// ---------------------------------------------------------------------------

// Strip protocol, "www.", leading "./", trailing "index.html" and slashes so
// "https://www.example.com/", "portfolios/x/index.html" and "portfolios/x/"
// all compare cleanly.
function formatUrl(url) {
  return String(url || "")
    .trim()
    .replace(/^https?:\/\/(www\.)?/i, "")
    .replace(/^www\./i, "")
    .replace(/^(\.\/)+/, "")
    .replace(/\/index\.html$/i, "")
    .replace(/\/+$/, "");
}

// Match URLs with tolerance for protocol, subdomain, index.html and slashes.
function fuzzyMatch(searchTerm, target) {
  const a = formatUrl(searchTerm).toLowerCase();
  const b = formatUrl(target).toLowerCase();
  if (!a || !b) return false;
  return a === b || a.includes(b) || b.includes(a);
}

// Make relative demo directory URLs work both on HTTP servers and file://.
function resolveSiteHref(url) {
  const raw = String(url || "").trim();
  if (
    typeof window !== "undefined" &&
    window.location &&
    window.location.protocol === "file:" &&
    !/^(https?:)?\/\//i.test(raw) &&
    raw.endsWith("/")
  ) {
    return `${raw}index.html`;
  }
  return raw;
}
