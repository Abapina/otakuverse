// Jikan and AniList describe anime differently; both are turned into this one shape
// so components never care where the data came from.
//
// { id, title, altTitle, image, banner, color, score, rank, popularityRank, members,
//   synopsis, genres[], year, season, episodes, duration, status, type, studios[],
//   startDate, airedText, trailerUrl, malUrl, source }

const STATUS = {
  RELEASING: 'Currently Airing',
  FINISHED: 'Finished Airing',
  NOT_YET_RELEASED: 'Not yet aired',
  CANCELLED: 'Cancelled',
  HIATUS: 'On Hiatus',
};
const FORMAT = { TV: 'TV', TV_SHORT: 'TV Short', MOVIE: 'Movie', SPECIAL: 'Special', OVA: 'OVA', ONA: 'ONA', MUSIC: 'Music' };
const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : null);

export function fromJikan(a) {
  const img = a.images?.webp || a.images?.jpg || {};
  return {
    id: String(a.mal_id),
    title: a.title_english || a.title,
    altTitle: a.title_english && a.title !== a.title_english ? a.title : a.title_japanese || null,
    image: img.large_image_url || img.image_url || null,
    banner: null,
    color: null,
    score: a.score ?? null,
    rank: a.rank ?? null,
    popularityRank: a.popularity ?? null,
    members: a.members ?? null,
    synopsis: a.synopsis ? a.synopsis.replace(/\[Written by MAL Rewrite\]/g, '').trim() : null,
    genres: [...(a.genres || []), ...(a.themes || [])].map((g) => g.name).slice(0, 6),
    year: a.year ?? (a.aired?.from ? new Date(a.aired.from).getFullYear() : null),
    season: cap(a.season),
    episodes: a.episodes ?? null,
    duration: a.duration && a.duration !== 'Unknown' ? a.duration : null,
    status: a.status || null,
    type: a.type || null,
    studios: (a.studios || []).map((s) => s.name),
    startDate: a.aired?.from || null,
    airedText: a.aired?.string && a.aired.string !== 'Not available' ? a.aired.string : null,
    trailerUrl: a.trailer?.youtube_id ? `https://www.youtube.com/watch?v=${a.trailer.youtube_id}` : a.trailer?.url || null,
    malUrl: a.url || `https://myanimelist.net/anime/${a.mal_id}`,
    rating: a.rating || null,
    sourceMaterial: a.source || null,
    source: 'jikan',
  };
}

function cleanDescription(text) {
  if (!text) return null;
  return text
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function isoDate({ year, month, day } = {}) {
  if (!year) return null;
  return new Date(Date.UTC(year, (month || 1) - 1, day || 1)).toISOString();
}

export function fromAniList(m) {
  const rated = m.rankings?.find((r) => r.type === 'RATED' && r.allTime);
  const popular = m.rankings?.find((r) => r.type === 'POPULAR' && r.allTime);
  const hasDay = m.startDate?.year && m.startDate?.month && m.startDate?.day;
  return {
    id: m.idMal ? String(m.idMal) : `al-${m.id}`,
    title: m.title.english || m.title.romaji,
    altTitle: m.title.english && m.title.romaji !== m.title.english ? m.title.romaji : m.title.native,
    image: m.coverImage?.extraLarge || m.coverImage?.large || null,
    banner: m.bannerImage || null,
    color: m.coverImage?.color || null,
    score: m.averageScore ? m.averageScore / 10 : null,
    rank: rated?.rank ?? null,
    popularityRank: popular?.rank ?? null,
    members: m.popularity ?? null,
    synopsis: cleanDescription(m.description),
    genres: (m.genres || []).slice(0, 6),
    year: m.seasonYear || m.startDate?.year || null,
    season: cap(m.season),
    episodes: m.episodes ?? null,
    duration: m.duration ? `${m.duration} min per ep` : null,
    status: STATUS[m.status] || null,
    type: FORMAT[m.format] || m.format || null,
    studios: (m.studios?.nodes || []).map((s) => s.name),
    startDate: hasDay ? isoDate(m.startDate) : null,
    airedText: null,
    trailerUrl: m.trailer?.site === 'youtube' ? `https://www.youtube.com/watch?v=${m.trailer.id}` : null,
    malUrl: m.idMal ? `https://myanimelist.net/anime/${m.idMal}` : null,
    anilistUrl: `https://anilist.co/anime/${m.id}`,
    rating: null,
    sourceMaterial: m.source ? cap(m.source.replace(/_/g, ' ')) : null,
    source: 'anilist',
  };
}

// Some Jikan lists repeat entries across pages; keep the first of each id.
export function uniqueById(items) {
  const seen = new Set();
  return items.filter((a) => !seen.has(a.id) && seen.add(a.id));
}
