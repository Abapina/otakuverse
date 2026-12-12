import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, Clapperboard } from 'lucide-react';
import Container from '../components/Container.jsx';
import PageHeader from '../components/PageHeader.jsx';
import ImageWithFallback from '../components/ImageWithFallback.jsx';
import { EmptyState, ErrorState, LoadMoreButton } from '../components/States.jsx';
import { usePagedList } from '../hooks/usePagedList.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { getUpcoming } from '../services/animeService.js';
import { animePath, expectedRelease } from '../services/format.js';

function UpcomingCard({ anime }) {
  return (
    <Link
      to={animePath(anime)}
      className="group flex animate-fade-up gap-4 rounded-2xl border border-line/70 bg-panel/60 p-3 transition hover:-translate-y-0.5 hover:border-primary/50 hover:bg-panel hover:glow sm:gap-5 sm:p-4"
    >
      <div className="w-24 shrink-0 overflow-hidden rounded-xl sm:w-32">
        <ImageWithFallback src={anime.image} alt={anime.title} label={anime.title} className="aspect-[2/3] h-full w-full object-cover transition duration-500 group-hover:scale-105" />
      </div>
      <div className="min-w-0 flex-1 py-1">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-2.5 py-1 text-xs font-semibold text-accent-soft ring-1 ring-primary/30">
          <CalendarClock className="h-3.5 w-3.5" aria-hidden /> {expectedRelease(anime)}
        </span>
        <h3 className="mt-2 line-clamp-2 text-base font-semibold leading-snug transition group-hover:text-accent-soft sm:text-lg">{anime.title}</h3>
        <p className="mt-1 text-xs text-faint">{[anime.type, anime.studios[0], anime.episodes ? `${anime.episodes} eps` : null].filter(Boolean).join(' · ')}</p>
        {anime.genres.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {anime.genres.slice(0, 3).map((g) => (
              <span key={g} className="rounded-full bg-white/5 px-2 py-0.5 text-[11px] text-muted ring-1 ring-white/10">{g}</span>
            ))}
          </div>
        )}
        <p className="mt-2 line-clamp-2 text-sm text-muted sm:line-clamp-3">{anime.synopsis || 'Synopsis not announced yet.'}</p>
      </div>
    </Link>
  );
}

function CardSkeleton() {
  return (
    <div className="flex gap-4 rounded-2xl border border-line/70 bg-panel/60 p-4" aria-hidden>
      <div className="skeleton aspect-[2/3] w-24 shrink-0 rounded-xl sm:w-32" />
      <div className="flex-1 space-y-2 py-1">
        <div className="skeleton h-5 w-28 rounded-full" />
        <div className="skeleton h-5 w-3/4 rounded" />
        <div className="skeleton h-3 w-1/3 rounded" />
        <div className="skeleton h-3 w-full rounded" />
        <div className="skeleton h-3 w-5/6 rounded" />
      </div>
    </div>
  );
}

export default function Upcoming() {
  useDocumentTitle('Upcoming Anime');
  const list = usePagedList((page) => getUpcoming({ page }), []);
  const [genre, setGenre] = useState('');

  // Genre chips come from what's loaded, so every chip has results.
  const genres = useMemo(() => {
    const count = new Map();
    list.items.forEach((a) => a.genres.forEach((g) => count.set(g, (count.get(g) || 0) + 1)));
    return [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([g]) => g);
  }, [list.items]);
  const items = genre ? list.items.filter((a) => a.genres.includes(genre)) : list.items;

  return (
    <>
      <PageHeader
        eyebrow="Coming soon"
        icon={Clapperboard}
        title="Upcoming Anime"
        description="Announced series and films that haven't premiered yet, most anticipated first. Dates appear as soon as they're confirmed."
      >
        {genres.length > 0 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by genre">
            {['', ...genres].map((g) => (
              <button
                key={g || 'all'}
                onClick={() => setGenre(g)}
                aria-pressed={genre === g}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  genre === g ? 'bg-primary text-white' : 'border border-line bg-panel/60 text-muted hover:border-primary/40 hover:text-white'
                }`}
              >
                {g || 'All genres'}
              </button>
            ))}
          </div>
        )}
      </PageHeader>

      <Container className="mt-10">
        {list.loading ? (
          <div className="grid gap-4 lg:grid-cols-2">{Array.from({ length: 6 }, (_, i) => <CardSkeleton key={i} />)}</div>
        ) : list.error && !list.items.length ? (
          <ErrorState onRetry={list.retry} />
        ) : items.length === 0 ? (
          <EmptyState title="No upcoming titles here" message="Try another genre, or load more titles." />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {items.map((a) => (
              <UpcomingCard key={a.id} anime={a} />
            ))}
          </div>
        )}
        {!list.loading && list.hasNextPage && <LoadMoreButton onClick={list.loadMore} loading={list.loadingMore} />}
      </Container>
    </>
  );
}
