// POST   /api/push-subscribe  { subscription, categories }  -> save or update this browser
// DELETE /api/push-subscribe  { endpoint }                  -> stop alerts for this browser
import { removeSubscriber, saveSubscriber, validSubscription } from '../lib/push.js';

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 8192) throw new Error('Body too large');
  }
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const body = await readBody(req);
    if (req.method === 'POST') {
      if (!validSubscription(body.subscription)) {
        res.status(400).json({ error: 'Invalid subscription' });
        return;
      }
      await saveSubscriber(body.subscription, body.categories);
      res.status(200).json({ ok: true });
    } else if (req.method === 'DELETE') {
      if (typeof body.endpoint !== 'string' || !body.endpoint.startsWith('https://')) {
        res.status(400).json({ error: 'Invalid endpoint' });
        return;
      }
      await removeSubscriber(body.endpoint);
      res.status(200).json({ ok: true });
    } else {
      res.setHeader('Allow', 'POST, DELETE');
      res.status(405).json({ error: 'Use POST or DELETE' });
    }
  } catch (err) {
    res.status(500).json({ error: 'Could not save your alert settings' });
  }
}
