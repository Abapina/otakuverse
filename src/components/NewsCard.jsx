import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Clock } from 'lucide-react';
import ArticleCover from './ArticleCover.jsx';
import { CategoryPill } from './Badges.jsx';
import { formatDate } from '../services/newsService.js';

/** Article card. variant: 'default' (grid card) | 'compact' (horizontal list item). */
export default function NewsCard({ article, variant = 'default' }) {
  const to = `/news/${article.slug}`;

  if (variant === 'compact') {
    return (
      <Link to={to} className="group flex gap-4 rounded-2xl p-2 transition hover:bg-panel">
        <ArticleCover article={article} size="sm" className="h-20 w-28 shrink-0 rounded-xl" />
        <div className="min-w-0">
          <CategoryPill className="mb-1.5">{article.category}</CategoryPill>
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug transition group-hover:text-accent-soft">{article.title}</h3>
          <p className="mt-1 text-xs text-faint">{formatDate(article.date)}</p>
        </div>
      </Link>
    );
  }

  return (
    <article className="group flex animate-fade-up flex-col overflow-hidden rounded-2xl border border-line/70 bg-panel/60 transition duration-300 hover:-translate-y-1 hover:border-primary/50 hover:bg-panel hover:glow">
      <Link to={to} tabIndex={-1} className="block overflow-hidden">
        <ArticleCover article={article} className="aspect-[16/9] transition duration-500 group-hover:scale-[1.03]" />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <CategoryPill>{article.category}</CategoryPill>
          <span className="inline-flex items-center gap-1 text-xs text-faint">
            <Calendar className="h-3.5 w-3.5" aria-hidden /> {formatDate(article.date)}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-faint">
            <Clock className="h-3.5 w-3.5" aria-hidden /> {article.readTime} min
          </span>
        </div>
        <h3 className="text-lg font-semibold leading-snug">
          <Link to={to} className="transition hover:text-accent-soft">{article.title}</Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm text-muted">{article.excerpt}</p>
        <Link to={to} className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-primary-bright transition hover:text-accent-soft">
          Read more <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </div>
    </article>
  );
}
