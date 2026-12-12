import { useState } from 'react';
import ArticleCover from './ArticleCover.jsx';

// Sources whose feeds have no pictures: the server looks up the article's share picture.
const LOOKUP_SOURCES = new Set(['ann', 'mal']);

function imageUrl(story) {
  if (story.image) return story.image;
  if (LOOKUP_SOURCES.has(story.source) && story.link) return `/api/story-image?url=${encodeURIComponent(story.link)}`;
  return null;
}

/**
 * A story's picture. Generated category artwork shows underneath while it loads,
 * and stays if the story has no picture or it fails to load.
 */
export default function StoryImage({ story, className = '', size = 'md', imgClassName = '' }) {
  const src = imageUrl(story);
  const [state, setState] = useState('loading'); // loading | loaded | failed

  if (!src || state === 'failed') {
    return <ArticleCover category={story.category} label={story.sourceName} size={size} className={className} />;
  }
  return (
    <div className={`relative overflow-hidden bg-panel ${className}`}>
      {state !== 'loaded' && (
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
        onLoad={() => setState('loaded')}
        onError={() => setState('failed')}
        className={`relative h-full w-full object-cover transition-opacity duration-500 ${state === 'loaded' ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
      />
    </div>
  );
}
