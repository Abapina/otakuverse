// Browser notifications for new news. Settings live in localStorage, and a tiny store
// lets the bell button and the background watcher share them.
import { useSyncExternalStore } from 'react';

const SETTINGS_KEY = 'otakuverse.newsAlerts';
const SEEN_KEY = 'otakuverse.seenNews';
const SEEN_LIMIT = 600;

export const ALERT_CATEGORIES = ['Announcements', 'Industry', 'Manga', 'Reviews', 'Events', 'News']; // as in lib/news.js

export const notificationsSupported = () => typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator;

// ---- settings store ------------------------------------------------------------

// categories: [] means every category. mode: 'push' (works with the site closed) or 'tab' (while open).
const DEFAULTS = { enabled: false, categories: [], mode: 'tab' };
const listeners = new Set();

function readSettings() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY)) };
  } catch {
    return DEFAULTS;
  }
}

let settings = readSettings();
let permission = notificationsSupported() ? Notification.permission : 'unsupported';
let snapshot = { ...settings, permission };

function emit() {
  snapshot = { ...settings, permission };
  listeners.forEach((l) => l());
}

export function updateAlerts(patch) {
  settings = { ...settings, ...patch };
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  emit();
}

// Other tabs changing the settings.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === SETTINGS_KEY) {
      settings = readSettings();
      emit();
    }
  });
}

/** { enabled, categories, permission } — permission is granted | denied | default | unsupported. */
export function useAlertSettings() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => snapshot,
  );
}

// ---- permission and showing --------------------------------------------------------

// The service worker, or null if this browser won't run one (then desktop-style
// `new Notification()` is used instead; Android Chrome needs the service worker).
let registration = null;
function getRegistration() {
  registration ??= Promise.race([
    navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready),
    new Promise((resolve) => setTimeout(() => resolve(null), 5000)),
  ]).catch(() => null);
  return registration;
}

/** Asks the browser for permission (must run from a click). Returns the new permission. */
export async function requestPermission() {
  if (!notificationsSupported()) return 'unsupported';
  permission = await Notification.requestPermission();
  emit();
  if (permission === 'granted') getRegistration(); // get the service worker ready in the background
  return permission;
}

export async function showNotification(title, { body, url = '/news', image, tag } = {}) {
  if (!notificationsSupported() || Notification.permission !== 'granted') return;
  const options = {
    body,
    tag, // the same story never shows twice, even with several tabs open
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    image, // large picture where supported (Chrome on Android and Windows)
    data: { url },
  };
  const reg = await getRegistration();
  if (reg) {
    await reg.showNotification(title, options);
    return;
  }
  try {
    const n = new Notification(title, options);
    n.onclick = () => {
      window.focus();
      window.location.assign(url);
      n.close();
    };
  } catch {
    /* this browser only allows service-worker notifications */
  }
}

// Notification clicks when the browser can't navigate the tab itself.
if (notificationsSupported()) {
  navigator.serviceWorker.addEventListener('message', (e) => {
    if (e.data?.type === 'open' && e.data.url) window.location.assign(e.data.url);
  });
}

// ---- which stories are new -------------------------------------------------------------

function readSeen() {
  try {
    return JSON.parse(localStorage.getItem(SEEN_KEY)) || null;
  } catch {
    return null;
  }
}

/**
 * Returns the stories nobody has been alerted about yet, and marks every current story as seen.
 * The first run only records what's there, so turning alerts on doesn't flood you.
 */
export function takeNewStories(items) {
  const seen = readSeen();
  const ids = items.map((s) => s.id);
  if (!seen) {
    localStorage.setItem(SEEN_KEY, JSON.stringify(ids.slice(0, SEEN_LIMIT)));
    return [];
  }
  const seenSet = new Set(seen);
  const dayAgo = Date.now() - 86400000;
  const fresh = items.filter((s) => !seenSet.has(s.id) && (!s.date || new Date(s.date) > dayAgo));
  localStorage.setItem(SEEN_KEY, JSON.stringify([...new Set([...ids, ...seen])].slice(0, SEEN_LIMIT)));
  return fresh;
}

/** Forget what was seen, so the next check starts a fresh baseline (used when alerts are switched on). */
export function resetSeen() {
  localStorage.removeItem(SEEN_KEY);
}

// ---- Web Push: alerts that arrive while the site is closed ------------------------------

function keyBytes(base64url) {
  const padded = (base64url + '='.repeat((4 - (base64url.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
}

async function sendSubscription(subscription, categories) {
  const res = await fetch('/api/push-subscribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ subscription: subscription.toJSON(), categories }),
  });
  if (!res.ok) throw new Error('server');
}

/**
 * Subscribes this browser to push alerts. Throws 'no-push' when the browser can't do push
 * and 'server' when the site isn't set up for it; the caller then falls back to in-tab alerts.
 */
export async function subscribePush(categories) {
  const reg = await getRegistration();
  if (!reg?.pushManager) throw new Error('no-push');
  const keyRes = await fetch('/api/push-key');
  if (!keyRes.ok) throw new Error('server');
  const { publicKey } = await keyRes.json();
  let sub = await reg.pushManager.getSubscription();
  if (sub && sub.options?.applicationServerKey) {
    const current = new Uint8Array(sub.options.applicationServerKey);
    const wanted = keyBytes(publicKey);
    if (current.length !== wanted.length || current.some((b, i) => b !== wanted[i])) {
      await sub.unsubscribe(); // made with an older key
      sub = null;
    }
  }
  sub ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(publicKey) });
  await sendSubscription(sub, categories);
}

/** Saves new category choices for this browser's push subscription. */
export async function updatePushCategories(categories) {
  const reg = await getRegistration();
  const sub = await reg?.pushManager?.getSubscription();
  if (sub) await sendSubscription(sub, categories);
}

/**
 * On each visit, re-saves this browser's push subscription if alerts are on, so a subscription
 * the server lost (or one the browser renewed) is repaired without the visitor doing anything.
 */
export async function resyncPush() {
  if (!settings.enabled || settings.mode !== 'push' || permission !== 'granted') return;
  try {
    await subscribePush(settings.categories);
  } catch {
    /* offline or not set up: try again next visit */
  }
}

export async function unsubscribePush() {
  const reg = await getRegistration();
  const sub = await reg?.pushManager?.getSubscription();
  if (!sub) return;
  await fetch('/api/push-subscribe', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ endpoint: sub.endpoint }),
  }).catch(() => {});
  await sub.unsubscribe().catch(() => {});
}
