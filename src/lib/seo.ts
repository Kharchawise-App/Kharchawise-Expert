const PRODUCTION_URL = "https://experts.kharchawise.com";
const LOCAL_URL = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/;

export function siteUrl() {
  const url = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "");

  // A missing or copied-over local value must never reach canonical links or the sitemap.
  if (process.env.NODE_ENV === "production") {
    return url && !LOCAL_URL.test(url) ? url : PRODUCTION_URL;
  }
  return url || "http://localhost:3000";
}

export function absoluteUrl(path: string) {
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

export function jsonLdScript(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
