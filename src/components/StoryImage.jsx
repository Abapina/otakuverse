import { useState } from 'react';
import ArticleCover from './ArticleCover.jsx';

// Sources whose feeds often have no pictures: the server looks up the article's share picture.
const LOOKUP_SOURCES = new Set(['ann', 'mal']);

/** Picture addresses to try in order: the story's own picture, then a lookup, then the lookup once more. */
function candidates(story) {
  const list = [];
  if (story.image) list.push(story.image);
  if (LOOKUP_SOURCES.has(story.source) && story.link) {
    const lookup = `/api/story-image?url=${encodeURIComponent(story.link)}`;
    list.push(lookup, `${lookup}&retry=1`);
  }
  return list;
}

/**
 * A story's picture. Generated category artwork shows underneath while it loads,
 * and stays only if every attempt fails or the story has no picture at all.
 */
export default function StoryImage({ story, className = '', size = 'md', imgClassName = '' }) {
  const sources = candidates(story);
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const src = sources[attempt];

  if (!src) {
    return <ArticleCover category={story.category} label={story.sourceName} size={size} className={className} />;
  }
  return (
    <div className={`relative overflow-hidden bg-panel ${className}`}>
      {!loaded && (
        <div className="absolute inset-0">
          <ArticleCover category={story.category} label={story.sourceName} size={size} className="h-full w-full" />
        </div>
      )}
      <img
        key={src}
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setTimeout(() => setAttempt((a) => a + 1), src.includes('retry=1') ? 0 : 1500)}
        className={`relative h-full w-full object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
      />
    </div>
  );
}
