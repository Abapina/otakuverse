import { useSearchParams } from 'react-router-dom';
import { CalendarRange, Flame, Radio, Tags, TrendingUp, Trophy } from 'lucide-react';
import Container from '../components/Container.jsx';
import PageHeader from '../components/PageHeader.jsx';
import RankRow from '../components/RankRow.jsx';
import FilterSelect from '../components/FilterSelect.jsx';
import { RankRowSkeleton } from '../components/Skeletons.jsx';
import { EmptyState, ErrorState, LoadMoreButton } from '../components/States.jsx';
import { usePagedList } from '../hooks/usePagedList.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { getRankings } from '../services/animeService.js';
import { GENRES, recentSeasons } from '../data/filters.js';

const MODES = [
  { id: 'top', label: 'Top Rated', icon: Trophy },
  { id: 'popular', label: 'Most Popular', icon: TrendingUp },
  { id: 'airing', label: 'Top Airing', icon: Radio },
];

export default function Trending() {
  useDocumentTitle('Trending Anime');
  const [params, setParams] = useSearchParams();
  const mode = params.get('mode') || 'top';
  const genre = params.get('genre') || '';
  const season = params.get('season') || '';

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const list = usePagedList((page) => getRankings({ mode, genre, season, page }), [mode, genre, season]);
  const seasonOptions = recentSeasons().map((s) => ({ value: s.value, label: s.label }));

  return (
    <>
      <PageHeader eyebrow="Rankings" icon={Flame} title="Trending Anime" description="The highest rated, most popular and best airing anime right now, ranked by the community.">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="inline-flex w-full rounded-2xl border border-line bg-panel/70 p-1 sm:w-auto" role="tablist" aria-label="Ranking type">
            {MODES.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                role="tab"
                aria-selected={mode === id}
                onClick={() => set('mode', id === 'top' ? '' : id)}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition sm:flex-none sm:px-4 ${
                  mode === id ? 'bg-primary text-white shadow-[0_8px_24px_-8px_rgb(147_51_234)]' : 'text-muted hover:text-white'
                }`}
              >
                <Icon className="hidden h-4 w-4 sm:block" aria-hidden /> <span className="whitespace-nowrap">{label}</span>
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <FilterSelect label="Genre" icon={Tags} value={genre} onChange={(v) => set('genre', v)} options={GENRES.map((g) => ({ value: String(g.malId), label: g.name }))} />
            <FilterSelect label="Season" icon={CalendarRange} allLabel="All time" value={season} onChange={(v) => set('season', v)} options={seasonOptions} />
          </div>
        </div>
      </PageHeader>

      <Container className="mt-10">
        {season && (
          <p className="mb-4 text-sm text-faint">
            Showing {seasonOptions.find((s) => s.value === season)?.label} titles, ordered by {mode === 'popular' ? 'popularity' : 'score'}.
          </p>
        )}
        {list.loading ? (
          <div className="space-y-3">{Array.from({ length: 6 }, (_, i) => <RankRowSkeleton key={i} />)}</div>
        ) : list.error && !list.items.length ? (
          <ErrorState onRetry={list.retry} />
        ) : list.items.length === 0 ? (
          <EmptyState title="Nothing ranked here" message="No titles match this combination. Try another genre or season." />
        ) : (
          <>
            <ol className="space-y-3">
              {list.items.map((a, i) => (
                <li key={a.id}>
                  <RankRow anime={a} rank={i + 1} />
                </li>
              ))}
            </ol>
            {list.error && <p className="mt-6 text-center text-sm text-red-300">Couldn’t load more. Try again.</p>}
            {list.hasNextPage && <LoadMoreButton onClick={list.loadMore} loading={list.loadingMore} />}
          </>
        )}
      </Container>
    </>
  );
}
