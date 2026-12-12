// GET /api/push-check: finds new stories and sends them to subscribers as push alerts.
// Called every few minutes by the GitHub Actions schedule in .github/workflows/news-alerts.yml.
// Needs "Authorization: Bearer <CRON_SECRET>", so nobody else can trigger sends.
// Add ?test=1 to send the newest story to every subscriber (checks delivery end to end).
import { timingSafeEqual } from 'node:crypto';
import { getNews } from '../lib/news.js';
import { deliver, pushConfigured, takeNewStories } from '../lib/push.js';

export const config = { maxDuration: 60 };

function authorized(req) {
  const secret = process.env.CRON_SECRET;
  const given = String(req.headers?.authorization || '');
  const expected = `Bearer ${secret}`;
  return Boolean(secret) && given.length === expected.length && timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!authorized(req)) {
    res.status(401).json({ error: 'Not allowed' });
    return;
  }
  if (!pushConfigured()) {
    res.status(503).json({ error: 'VAPID keys are not set' });
    return;
  }
  try {
    const news = await getNews();
    if (!news.items.length) {
      res.status(502).json({ error: 'No news from the feeds right now' });
      return;
    }
    // ?test=1 sends the newest story to every subscriber, to check that alerts arrive.
    if (req.query?.test === '1') {
      const delivery = await deliver(news.items.slice(0, 1), { ignoreCategories: true });
      res.status(200).json({ test: true, story: news.items[0].title, delivery });
      return;
    }
    const { baseline, fresh } = await takeNewStories(news.items);
    const delivery = fresh.length ? await deliver(fresh) : null;
    res.status(200).json({ checkedAt: new Date().toISOString(), baseline, newStories: fresh.map((s) => s.title), delivery });
  } catch (err) {
    res.status(500).json({ error: String(err?.message || err) });
  }
}
