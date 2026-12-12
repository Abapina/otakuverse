import { useState } from 'react';
import ArticleCover from './ArticleCover.jsx';

/** A story's own picture, or generated category artwork if it has none (or it fails to load). */
export default function StoryImage({ story, className = '', size = 'md', imgClassName = '' }) {
  const [failed, setFailed] = useState(false);
  if (!story.image || failed) {
    return <ArticleCover category={story.category} label={story.sourceName} size={size} className={className} />;
  }
  return (
    <div className={`overflow-hidden bg-panel ${className}`}>
      <img
        src={story.image}
        alt=""
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover ${imgClassName}`}
      />
    </div>
  );
}
