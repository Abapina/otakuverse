import { Link } from 'react-router-dom';
import ImageWithFallback from './ImageWithFallback.jsx';
import { ScoreBadge } from './Badges.jsx';
import { animeMeta, animePath } from '../services/format.js';

/** Poster card. `rank` shows a big ranking number; `meta` replaces the default "TV · 2026" line. */
export default function AnimeCard({ anime, rank, meta, badge }) {
  return (
    <Link to={animePath(anime)} className="group block animate-fade-up focus-visible:outline-offset-4">
      <div className="relative aspect-[2/3] overflow-hidden rounded-2xl border border-line/70 bg-panel transition duration-300 group-hover:-translate-y-1 group-hover:border-primary/50 group-hover:glow">
        <ImageWithFallback src={anime.image} alt={anime.title} label={anime.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent opacity-80" />
        <div className="absolute left-2 right-2 top-2 flex items-start justify-between gap-2">
          {rank != null ? (
            <span className="grid h-8 min-w-8 place-items-center rounded-lg bg-primary px-1.5 font-display text-sm font-bold shadow-[0_6px_20px_-6px_rgb(147_51_234)]">
              {rank}
            </span>
          ) : (
            <span />
          )}
          <ScoreBadge score={anime.score} />
        </div>
        {badge && <div className="absolute bottom-2 left-2 right-2">{badge}</div>}
      </div>
      <h3 className="mt-3 line-clamp-2 text-sm font-semibold leading-snug text-white transition group-hover:text-accent-soft">{anime.title}</h3>
      <p className="mt-1 line-clamp-1 text-xs text-muted">{meta ?? animeMeta(anime)}</p>
    </Link>
  );
}
