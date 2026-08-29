const SLUG_ALPHABET = "abcdefghijkmnpqrstuvwxyz23456789";

/** Random, hard-to-guess suffix (avoids ambiguous chars). */
export function randomSlugSuffix(length = 6): string {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += SLUG_ALPHABET[Math.floor(Math.random() * SLUG_ALPHABET.length)];
  }
  return out;
}

/** Builds a slug like "ana-x7k2p" from a name + random suffix. */
export function buildSlug(name: string): string {
  const base = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // strip accents
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 20);
  const safeBase = base || "date";
  return `${safeBase}-${randomSlugSuffix()}`;
}
