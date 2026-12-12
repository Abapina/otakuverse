// Full article text for sources that publish whole articles in their public RSS feeds
// (Crunchyroll News and Otaku USA). The feed's HTML is cleaned down to safe, plain
// formatting before it is shown on OTAKUVERSE, always with credit and a link to the original.
import { Parser } from 'htmlparser2';

const MAX_CHARS = 60000; // ignore anything unexpectedly huge

// Whitelist cleaner: the output is built here from scratch, so only these tags and
// attributes can ever reach the page. Text is re-escaped; everything else is dropped.
const ALLOWED = new Set(['p', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'blockquote', 'a', 'img', 'figure', 'figcaption', 'strong', 'b', 'em', 'i', 'br', 'hr']);
const RENAME = { h1: 'h2', h5: 'h4', h6: 'h4' };
const VOID = new Set(['img', 'br', 'hr']);
const SKIP_CONTENT = new Set(['script', 'style', 'iframe', 'noscript', 'textarea', 'template', 'svg', 'math', 'object', 'embed', 'video', 'audio', 'select', 'button', 'form']);
const safeUrl = (u) => (/^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : null);
const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function cleanHtml(raw) {
  let out = '';
  const open = []; // tags we have written and not yet closed
  let skipDepth = 0;
  const parser = new Parser(
    {
      onopentag(name, attribs) {
        if (skipDepth || SKIP_CONTENT.has(name)) {
          if (!VOID.has(name)) skipDepth++;
          return;
        }
        const tag = RENAME[name] || name;
        if (!ALLOWED.has(tag)) return;
        if (tag === 'a') {
          const href = safeUrl(attribs.href);
          out += href ? `<a href="${attr(href)}" target="_blank" rel="noopener noreferrer nofollow">` : '<a>';
        } else if (tag === 'img') {
          const src = safeUrl(attribs.src);
          if (src && src.startsWith('https://')) out += `<img src="${attr(src)}" alt="${attr(attribs.alt || '')}" loading="lazy" referrerpolicy="no-referrer">`;
          return;
        } else {
          out += `<${tag}>`;
        }
        if (!VOID.has(tag)) open.push(tag);
      },
      ontext(text) {
        if (!skipDepth) out += attr(text);
      },
      onclosetag(name, isImplied) {
        if (skipDepth) {
          if (!VOID.has(name)) skipDepth--;
          return;
        }
        const tag = RENAME[name] || name;
        if (VOID.has(tag) || !ALLOWED.has(tag)) return;
        const at = open.lastIndexOf(tag);
        if (at === -1) return;
        while (open.length > at) out += `</${open.pop()}>`;
      },
    },
    { decodeEntities: true, lowerCaseTags: true },
  );
  parser.write(raw);
  parser.end();
  while (open.length) out += `</${open.pop()}>`;
  // drop empty paragraphs (WordPress spacers) left behind
  return out.replace(/<p>(\s|\u00a0|<br>)*<\/p>/g, '');
}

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
    if (/<[a-z][\s\S]*>/i.test(raw)) html = cleanHtml(raw);
    else html = paragraphsFromText(raw);
  } else {
    html = cleanHtml(raw.replace(/<p>The post .*? appeared first on .*?<\/p>\s*$/is, ''));
  }
  html = dropDuplicateCover(html, cover).trim();
  const words = html.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).length;
  return words >= 60 ? { html, words } : null; // too short to be worth a full-article view
}
