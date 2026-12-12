// Finds the share picture (og:image) of a news article whose RSS feed has no image.
// Only reads the top of the page (the <head>), and only for known news sites,
// so this can't be used to fetch arbitrary URLs.
const ALLOWED_HOSTS = new Set(['www.animenewsnetwork.com', 'animenewsnetwork.com', 'myanimelist.net']);
const MAX_BYTES = 96 * 1024; // the <head> is near the top; stop reading after this
const TIMEOUT_MS = 6000;

const cache = new Map(); // article URL -> image URL or null (kept while the function is warm)
const CACHE_LIMIT = 1000;

export function isAllowedArticle(url) {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && ALLOWED_HOSTS.has(u.hostname);
  } catch {
    return false;
  }
}

async function readHead(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'otakuverse/0.1 (anime news reader)', Accept: 'text/html' },
    redirect: 'follow',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok || !res.body) throw new Error(`Article answered ${res.status}`);
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let html = '';
  while (html.length < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    html += decoder.decode(value, { stream: true });
    if (html.includes('</head>')) break;
  }
  reader.cancel().catch(() => {});
  return html;
}

function findImage(html, base) {
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const key of ['og:image', 'twitter:image']) {
    for (const tag of tags) {
      if (!new RegExp(`(property|name)=["']${key}["']`, 'i').test(tag)) continue;
      const content = /content=["']([^"']+)["']/i.exec(tag)?.[1];
      if (!content) continue;
      try {
        const img = new URL(content.replace(/&amp;/g, '&'), base);
        if (img.protocol === 'https:') return img.href;
      } catch {
        /* try the next tag */
      }
    }
  }
  return null;
}

/** The article's share picture, or null if it has none. Throws on network errors. */
export async function storyImage(url) {
  if (cache.has(url)) return cache.get(url);
  const image = findImage(await readHead(url), url);
  if (cache.size >= CACHE_LIMIT) cache.delete(cache.keys().next().value);
  cache.set(url, image);
  return image;
}
