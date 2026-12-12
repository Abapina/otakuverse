import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Clock } from 'lucide-react';
import StoryImage from './StoryImage.jsx';
import { CategoryPill } from './Badges.jsx';
import { isFresh, timeAgo } from '../services/newsService.js';

export function FreshDot({ story }) {
  if (!isFresh(story.date)) return null;
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> New
    </span>
  );
}

/** News story card. variant: 'default' (grid card) | 'compact' (horizontal list item). */
export default function NewsCard({ story, variant = 'default' }) {
  const to = `/news/${story.id}`;

  if (variant === 'compact') {
    return (
      <Link to={to} className="group flex gap-4 rounded-2xl p-2 transition hover:bg-panel">
        <StoryImage story={story} size="sm" className="h-20 w-28 shrink-0 rounded-xl" imgClassName="transition duration-500 group-hover:scale-105" />
        <div className="min-w-0">
          <div className="mb-1.5 flex items-center gap-2">
            <CategoryPill>{story.category}</CategoryPill>
            <FreshDot story={story} />
          </div>
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug transition group-hover:text-accent-soft">{story.title}</h3>
          <p className="mt-1 text-xs text-faint">
            {story.sourceName} · {timeAgo(story.date)}
          </p>
        </div>
      </Link>
    );
  }

  return (
    <article className="group flex animate-fade-up flex-col overflow-hidden rounded-2xl border border-line/70 bg-panel/60 transition duration-300 hover:-translate-y-1 hover:border-primary/50 hover:bg-panel hover:glow">
      <Link to={to} tabIndex={-1} className="block">
        <StoryImage story={story} className="aspect-[16/9]" imgClassName="transition duration-500 group-hover:scale-[1.04]" />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          <CategoryPill>{story.category}</CategoryPill>
          <FreshDot story={story} />
          <span className="inline-flex items-center gap-1 text-xs text-faint">
            <Clock className="h-3.5 w-3.5" aria-hidden /> {timeAgo(story.date)}
          </span>
        </div>
        <h3 className="text-lg font-semibold leading-snug">
          <Link to={to} className="transition hover:text-accent-soft">{story.title}</Link>
        </h3>
        {story.summary && <p className="mt-2 line-clamp-3 text-sm text-muted">{story.summary}</p>}
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="truncate text-xs font-medium text-faint">{story.sourceName}</span>
          <Link to={to} className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary-bright transition hover:text-accent-soft">
            {story.hasFullText && <BookOpen className="h-4 w-4" aria-hidden />}
            {story.hasFullText ? 'Read here' : 'Read more'} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function NewsCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-line/70 bg-panel/60" aria-hidden>
      <div className="skeleton aspect-[16/9]" />
      <div className="space-y-2.5 p-5">
        <div className="skeleton h-5 w-24 rounded-full" />
        <div className="skeleton h-5 w-11/12 rounded" />
        <div className="skeleton h-3 w-full rounded" />
        <div className="skeleton h-3 w-4/5 rounded" />
      </div>
    </div>
  );
}
