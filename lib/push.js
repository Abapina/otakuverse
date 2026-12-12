// Web Push: news alerts that arrive even when OTAKUVERSE is closed.
//
// - Subscriptions (one per browser) are kept in Upstash Redis (free plan, added from
//   Vercel's Storage tab, which sets KV_REST_API_URL and KV_REST_API_TOKEN).
// - api/push-check.js runs every few minutes (GitHub Actions schedule), finds new stories
//   and sends them to every subscriber whose categories match.
// - Messages are signed with the VAPID keys in VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY.
import { createHash } from 'node:crypto';
import * as webpushModule from 'web-push';

// web-push is a CommonJS package: Node puts it on .default, Vite's dev loader on the namespace.
const webpush = webpushModule.default ?? webpushModule;

const SITE = 'https://otakuverse-eight.vercel.app';
const SUBS_KEY = 'otakuverse:push:subs'; // hash: endpoint hash -> { subscription, categories }
const SEEN_KEY = 'otakuverse:push:seen'; // JSON array of story ids already pushed
const SEEN_LIMIT = 600;
const MAX_SUBSCRIBERS = 20000;
const MAX_SINGLE = 3; // more new stories than this become one summary alert
export const CATEGORIES = ['Announcements', 'Industry', 'Manga', 'Reviews', 'Events', 'News'];

// ---- storage: Upstash Redis over its REST API, or memory for local dev ----------------

const REDIS_URL = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const memory = new Map(); // used only when no Redis is configured (npm run dev)

export const storageMode = () => (REDIS_URL() && REDIS_TOKEN() ? 'redis' : 'memory');

async function redis(...command) {
  if (storageMode() === 'memory') return memoryCommand(command);
  const res = await fetch(REDIS_URL(), {
    method: 'POST',
    headers: { Authorization: `Bearer ${REDIS_TOKEN()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) throw new Error(`Redis: ${json.error || res.status}`);
  return json.result;
}

function memoryCommand([cmd, key, ...args]) {
  const hash = () => memory.get(key) || memory.set(key, new Map()).get(key);
  switch (cmd) {
    case 'GET': return memory.get(key) ?? null;
    case 'SET': memory.set(key, args[0]); return 'OK';
    case 'HSET': hash().set(args[0], args[1]); return 1;
    case 'HDEL': return hash().delete(args[0]) ? 1 : 0;
    case 'HLEN': return hash().size;
    case 'HGETALL': return [...hash()].flat();
    default: throw new Error(`memory store: ${cmd} not supported`);
  }
}

// ---- configuration ------------------------------------------------------------------

export function pushConfigured() {
  return Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
}

export const publicKey = () => process.env.VAPID_PUBLIC_KEY;

let vapidSet = false;
function useVapid() {
  if (vapidSet) return;
  webpush.setVapidDetails(SITE, process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
  vapidSet = true;
}

// ---- subscribers ---------------------------------------------------------------------

const idFor = (endpoint) => createHash('sha256').update(endpoint).digest('hex').slice(0, 32);

/** Checks the shape of a browser's PushSubscription, so junk can't be stored. */
export function validSubscription(sub) {
  try {
    const url = new URL(sub?.endpoint);
    return (
      url.protocol === 'https:' &&
      sub.endpoint.length < 1000 &&
      typeof sub.keys?.p256dh === 'string' && sub.keys.p256dh.length < 200 &&
      typeof sub.keys?.auth === 'string' && sub.keys.auth.length < 100
    );
  } catch {
    return false;
  }
}

export const cleanCategories = (list) => (Array.isArray(list) ? list.filter((c) => CATEGORIES.includes(c)) : []);

export async function saveSubscriber(subscription, categories) {
  const id = idFor(subscription.endpoint);
  if ((await redis('HLEN', SUBS_KEY)) >= MAX_SUBSCRIBERS) {
    const existing = await redis('HGETALL', SUBS_KEY);
    if (!existing.includes(id)) throw new Error('Subscriber limit reached');
  }
  const record = {
    subscription: { endpoint: subscription.endpoint, keys: { p256dh: subscription.keys.p256dh, auth: subscription.keys.auth } },
    categories: cleanCategories(categories),
    since: new Date().toISOString(),
  };
  await redis('HSET', SUBS_KEY, id, JSON.stringify(record));
}

export async function removeSubscriber(endpoint) {
  await redis('HDEL', SUBS_KEY, idFor(endpoint));
}

async function allSubscribers() {
  const flat = (await redis('HGETALL', SUBS_KEY)) || [];
  const out = [];
  for (let i = 0; i < flat.length; i += 2) {
    try {
      out.push({ id: flat[i], ...JSON.parse(flat[i + 1]) });
    } catch {
      /* skip a damaged record */
    }
  }
  return out;
}

// ---- finding new stories and sending them -----------------------------------------------

/** New stories since the last check. The first check only records what's there. */
export async function takeNewStories(items) {
  const raw = await redis('GET', SEEN_KEY);
  const ids = items.map((s) => s.id);
  if (!raw) {
    await redis('SET', SEEN_KEY, JSON.stringify(ids.slice(0, SEEN_LIMIT)));
    return { baseline: true, fresh: [] };
  }
  const seen = new Set(JSON.parse(raw));
  const dayAgo = Date.now() - 86400000;
  const fresh = items.filter((s) => !seen.has(s.id) && (!s.date || new Date(s.date) > dayAgo));
  await redis('SET', SEEN_KEY, JSON.stringify([...new Set([...ids, ...seen])].slice(0, SEEN_LIMIT)));
  return { baseline: false, fresh };
}

function picture(story) {
  if (story.image) return story.image;
  if (story.source === 'ann' || story.source === 'mal') return `${SITE}/api/story-image?url=${encodeURIComponent(story.link)}`;
  return undefined;
}

/** The notifications one subscriber should get for these stories (what the service worker shows). */
export function messagesFor(stories) {
  if (stories.length > MAX_SINGLE) {
    return [{
      title: `${stories.length} new anime stories`,
      body: stories.slice(0, 3).map((s) => `• ${s.title}`).join('\n'),
      url: '/news',
      tag: `batch-${stories[0].id}`,
    }];
  }
  return stories.map((s) => ({
    title: s.title,
    body: `${s.category} · ${s.sourceName}${s.summary ? `\n${s.summary.slice(0, 120)}` : ''}`,
    url: `/news/${s.id}`,
    image: picture(s),
    tag: s.id,
  }));
}

export async function sendTo(subscription, messages) {
  useVapid();
  // One push carries all of this subscriber's alerts; the service worker shows each one.
  const payload = JSON.stringify({ messages });
  return webpush.sendNotification(subscription, payload, { TTL: 6 * 3600, urgency: 'normal' });
}

/** Sends new stories to every matching subscriber and removes subscriptions that have expired. */
export async function deliver(fresh, { ignoreCategories = false } = {}) {
  const subs = await allSubscribers();
  const result = { subscribers: subs.length, sent: 0, removed: 0, failed: 0, errors: [] };
  const queue = [...subs];
  const worker = async () => {
    for (let s = queue.shift(); s; s = queue.shift()) {
      const stories = !ignoreCategories && s.categories?.length ? fresh.filter((x) => s.categories.includes(x.category)) : fresh;
      if (!stories.length) continue;
      try {
        await sendTo(s.subscription, messagesFor(stories));
        result.sent++;
      } catch (err) {
        // Kept short and without the private endpoint, for diagnosing delivery problems.
        if (result.errors.length < 5) {
          let host = '';
          try { host = new URL(s.subscription.endpoint).host; } catch { /* ignore */ }
          result.errors.push({ status: err?.statusCode ?? null, host, detail: String(err?.body || err?.message || '').slice(0, 160) });
        }
        if (err?.statusCode === 404 || err?.statusCode === 410) {
          await redis('HDEL', SUBS_KEY, s.id); // the browser unsubscribed or the subscription expired
          result.removed++;
        } else {
          result.failed++;
        }
      }
    }
  };
  await Promise.all(Array.from({ length: 10 }, worker));
  return result;
}
