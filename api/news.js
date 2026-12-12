// Vercel serverless function: GET /api/news
// Today's anime news from official RSS feeds (see lib/news.js).
import { getNews } from '../lib/news.js';

export default async function handler(req, res) {
  try {
    const data = await getNews();
    // Vercel's CDN keeps the response for 10 minutes, so the feeds aren't hit on every visit.
    res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=1800');
    res.status(200).json(data);
  } catch (err) {
    res.status(502).json({ error: 'Could not load news feeds', detail: String(err?.message || err) });
  }
}
