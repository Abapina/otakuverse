// Low-level AniList GraphQL client (https://docs.anilist.co/), used as a fallback
// when Jikan can't be reached. Free, no key, CORS-enabled.
const ENDPOINT = 'https://graphql.anilist.co';

export const MEDIA_FIELDS = `
  id idMal
  title { romaji english native }
  coverImage { extraLarge large color }
  bannerImage
  description(asHtml: false)
  averageScore popularity favourites
  genres format status episodes duration source
  season seasonYear
  startDate { year month day }
  endDate { year month day }
  studios(isMain: true) { nodes { name } }
  rankings { rank type allTime }
  trailer { id site }
  nextAiringEpisode { episode airingAt }
`;

export async function anilist(query, variables = {}) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(12000),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.errors) {
    throw new Error(json.errors?.[0]?.message || `AniList answered ${res.status}`);
  }
  return json.data;
}

const PAGE_QUERY = `
query ($page: Int, $perPage: Int, $sort: [MediaSort], $status: MediaStatus, $season: MediaSeason,
       $seasonYear: Int, $genre: String, $format: MediaFormat, $search: String) {
  Page(page: $page, perPage: $perPage) {
    pageInfo { hasNextPage }
    media(type: ANIME, isAdult: false, sort: $sort, status: $status, season: $season,
          seasonYear: $seasonYear, genre: $genre, format: $format, search: $search) { ${MEDIA_FIELDS} }
  }
}`;

// Null variables are ignored by AniList, so callers pass only the filters they need.
export async function anilistPage({ page = 1, perPage = 24, ...filters }) {
  const vars = { page, perPage };
  for (const [k, v] of Object.entries(filters)) if (v !== undefined && v !== null && v !== '') vars[k] = v;
  const data = await anilist(PAGE_QUERY, vars);
  return data.Page;
}

const ONE_QUERY = `
query ($id: Int, $idMal: Int) {
  Media(id: $id, idMal: $idMal, type: ANIME) { ${MEDIA_FIELDS} }
}`;

export async function anilistMedia({ id, idMal }) {
  const data = await anilist(ONE_QUERY, { id, idMal });
  return data.Media;
}
