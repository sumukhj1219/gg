/**
 * GitHub usernames: 1–39 chars, alphanumeric or single hyphens,
 * cannot start or end with a hyphen.
 */
const GITHUB_USERNAME = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

export function isValidUsername(value: string): boolean {
  return GITHUB_USERNAME.test(value);
}

/** Trims input and strips a leading "@" or a pasted profile URL. */
export function normalizeUsername(raw: string): string {
  return raw
    .trim()
    .replace(/^https?:\/\/(www\.)?github\.com\//i, "")
    .replace(/^@/, "")
    .replace(/\/.*$/, "");
}
