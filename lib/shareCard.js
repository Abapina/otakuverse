// Share cards: the 1200×630 pictures shown when an OTAKUVERSE link is posted in WhatsApp,
// X, Facebook and others. Each story gets a sharp card with its picture, headline, category
// and source, drawn here (publishers' own pictures are often small and carry no headline).
import { readFileSync } from 'node:fs';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';

export const CARD_W = 1200;
export const CARD_H = 630;

const fonts = [
  { name: 'Space Grotesk', data: readFileSync(new URL('./fonts/SpaceGrotesk-Bold.ttf', import.meta.url)), weight: 700, style: 'normal' },
  { name: 'Inter', data: readFileSync(new URL('./fonts/Inter-Medium.ttf', import.meta.url)), weight: 500, style: 'normal' },
];

// Small helper so the layout reads like HTML without needing JSX.
const h = (type, style, ...children) => ({ type, props: { style: { display: 'flex', ...style }, children: children.flat().filter((c) => c !== null && c !== false) } });
const img = (src, style) => ({ type: 'img', props: { src, width: CARD_W, height: CARD_H, style } });

const PURPLE = '#a855f7';
const PAD_X = 56;
const PAD_Y = 44;
const SOFT = '#c4b5fd';

function clip(text, max) {
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  return t.length > max ? t.slice(0, max - 1).replace(/\s+\S*$/, '') + '…' : t;
}

// Fetch a picture and turn it into a card-sized JPEG data URL (or null if it can't be used).
async function backgroundFrom(url) {
  if (!url || !/^https:\/\//.test(url)) return null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(6000), headers: { 'User-Agent': 'otakuverse/0.1 (share card)' } });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > 15 * 1024 * 1024) return null;
    const jpeg = await sharp(buf).resize(CARD_W, CARD_H, { fit: 'cover', position: 'attention' }).jpeg({ quality: 85 }).toBuffer();
    return `data:image/jpeg;base64,${jpeg.toString('base64')}`;
  } catch {
    return null;
  }
}

const logo = h(
  'div',
  { alignItems: 'center', gap: 14 },
  h('div', { width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #9333ea, #6d28d9)', alignItems: 'center', justifyContent: 'center' },
    h('div', { width: 18, height: 18, borderRadius: 99, border: '4px solid white' })),
  h('div', { fontFamily: 'Space Grotesk', fontSize: 30, letterSpacing: 6, color: 'white' }, 'OTAKU', h('span', { color: PURPLE }, 'VERSE')),
);

const pill = (text, style = {}) =>
  h('div', { padding: '8px 18px', borderRadius: 99, fontSize: 22, fontFamily: 'Inter', color: SOFT, background: 'rgba(147, 51, 234, 0.28)', border: '1.5px solid rgba(196, 181, 253, 0.45)', ...style }, text);

async function render(tree) {
  const svg = await satori(tree, { width: CARD_W, height: CARD_H, fonts });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: CARD_W } }).render().asPng();
  // JPEG keeps photos small enough for WhatsApp (it skips large preview images).
  return sharp(png).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
}

/** A story's share card as a JPEG buffer. */
export async function storyCard(story) {
  const bg = await backgroundFrom(story.image);
  const title = clip(story.title, 110);
  const size = title.length > 80 ? 52 : title.length > 50 ? 60 : 68;
  return render(
    h('div', { width: CARD_W, height: CARD_H, position: 'relative', background: 'linear-gradient(135deg, #1e1034 0%, #09090f 60%, #2a0f4a 100%)', fontFamily: 'Inter' },
      bg && img(bg, { position: 'absolute', top: 0, left: 0, width: CARD_W, height: CARD_H, objectFit: 'cover' }),
      // darken the picture so the headline is always readable
      h('div', { position: 'absolute', top: 0, left: 0, width: CARD_W, height: CARD_H, background: bg ? 'linear-gradient(180deg, rgba(9,9,15,0.75) 0%, rgba(9,9,15,0.35) 32%, rgba(9,9,15,0.92) 72%, rgba(9,9,15,0.98) 100%)' : 'transparent' }),
      h('div', { position: 'absolute', top: PAD_Y, left: PAD_X, width: CARD_W - 2 * PAD_X, height: CARD_H - 2 * PAD_Y, flexDirection: 'column', justifyContent: 'space-between' },
        h('div', { justifyContent: 'space-between', alignItems: 'center' }, logo, pill(story.category || 'News')),
        h('div', { flexDirection: 'column', gap: 22 },
          h('div', { fontFamily: 'Space Grotesk', fontSize: size, lineHeight: 1.12, color: 'white', textShadow: '0 2px 12px rgba(0,0,0,0.6)' }, title),
          h('div', { alignItems: 'center', gap: 16, fontSize: 24, color: '#d4d4de' },
            h('div', { width: 10, height: 10, borderRadius: 99, background: '#34d399' }),
            `From ${story.sourceName}`,
            h('div', { color: '#6b6b84' }, '·'),
            h('div', { color: SOFT }, 'Read it on OTAKUVERSE'),
          ),
        ),
      ),
    ),
  );
}

/** The home page card: today's top headlines. */
export async function homeCard(stories) {
  const top = stories.slice(0, 3);
  return render(
    h('div', { width: CARD_W, height: CARD_H, position: 'relative', background: 'radial-gradient(circle at 85% 10%, #4c1d95 0%, #1a0f2e 35%, #09090f 70%)', fontFamily: 'Inter' },
     h('div', { position: 'absolute', top: PAD_Y, left: PAD_X, width: CARD_W - 2 * PAD_X, height: CARD_H - 2 * PAD_Y, flexDirection: 'column', justifyContent: 'space-between' },
      h('div', { justifyContent: 'space-between', alignItems: 'center' }, logo, pill('● Live anime news', { color: '#6ee7b7', background: 'rgba(16,185,129,0.15)', border: '1.5px solid rgba(110,231,183,0.4)' })),
      h('div', { fontFamily: 'Space Grotesk', fontSize: 50, color: 'white' }, 'Today’s anime news, all in one place'),
      h('div', { flexDirection: 'column', gap: 14 },
        top.map((s) =>
          h('div', { alignItems: 'center', gap: 18, padding: '14px 22px', borderRadius: 18, background: 'rgba(20,20,31,0.85)', border: '1.5px solid #2e2e4a' },
            h('div', { fontSize: 18, color: SOFT, width: 205, flexShrink: 0 }, (s.category || 'News').toUpperCase()),
            h('div', { fontSize: 26, color: 'white' }, clip(s.title, 58)),
          ),
        ),
      ),
     ),
    ),
  );
}
