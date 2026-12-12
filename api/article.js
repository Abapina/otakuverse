// Vercel serverless function: GET /api/article?id=<story id>
// The full text of a story whose publisher includes whole articles in its RSS feed
// (Crunchyroll News, Otaku USA). Other stories answer 404: read them on the publisher's site.
import { getArticle } from '../lib/news.js';

export default async function handler(req, res) {
  const id = String(req.query?.id || '');
  if (!/^[a-z0-9]{4,20}$/.test(id)) {
    res.status(400).json({ error: 'Missing or invalid id' });
    return;
  }
  try {
    const article = await getArticle(id);
    if (!article) {
      res.setHeader('Cache-Control', 's-maxage=600');
      res.status(404).json({ error: 'No full text for this story' });
      return;
    }
    // Articles rarely change once published, so the CDN can keep them for a day.
    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');
    res.status(200).json(article);
  } catch (err) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ error: 'Could not load the article', detail: String(err?.message || err) });
  }
}
