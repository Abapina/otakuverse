// Genres supported by both Jikan (MyAnimeList genre ids) and AniList (genre names).
export const GENRES = [
  { name: 'Action', malId: 1 },
  { name: 'Adventure', malId: 2 },
  { name: 'Comedy', malId: 4 },
  { name: 'Drama', malId: 8 },
  { name: 'Fantasy', malId: 10 },
  { name: 'Horror', malId: 14 },
  { name: 'Mecha', malId: 18 },
  { name: 'Music', malId: 19 },
  { name: 'Mystery', malId: 7 },
  { name: 'Psychological', malId: 40 },
  { name: 'Romance', malId: 22 },
  { name: 'Sci-Fi', malId: 24 },
  { name: 'Slice of Life', malId: 36 },
  { name: 'Sports', malId: 30 },
  { name: 'Supernatural', malId: 37 },
  { name: 'Suspense', malId: 41, anilist: 'Thriller' },
];

export const TYPES = [
  { label: 'TV', jikan: 'tv', anilist: 'TV' },
  { label: 'Movie', jikan: 'movie', anilist: 'MOVIE' },
  { label: 'OVA', jikan: 'ova', anilist: 'OVA' },
  { label: 'ONA', jikan: 'ona', anilist: 'ONA' },
  { label: 'Special', jikan: 'special', anilist: 'SPECIAL' },
];

const SEASONS = ['winter', 'spring', 'summer', 'fall'];

export function currentSeason(date = new Date()) {
  return { year: date.getFullYear(), season: SEASONS[Math.floor(date.getMonth() / 3)] };
}

// The current season and the seven before it, newest first (e.g. "fall-2026").
export function recentSeasons(count = 8) {
  let { year, season } = currentSeason();
  let i = SEASONS.indexOf(season);
  const out = [];
  for (let n = 0; n < count; n++) {
    out.push({ value: `${SEASONS[i]}-${year}`, label: `${SEASONS[i][0].toUpperCase()}${SEASONS[i].slice(1)} ${year}`, season: SEASONS[i], year });
    i -= 1;
    if (i < 0) { i = 3; year -= 1; }
  }
  return out;
}

export function yearOptions(from = 1980) {
  const now = new Date().getFullYear() + 1;
  return Array.from({ length: now - from + 1 }, (_, i) => now - i);
}
