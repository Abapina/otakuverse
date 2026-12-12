import { useEffect } from 'react';
import { useNews } from '../hooks/useNews.js';
import { resyncPush, showNotification, takeNewStories, useAlertSettings } from '../services/notifications.js';

const MAX_SINGLE = 3; // more new stories than this at once become one summary alert

function storyPicture(story) {
  if (story.image) return story.image;
  if ((story.source === 'ann' || story.source === 'mal') && story.link) {
    return `${location.origin}/api/story-image?url=${encodeURIComponent(story.link)}`;
  }
  return undefined;
}

/** Checks the news every 10 minutes (via useNews) and alerts about stories that weren't there before. */
function Watcher({ categories }) {
  const { data } = useNews();

  useEffect(() => {
    if (!data?.items?.length) return;
    const fresh = takeNewStories(data.items).filter((s) => !categories.length || categories.includes(s.category));
    if (!fresh.length) return;

    if (fresh.length > MAX_SINGLE) {
      showNotification(`${fresh.length} new anime stories`, {
        body: fresh.slice(0, 3).map((s) => `• ${s.title}`).join('\n'),
        url: '/news',
        tag: `batch-${fresh[0].id}`,
      });
      return;
    }
    for (const s of fresh) {
      showNotification(s.title, {
        body: `${s.category} · ${s.sourceName}${s.summary ? `\n${s.summary.slice(0, 120)}` : ''}`,
        url: `/news/${s.id}`,
        image: storyPicture(s),
        tag: s.id,
      });
    }
  }, [data, categories]);

  return null;
}

/** In-tab alerts, for browsers without push. Runs only when they're on, so nothing is fetched otherwise. */
export default function NewsAlerts() {
  const { enabled, permission, categories, mode } = useAlertSettings();
  useEffect(() => {
    resyncPush(); // once per visit: keep this browser's push subscription saved on the server
  }, []);
  if (!enabled || permission !== 'granted' || mode === 'push') return null;
  return <Watcher categories={categories} />;
}
