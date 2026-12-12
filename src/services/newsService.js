// Live anime news for the pages. Stories come from /api/news (official RSS feeds,
// see lib/news.js) and are shared by every page through one in-memory cache.
const REFRESH_MS = 10 * 60 * 1000;

let cache = { at: 0, promise: null };

/** Today's news: { fetchedAt, categories, sources, items }. Pass { force: true } to refetch. */
export function getNews({ force = false } = {}) {
  if (!force && cache.promise && Date.now() - cache.at < REFRESH_MS) return cache.promise;
  const promise = fetch('/api/news')
    .then(async (res) => {
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || `News server answered ${res.status}`);
      return json;
    })
    .catch((err) => {
      if (cache.promise === promise) cache = { at: 0, promise: null };
      throw err;
    });
  cache = { at: Date.now(), promise };
  return promise;
}

export function filterNews(items, { category = '', source = '', q = '' } = {}) {
  const query = q.trim().toLowerCase();
  return items.filter(
    (s) =>
      (!category || s.category === category) &&
      (!source || s.source === source) &&
      (!query || s.title.toLowerCase().includes(query) || s.summary.toLowerCase().includes(query)),
  );
}

/** The newest story that has a picture, for hero/featured slots. */
export function pickFeatured(items) {
  return items.find((s) => s.image) || items[0] || null;
}

export function relatedStories(items, story, count = 3) {
  const others = items.filter((s) => s.id !== story.id);
  return [...others.filter((s) => s.category === story.category), ...others.filter((s) => s.category !== story.category)].slice(0, count);
}

const DAY = 86400000;
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** "Today", "Yesterday", a weekday, or "Earlier", for grouping the feed by day. */
export function dayGroup(iso) {
  if (!iso) return 'Earlier';
  const diff = Math.round((startOfDay(new Date()) - startOfDay(new Date(iso))) / DAY);
  if (diff <= 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff < 7) return new Date(iso).toLocaleDateString(undefined, { weekday: 'long' });
  return 'Earlier';
}

export function timeAgo(iso) {
  if (!iso) return '';
  const s = Math.max(0, (Date.now() - new Date(iso)) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)}d ago`;
  return formatDate(iso);
}

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

/** Published in the last 6 hours. */
export const isFresh = (iso) => !!iso && Date.now() - new Date(iso) < 6 * 3600 * 1000;
