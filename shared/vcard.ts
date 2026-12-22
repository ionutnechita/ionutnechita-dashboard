import type { Profile } from "./content";

// A vCard 3.0, the version every phone's contacts app reads (RFC 2426).

/** Escapes a value: backslash, comma, semicolon and line breaks have meanings. */
const escape = (value: string): string =>
  value.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\r?\n/g, "\\n");

/** Folds a line longer than 75 bytes: the rest goes on lines that start with a space. */
const fold = (line: string): string => {
  const bytes = new TextEncoder();
  const parts: string[] = [];
  let current = "";
  for (const char of line) {
    const limit = parts.length ? 74 : 75;
    if (bytes.encode(current + char).length > limit) {
      parts.push(current);
      current = "";
    }
    current += char;
  }
  parts.push(current);
  return parts.join("\r\n ");
};

/**
 * The owner's contact card, from the same profile the page shows, in the
 * page's language: its location ("Galați, Romania") and the site's address.
 */
export function vcard(profile: Profile, { site, location }: { site: string, location: string }): string {
  const words = profile.name.trim().split(/\s+/);
  const family = words.length > 1 ? words.at(-1)! : "";
  const given = words.length > 1 ? words.slice(0, -1).join(" ") : words[0] ?? "";
  const [city = "", country = ""] = location.split(/,\s*/);
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escape(family)};${escape(given)};;;`,
    `FN:${escape(profile.name)}`,
    `EMAIL;TYPE=INTERNET:${escape(profile.email)}`,
    `TEL;TYPE=CELL:${profile.phoneHref.replace(/^tel:/, "")}`,
    `ADR:;;;${escape(city)};;;${escape(country)}`,
    `URL:${site}`,
    ...profile.links.map((link) => `URL:${link.url}`),
    "END:VCARD",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}
