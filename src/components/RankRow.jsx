import { Link } from 'react-router-dom';
import { Star, Users } from 'lucide-react';
import ImageWithFallback from './ImageWithFallback.jsx';
import { StatusPill } from './Badges.jsx';
import { animeMeta, animePath, formatMembers } from '../services/format.js';

/** Wide ranking row for the Trending page: rank, poster, score, popularity and description. */
export default function RankRow({ anime, rank }) {
  const top3 = rank <= 3;
  return (
    <Link
      to={animePath(anime)}
      className="group flex animate-fade-up items-stretch gap-4 rounded-2xl border border-line/70 bg-panel/60 p-3 transition hover:-translate-y-0.5 hover:border-primary/50 hover:bg-panel hover:glow sm:gap-5"
    >
      <div className={`hidden w-14 shrink-0 items-center justify-center font-display text-3xl font-bold sm:flex ${top3 ? 'text-gradient' : 'text-faint'}`}>
        {rank}
      </div>
      <div className="relative w-20 shrink-0 overflow-hidden rounded-xl sm:w-24">
        <ImageWithFallback src={anime.image} alt={anime.title} className="aspect-[2/3] h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        <span className="absolute left-1.5 top-1.5 grid h-6 min-w-6 place-items-center rounded-md bg-primary px-1 font-display text-xs font-bold sm:hidden">{rank}</span>
      </div>
      <div className="min-w-0 flex-1 py-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="line-clamp-1 text-base font-semibold transition group-hover:text-accent-soft sm:text-lg">{anime.title}</h3>
          <StatusPill status={anime.status} className="hidden sm:inline-flex" />
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
          {anime.score != null && (
            <span className="inline-flex items-center gap-1 font-semibold text-white">
              <Star className="h-4 w-4 fill-amber-300 text-amber-300" aria-hidden /> {anime.score.toFixed(2)}
            </span>
          )}
          {anime.members != null && (
            <span className="inline-flex items-center gap-1">
              <Users className="h-4 w-4" aria-hidden /> {formatMembers(anime.members)} members
            </span>
          )}
          {anime.popularityRank && <span>Popularity #{anime.popularityRank}</span>}
          <span>{animeMeta(anime)}</span>
        </div>
        {anime.genres.length > 0 && (
          <div className="mt-2 hidden flex-wrap gap-1.5 sm:flex">
            {anime.genres.slice(0, 4).map((g) => (
              <span key={g} className="rounded-full bg-white/5 px-2 py-0.5 text-[11px] text-muted ring-1 ring-white/10">{g}</span>
            ))}
          </div>
        )}
        {anime.synopsis && <p className="mt-2 line-clamp-2 text-sm text-muted">{anime.synopsis}</p>}
      </div>
    </Link>
  );
}
