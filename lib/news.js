// Daily anime news from official public RSS feeds, merged into one list.
// Runs on the server (Vercel function api/news.js, or the Vite dev server locally),
// because browsers aren't allowed to read other sites' feeds directly (CORS).
//
// Headlines, short summaries, images and links are used for every story. Sources that publish
// whole articles in their feeds (fullText below) can also be read in full on OTAKUVERSE, with
// credit and a link back (lib/fullText.js). Every story links to the original article.
import Parser from 'rss-parser';
import { fullTextFor } from './fullText.js';
import { isAllowedArticle, storyImage } from './storyImage.js';

export const SOURCES = [
  { id: 'ann', name: 'Anime News Network', url: 'https://www.animenewsnetwork.com/all/rss.xml?ann-edition=w' },
  { id: 'crunchyroll', name: 'Crunchyroll News', url: 'https://cr-news-api-service.prd.crunchyrollsvc.com/v1/en-US/rss', fullText: true },
  { id: 'mal', name: 'MyAnimeList', url: 'https://myanimelist.net/rss/news.xml' },
  { id: 'otakuusa', name: 'Otaku USA', url: 'https://otakuusamagazine.com/feed/', fullText: true },
];

export const CATEGORIES = ['Announcements', 'Industry', 'Manga', 'Reviews', 'Events', 'News'];

const CACHE_MS = 10 * 60 * 1000; // fetch the feeds at most every 10 minutes
const MAX_ITEMS = 200;
const SUMMARY_CHARS = 420;
const PREFETCH_IMAGES = 80; // newest stories whose pictures are looked up before the feed is sent
const PREFETCH_BUDGET_MS = 6000;

const parser = new Parser({
  timeout: 15000,
  headers: { 'User-Agent': 'otakuverse/0.1 (anime news reader)' },
  customFields: { item: [['media:thumbnail', 'mediaThumbnail'], ['media:content', 'mediaContent']] },
});

let cache = { at: 0, data: null };
// Full article HTML by story id, kept out of /api/news so the feed stays small (see getArticle).
let articles = new Map();

// Sort each headline into one of our categories (first match wins).
const RULES = [
  ['Reviews', /\breview(s|ed)?\b|\s[‒–-]\s(episode|episodes)\s\d/i],
  ['Manga', /\b(manga|light novels?|chapters?|volumes?|webtoons?|manhwa|manhua)\b/i],
  ['Events', /\b(conventions?|expo|festival|awards?|animejapan|comic-?con|anime expo|screenings?|concerts?|panels?)\b/i],
  ['Announcements', /\b(announce[sd]?|reveal(s|ed)?|trailers?|teasers?|pv|key visual|season \d|sequel|films?|movies?|green-?lit|premieres?|release date|casts?|opening|ending|theme song|new anime|adaptation)\b/i],
  ['Industry', /\b(box office|sales|rankings?|charts?|studios?|streaming|licen[cs]e[sd]?|netflix|layoffs?|revenue|reports?|survey|production committee|top \d+|business|merch(andise)?|collab(oration)?|partnership)\b/i],
];

function categorize(title, feedCategories = []) {
  const text = `${title} ${feedCategories.join(' ')}`;
  return RULES.find(([, re]) => re.test(text))?.[0] || 'News';
}

// Short, stable id for URLs (/news/<id>), derived from the story's link.
function storyId(link) {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < link.length; i++) {
    const c = link.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
    h2 = Math.imul(h2 ^ c, 2246822519) >>> 0;
  }
  return h1.toString(36) + h2.toString(36);
}

function pickImage(item) {
  const fromMedia = (m) => m?.$?.url || (Array.isArray(m) ? m[0]?.$?.url : undefined);
  if (fromMedia(item.mediaThumbnail)) return fromMedia(item.mediaThumbnail);
  if (fromMedia(item.mediaContent)) return fromMedia(item.mediaContent);
  if (item.enclosure?.url && /^image\//.test(item.enclosure.type || 'image/')) return item.enclosure.url;
  const img = /<img[^>]+src=["']([^"']+)["']/i.exec(item['content:encoded'] || item.content || '');
  return img ? img[1] : null;
}

function summarize(text = '') {
  const clean = text
    .replace(/\s+/g, ' ')
    .replace(/The post .* appeared first on .*$/i, '') // WordPress footer
    .replace(/Continue reading.*$/i, '')
    .trim();
  return clean.length > SUMMARY_CHARS ? clean.slice(0, SUMMARY_CHARS - 1).replace(/\s+\S*$/, '') + '…' : clean;
}

async function fetchSource(source) {
  const feed = await parser.parseURL(source.url);
  return feed.items.map((item) => {
    const feedCategories = (item.categories || []).map((c) => (typeof c === 'string' ? c : c?._)).filter(Boolean);
    const title = (item.title || '').replace(/\s+/g, ' ').trim();
    const image = pickImage(item);
    const full = source.fullText ? fullTextFor(item, source.id, image) : null;
    return {
      id: storyId(item.link || item.guid || title),
      full,
      author: (item.creator || item.author || '').trim() || null,
      title,
      link: item.link,
      source: source.id,
      sourceName: source.name,
      date: item.isoDate || (item.pubDate ? new Date(item.pubDate).toISOString() : null),
      summary: summarize(item.contentSnippet || item.summary || ''),
      image,
      category: categorize(title, feedCategories),
    };
  });
}

// Some feeds (Anime News Network, some MyAnimeList posts) have no pictures. Look up the
// article's share picture for the newest of those now, so they arrive with the feed. Lookups
// are remembered (lib/storyImage.js), so later refreshes only fetch new stories' pages.
// Whatever isn't done within the time budget is looked up by the browser via /api/story-image.
async function addMissingImages(items) {
  const queue = items.filter((s) => !s.image && isAllowedArticle(s.link)).slice(0, PREFETCH_IMAGES);
  const work = async () => {
    for (let s = queue.shift(); s; s = queue.shift()) {
      try {
        const image = await storyImage(s.link);
        if (image) s.image = image;
      } catch {
        /* leave it for the browser to try */
      }
    }
  };
  await Promise.race([
    Promise.all(Array.from({ length: 8 }, work)),
    new Promise((resolve) => setTimeout(resolve, PREFETCH_BUDGET_MS)),
  ]);
  queue.length = 0; // stop workers that are still going
}

export async function getNews() {
  if (cache.data && Date.now() - cache.at < CACHE_MS) return cache.data;

  const results = await Promise.allSettled(SOURCES.map(fetchSource));
  const seen = new Set();
  const items = results
    .flatMap((r) => (r.status === 'fulfilled' ? r.value : []))
    .filter((it) => it.link && it.title && !seen.has(it.link) && seen.add(it.link))
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
    .slice(0, MAX_ITEMS);

  await addMissingImages(items);

  const fullTexts = new Map();
  for (const s of items) {
    if (s.full) {
      fullTexts.set(s.id, s.full);
      s.readMinutes = Math.max(1, Math.round(s.full.words / 220));
    }
    s.hasFullText = Boolean(s.full);
    delete s.full;
  }

  const data = {
    fetchedAt: new Date().toISOString(),
    categories: CATEGORIES,
    sources: SOURCES.map((s, i) => ({ id: s.id, name: s.name, ok: results[i].status === 'fulfilled' })),
    items,
  };
  // Only cache a good result, so a network blip is retried on the next request.
  if (items.length) {
    cache = { at: Date.now(), data };
    articles = fullTexts;
  }
  return data;
}

/** The full article for a story, when its source publishes full text: { id, html } or null. */
export async function getArticle(id) {
  const news = await getNews();
  const story = news.items.find((s) => s.id === id);
  const full = story && articles.get(id);
  return full ? { id, html: full.html, source: story.sourceName, link: story.link } : null;
}
