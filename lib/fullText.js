// Full article text for sources that publish whole articles in their public RSS feeds
// (Crunchyroll News and Otaku USA). The feed's HTML is cleaned down to safe, plain
// formatting before it is shown on OTAKUVERSE, always with credit and a link to the original.
import sanitizeHtml from 'sanitize-html';

const MAX_CHARS = 60000; // ignore anything unexpectedly huge

const CLEAN = {
  allowedTags: ['p', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'blockquote', 'a', 'img', 'figure', 'figcaption', 'strong', 'b', 'em', 'i', 'br', 'hr'],
  allowedAttributes: { a: ['href'], img: ['src', 'alt'] },
  allowedSchemes: ['https', 'http'],
  allowProtocolRelative: false,
  transformTags: {
    h1: 'h2',
    a: (tag, attribs) => ({ tagName: 'a', attribs: { href: attribs.href, target: '_blank', rel: 'noopener noreferrer nofollow' } }),
    img: (tag, attribs) => ({ tagName: 'img', attribs: { src: attribs.src, alt: attribs.alt || '', loading: 'lazy', referrerpolicy: 'no-referrer' } }),
  },
  exclusiveFilter: (frame) =>
    // drop empty paragraphs (WordPress spacers) and images without an https address
    (frame.tag === 'p' && !frame.text.replace(/ /g, '').trim() && !frame.mediaChildren?.length) ||
    (frame.tag === 'img' && !/^https:\/\//.test(frame.attribs.src || '')),
};
CLEAN.allowedAttributes.a.push('target', 'rel');
CLEAN.allowedAttributes.img.push('loading', 'referrerpolicy');

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Crunchyroll's feed has the full text with its formatting removed. Turn it back into
// readable paragraphs of a few sentences, and put the "Source:" credit on its own line.
function paragraphsFromText(text) {
  const decoded = text
    .replace(/&#0?39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
  const [body, source] = decoded.split(/\s*Source:\s+/);
  const sentences = body.match(/[^.!?]+[.!?]+["”’)]*(\s+|$)|[^.!?]+$/g) || [body];
  const paras = [];
  let current = '';
  for (const s of sentences) {
    current += s;
    if (current.length > 320) {
      paras.push(current.trim());
      current = '';
    }
  }
  if (current.trim()) paras.push(current.trim());
  const html = paras.map((p) => `<p>${escape(p)}</p>`).join('');
  return source ? `${html}<p class="source-note">Source: ${escape(source.trim())}</p>` : html;
}

// Remove a leading picture that is the same as the story's cover, so it isn't shown twice.
function dropDuplicateCover(html, cover) {
  if (!cover) return html;
  const base = (u) => u.replace(/-\d+x\d+(\.\w+)$/, '$1').split('?')[0];
  return html.replace(/^(\s*<p>)?\s*<img src="([^"]+)"[^>]*>\s*(<\/p>)?/, (m, _o, src) => (base(src) === base(cover) ? '' : m));
}

/** Cleaned full-article HTML for a feed item, or null when the feed has no full text. */
export function fullTextFor(item, sourceId, cover) {
  const raw = item['content:encoded'];
  if (!raw || raw.length > MAX_CHARS) return null;
  let html;
  if (sourceId === 'crunchyroll') {
    if (/<[a-z][\s\S]*>/i.test(raw)) html = sanitizeHtml(raw, CLEAN);
    else html = paragraphsFromText(raw);
  } else {
    html = sanitizeHtml(
      raw.replace(/<p>The post .*? appeared first on .*?<\/p>\s*$/is, ''),
      CLEAN,
    );
  }
  html = dropDuplicateCover(html, cover).trim();
  const words = html.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).length;
  return words >= 60 ? { html, words } : null; // too short to be worth a full-article view
}
