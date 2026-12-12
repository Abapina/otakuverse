// Minimal service worker for news alerts. It shows push messages (alerts that arrive
// even when OTAKUVERSE is closed), shows in-tab alerts on Android, and opens the story
// when an alert is clicked. It does not cache anything or touch network requests.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

// A push from api/push-check.js: { messages: [{ title, body, url, image, tag }] }
self.addEventListener('push', (event) => {
  let messages = [];
  try {
    messages = event.data?.json()?.messages || [];
  } catch {
    /* unreadable payload: fall through to the generic alert */
  }
  if (!messages.length) messages = [{ title: 'New anime news', body: 'Open OTAKUVERSE to read it.', url: '/news', tag: 'news' }];
  event.waitUntil(
    Promise.all(
      messages.slice(0, 4).map((m) =>
        self.registration.showNotification(m.title, {
          body: m.body,
          tag: m.tag,
          icon: '/icon-192.png',
          badge: '/icon-192.png',
          image: m.image,
          data: { url: m.url || '/news' },
        }),
      ),
    ),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || '/news', self.location.origin).href;
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const tab = windows.find((c) => new URL(c.url).origin === self.location.origin);
      if (tab) {
        await tab.focus();
        return tab.navigate ? tab.navigate(url).catch(() => tab.postMessage({ type: 'open', url })) : tab.postMessage({ type: 'open', url });
      }
      return self.clients.openWindow(url);
    })(),
  );
});
