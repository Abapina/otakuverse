// The anime data API the pages use. Every function:
//  - tries Jikan first and falls back to AniList if Jikan can't be reached,
//  - returns data in one shape (see normalize.js),
//  - is cached in memory for 10 minutes so moving between pages doesn't refetch.
//
// List functions resolve to { items, hasNextPage, source }.
import { jikan, jikanIsDown } from './jikan.js';
import { anilistMedia, anilistPage } from './anilist.js';
import { fromAniList, fromJikan, uniqueById } from './normalize.js';
import { GENRES, TYPES } from '../data/filters.js';

const TTL_MS = 10 * 60 * 1000;
const PER_PAGE = 24;
const cache = new Map();

function cached(key, load) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.promise;
  const promise = load().catch((err) => {
    cache.delete(key); // don't keep failures
    throw err;
  });
  cache.set(key, { at: Date.now(), promise });
  return promise;
}

let warned = false;
async function withFallback(fromJikanFn, fromAniListFn) {
  if (!jikanIsDown()) {
    try {
      return { ...(await fromJikanFn()), source: 'jikan' };
    } catch (err) {
      if (!warned) {
        console.info('[otakuverse] Jikan unavailable, using AniList instead:', err.message);
        warned = true;
      }
    }
  }
  return { ...(await fromAniListFn()), source: 'anilist' };
}

const jikanList = (json) => ({
  items: uniqueById((json.data || []).map(fromJikan)),
  hasNextPage: !!json.pagination?.has_next_page,
});
const anilistList = (page) => ({
  items: uniqueById(page.media.map(fromAniList)),
  hasNextPage: !!page.pageInfo?.hasNextPage,
});

const genreFor = (malId) => GENRES.find((g) => String(g.malId) === String(malId));
const typeFor = (label) => TYPES.find((t) => t.label === label);

// ---------------------------------------------------------------------------

/** Ranked lists. mode: 'top' (highest rated), 'popular', 'airing' (top rated airing now). */
export function getTopAnime({ mode = 'top', page = 1, limit = PER_PAGE } = {}) {
  const filter = { top: undefined, popular: 'bypopularity', airing: 'airing' }[mode];
  return cached(`top:${mode}:${page}:${limit}`, () =>
    withFallback(
      async () => jikanList(await jikan('/top/anime', { filter, page, limit, sfw: true })),
      async () =>
        anilistList(
          await anilistPage({
            page,
            perPage: limit,
            sort: mode === 'popular' ? ['POPULARITY_DESC'] : ['SCORE_DESC'],
            status: mode === 'airing' ? 'RELEASING' : null,
          }),
        ),
    ),
  );
}

/** What's airing this season, most watched first. */
export function getAiringNow({ page = 1, limit = PER_PAGE } = {}) {
  return cached(`now:${page}:${limit}`, () =>
    withFallback(
      async () => jikanList(await jikan('/seasons/now', { page, limit, sfw: true })),
      async () => anilistList(await anilistPage({ page, perPage: limit, status: 'RELEASING', sort: ['POPULARITY_DESC'] })),
    ),
  );
}

/** Announced anime that hasn't started yet, most anticipated first. */
export function getUpcoming({ page = 1, limit = PER_PAGE } = {}) {
  return cached(`upcoming:${page}:${limit}`, () =>
    withFallback(
      async () => jikanList(await jikan('/seasons/upcoming', { page, limit, sfw: true })),
      async () => anilistList(await anilistPage({ page, perPage: limit, status: 'NOT_YET_RELEASED', sort: ['POPULARITY_DESC'] })),
    ),
  );
}

/** One season, e.g. getSeason({ year: 2026, season: 'fall' }). */
export function getSeason({ year, season, page = 1, limit = PER_PAGE }) {
  return cached(`season:${year}:${season}:${page}`, () =>
    withFallback(
      async () => jikanList(await jikan(`/seasons/${year}/${season}`, { page, limit, sfw: true })),
      async () =>
        anilistList(
          await anilistPage({ page, perPage: limit, season: season.toUpperCase(), seasonYear: Number(year), sort: ['POPULARITY_DESC'] }),
        ),
    ),
  );
}

/**
 * Search and filter. All filters are optional.
 * genre = MAL genre id (see data/filters.js), type = 'TV' | 'Movie' | ..., year = number,
 * status = 'airing' to only include shows airing now, orderBy = 'popularity' | 'score'.
 */
export function searchAnime({ q = '', genre, type, year, status, orderBy = 'popularity', page = 1, limit = PER_PAGE } = {}) {
  const key = `search:${q}:${genre}:${type}:${year}:${status}:${orderBy}:${page}:${limit}`;
  const g = genreFor(genre);
  const t = typeFor(type);
  return cached(key, () =>
    withFallback(
      async () =>
        jikanList(
          await jikan('/anime', {
            q: q || undefined,
            genres: g?.malId,
            type: t?.jikan,
            status,
            start_date: year ? `${year}-01-01` : undefined,
            end_date: year ? `${year}-12-31` : undefined,
            // With a search term Jikan ranks by relevance; otherwise sort by the chosen order.
            order_by: q ? undefined : orderBy === 'score' ? 'score' : 'members',
            sort: q ? undefined : 'desc',
            page,
            limit,
            sfw: true,
          }),
        ),
      async () =>
        anilistList(
          await anilistPage({
            page,
            perPage: limit,
            search: q || null,
            genre: g ? g.anilist || g.name : null,
            format: t?.anilist,
            seasonYear: year ? Number(year) : null,
            status: status === 'airing' ? 'RELEASING' : null,
            sort: q ? ['SEARCH_MATCH'] : orderBy === 'score' ? ['SCORE_DESC'] : ['POPULARITY_DESC'],
          }),
        ),
    ),
  );
}

/**
 * Trending page: rankings with optional genre and season filters.
 * mode: 'top' | 'popular' | 'airing'; season: 'fall-2026' style value or ''.
 */
export async function getRankings({ mode = 'top', genre = '', season = '', page = 1 }) {
  if (season) {
    const [name, year] = season.split('-');
    const res = await getSeason({ year, season: name, page });
    const wanted = genreFor(genre);
    let items = wanted ? res.items.filter((a) => a.genres.includes(wanted.name) || a.genres.includes(wanted.anilist)) : res.items;
    const by = mode === 'popular' ? (a) => a.members ?? 0 : (a) => a.score ?? 0;
    items = [...items].sort((a, b) => by(b) - by(a));
    return { ...res, items };
  }
  if (genre) {
    return searchAnime({ genre, orderBy: mode === 'popular' ? 'popularity' : 'score', status: mode === 'airing' ? 'airing' : undefined, page });
  }
  return getTopAnime({ mode, page });
}

/** Full details for one anime. id is a MyAnimeList id, or "al-<AniList id>" for AniList-only titles. */
export function getAnimeById(id) {
  const alOnly = String(id).startsWith('al-');
  return cached(`anime:${id}`, async () => {
    if (alOnly) {
      return fromAniList(await anilistMedia({ id: Number(String(id).slice(3)) }));
    }
    const res = await withFallback(
      async () => ({ anime: fromJikan((await jikan(`/anime/${id}/full`)).data) }),
      async () => ({ anime: fromAniList(await anilistMedia({ idMal: Number(id) })) }),
    );
    return res.anime;
  });
}
