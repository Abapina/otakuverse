// Vercel serverless function: GET /api/card?id=<story id>  (or no id for the home page card)
// The 1200×630 JPEG shown when an OTAKUVERSE link is shared (see lib/shareCard.js).
import { getNews } from '../lib/news.js';
import { homeCard, storyCard } from '../lib/shareCard.js';

export const config = { maxDuration: 30 };

export default async function handler(req, res) {
  const id = String(req.query?.id || '');
  try {
    const news = await getNews();
    const story = /^[a-z0-9]{4,20}$/.test(id) ? news.items.find((s) => s.id === id) : null;
    const jpeg = story ? await storyCard(story) : await homeCard(news.items);
    res.setHeader('Content-Type', 'image/jpeg');
    // A story's card never changes; the home card follows the day's headlines.
    res.setHeader('Cache-Control', story ? 's-maxage=604800, stale-while-revalidate=604800' : 's-maxage=1800, stale-while-revalidate=86400');
    res.status(200).send(jpeg);
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    res.redirect(302, '/og-image.jpg'); // the fixed banner, so a preview always has a picture
  }
}
