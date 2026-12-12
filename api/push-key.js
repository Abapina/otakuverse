// GET /api/push-key: the public VAPID key browsers need to subscribe to news alerts.
// Answers 503 when push isn't set up, so the site falls back to in-tab alerts.
import { publicKey, pushConfigured, storageMode } from '../lib/push.js';

export default function handler(req, res) {
  const onVercel = Boolean(process.env.VERCEL);
  if (!pushConfigured() || (onVercel && storageMode() !== 'redis')) {
    res.status(503).json({ error: 'Push alerts are not set up on this server' });
    return;
  }
  res.setHeader('Cache-Control', 's-maxage=3600');
  res.status(200).json({ publicKey: publicKey() });
}
