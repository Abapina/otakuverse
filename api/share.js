// Story pages (/news/<id>, routed here by vercel.json) with their own link preview.
// Apps like WhatsApp don't run the site's JavaScript, so they only see the HTML. This
// serves the normal app page with the story's headline, summary and picture in its
// preview tags. People get the usual app; if anything fails, the plain page is served.
import { getNews } from '../lib/news.js';
import { isAllowedArticle, storyImage } from '../lib/storyImage.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Replace the content of <meta property|name="key" content="..."> (or drop the tag when value is null).
function setMeta(html, key, value) {
  const re = new RegExp(`<meta (property|name)="${key.replace(/[.:]/g, '\\$&')}" content="[^"]*"\\s*/?>\\s*`, 'g');
  return html.replace(re, (m, kind) => (value == null ? '' : `<meta ${kind}="${key}" content="${esc(value)}" />\n    `));
}

// Crunchyroll's pictures are large; ask its image service for a share-sized copy.
function shareSized(url) {
  return /^https:\/\/a\.storyblok\.com\/f\/[^?]+\.(jpe?g|png|webp)$/i.test(url) ? `${url}/m/1200x630` : url;
}

let shell = { at: 0, html: '' };
async function appShell(origin) {
  if (shell.html && Date.now() - shell.at < 5 * 60 * 1000) return shell.html;
  const res = await fetch(`${origin}/index.html`, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`index.html answered ${res.status}`);
  shell = { at: Date.now(), html: await res.text() };
  return shell.html;
}

async function withStoryPreview(html, id, origin) {
  const news = await getNews();
  const story = news.items.find((s) => s.id === id);
  if (!story) return html;

  let image = story.image;
  if (!image && isAllowedArticle(story.link)) {
    image = await Promise.race([storyImage(story.link).catch(() => null), new Promise((r) => setTimeout(() => r(null), 4000))]);
  }
  image = image && /^https:\/\//.test(image) ? shareSized(image) : null;

  const title = `${story.title} · OTAKUVERSE`;
  let description = story.summary || `Anime news from ${story.sourceName}, on OTAKUVERSE.`;
  if (description.length > 200) description = description.slice(0, 199).replace(/\s+\S*$/, '') + '…'; // previews show about two lines
  const url = `${origin}/news/${id}`;

  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  html = setMeta(html, 'description', description);
  html = setMeta(html, 'og:type', 'article');
  html = setMeta(html, 'og:title', story.title);
  html = setMeta(html, 'og:description', description);
  html = setMeta(html, 'og:url', url);
  html = setMeta(html, 'twitter:title', story.title);
  html = setMeta(html, 'twitter:description', description);
  if (image) {
    html = setMeta(html, 'og:image', image);
    html = setMeta(html, 'og:image:secure_url', image);
    html = setMeta(html, 'twitter:image', image);
    // the story picture's size and type aren't known, so leave those tags out
    html = setMeta(html, 'og:image:type', null);
    html = setMeta(html, 'og:image:width', null);
    html = setMeta(html, 'og:image:height', null);
    html = setMeta(html, 'og:image:alt', story.title);
  }
  return html;
}

export default async function handler(req, res) {
  const id = String(req.query?.id || '');
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const origin = `https://${host}`;
  let html;
  try {
    html = await appShell(origin);
  } catch {
    // Without the page itself there is nothing to add tags to: send people to the app's news page.
    res.setHeader('Cache-Control', 'no-store');
    res.redirect(302, '/news');
    return;
  }
  try {
    if (/^[a-z0-9]{4,20}$/.test(id)) html = await withStoryPreview(html, id, origin);
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
  } catch {
    res.setHeader('Cache-Control', 'no-store'); // plain page this time; try the preview again next visit
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.status(200).send(html);
}
