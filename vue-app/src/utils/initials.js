/**
 * Initials for a club without a logo: "FC Gast 1" → "FG", "VV Oranje" → "VO".
 * Tokens with digits (team numbers, age groups like JO11-1) are skipped.
 */
export function teamInitials(name) {
  const words = String(name ?? '')
    .replace(/[^\p{L}\p{N}\s'-]/gu, ' ')
    .split(/\s+/)
    .filter((word) => word && !/\d/.test(word));
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

/**
 * A stable background for the initials badge, derived from the name. Dark
 * enough (lightness 32%) that white text stays above WCAG AA (4.5:1).
 */
export function initialsColor(name) {
  let hash = 0;
  for (const char of String(name ?? '')) hash = (hash * 31 + char.codePointAt(0)) >>> 0;
  return `hsl(${hash % 360}, 45%, 32%)`;
}
