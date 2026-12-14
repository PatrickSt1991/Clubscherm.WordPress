/**
 * Team helpers for the widgets (next match, results page, team page).
 * They work on processed rows (see processors/shared.js: eigenTeam, kant, datumIso).
 */

const normalize = (value) => String(value ?? '').toLowerCase().replace(/\s+/g, '');

/** "JO11-1, Heren 1" → ['JO11-1', 'Heren 1'] */
export function parseTeamList(value) {
  return String(value ?? '')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
}

/**
 * Does a team name match a filter? Exact, or the name ends with the filter so
 * "JO11-1" matches "VV Jouw Club JO11-1".
 */
export function teamMatches(name, filter) {
  const n = normalize(name);
  const f = normalize(filter);
  return !!n && !!f && (n === f || n.endsWith(f));
}

/** The club's own team in a row; when unknown both teams are candidates. */
export const ownTeamsOf = (row) => (row.eigenTeam ? [row.eigenTeam] : [row.thuisteam, row.uitteam].filter(Boolean));

/** Keep rows that involve one of the teams in `filters` (empty = keep all). */
export function filterByTeams(rows, filters) {
  const list = Array.isArray(filters) ? filters : parseTeamList(filters);
  if (list.length === 0) return rows;
  return rows.filter((row) => ownTeamsOf(row).some((name) => list.some((filter) => teamMatches(name, filter))));
}

const time = (row) => (row.datumIso ? Date.parse(row.datumIso) : Number.NaN);

/** Rows sorted by date (ascending; descending with `desc`). Rows without a date go last. */
export function sortByDate(rows, desc = false) {
  return [...rows].sort((a, b) => {
    const ta = time(a);
    const tb = time(b);
    if (Number.isNaN(ta)) return 1;
    if (Number.isNaN(tb)) return -1;
    return desc ? tb - ta : ta - tb;
  });
}

/**
 * The first upcoming match of every own team, in date order.
 * Matches between two own teams count for both.
 */
export function nextMatchPerTeam(rows, now = new Date()) {
  const seen = new Map();
  for (const row of sortByDate(rows)) {
    if (!(time(row) >= now.getTime())) continue;
    for (const team of ownTeamsOf(row)) {
      const key = normalize(team);
      if (!seen.has(key)) seen.set(key, { team, row });
    }
  }
  return [...seen.values()];
}

/** Sorted, unique own team names in the rows (for the team filter). */
export function teamsInRows(rows) {
  const names = new Map();
  for (const row of rows) {
    if (row.eigenTeam) names.set(normalize(row.eigenTeam), row.eigenTeam);
  }
  return [...names.values()].sort((a, b) => a.localeCompare(b, 'nl', { numeric: true }));
}

export const PERIODS = [
  { value: '7', label: 'Afgelopen 7 dagen' },
  { value: '14', label: 'Afgelopen 14 dagen' },
  { value: '30', label: 'Afgelopen 30 dagen' },
  { value: 'all', label: 'Alles' },
];

/**
 * Results filters.
 *   team    a team name ('' = all)
 *   side    'thuis' | 'uit' | '' (all)
 *   period  '7' | '14' | '30' | 'all'
 */
export function filterResults(rows, { team = '', side = '', period = 'all' } = {}, now = new Date()) {
  const from = period === 'all' ? null : now.getTime() - Number(period) * 24 * 60 * 60 * 1000;

  return sortByDate(
    filterByTeams(rows, team ? [team] : []).filter((row) => {
      if (side && row.kant !== side) return false;
      if (from !== null && !(time(row) >= from)) return false;
      return true;
    }),
    true
  );
}
