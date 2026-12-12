// Vercel serverless function: GET /api/story-image?url=<article link>
// Redirects to the article's share picture, for stories whose feed has no image
// (Anime News Network, some MyAnimeList posts). See lib/storyImage.js.
import { isAllowedArticle, storyImage } from '../lib/storyImage.js';

export default async function handler(req, res) {
  const url = req.query?.url;
  if (!url || !isAllowedArticle(url)) {
    res.status(400).json({ error: 'url must be an Anime News Network or MyAnimeList article' });
    return;
  }
  try {
    const image = await storyImage(url);
    if (!image) {
      // No picture: the page shows its generated artwork. Ask again in a day.
      res.setHeader('Cache-Control', 's-maxage=86400');
      res.status(404).json({ error: 'No image for this article' });
      return;
    }
    // Articles don't change their picture, so Vercel's CDN keeps this answer for a week.
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800, immutable');
    res.statusCode = 302;
    res.setHeader('Location', image);
    res.end();
  } catch {
    res.setHeader('Cache-Control', 'no-store'); // don't remember a temporary failure
    res.status(502).json({ error: 'Could not read the article' });
  }
}
