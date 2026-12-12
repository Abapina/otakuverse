import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowDownWideNarrow, CalendarDays, Compass, Film, Search, Tags, X } from 'lucide-react';
import Container from '../components/Container.jsx';
import PageHeader from '../components/PageHeader.jsx';
import AnimeGrid from '../components/AnimeGrid.jsx';
import FilterSelect from '../components/FilterSelect.jsx';
import { EmptyState, LoadMoreButton } from '../components/States.jsx';
import { usePagedList } from '../hooks/usePagedList.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { searchAnime } from '../services/animeService.js';
import { GENRES, TYPES, yearOptions } from '../data/filters.js';

export default function Discover() {
  useDocumentTitle('Discover Anime');
  const [params, setParams] = useSearchParams();
  const genre = params.get('genre') || '';
  const year = params.get('year') || '';
  const type = params.get('type') || '';
  const sort = params.get('sort') || 'popularity';
  const urlQ = params.get('q') || '';

  // The text box updates instantly; the URL (and the API call) follow after a short pause.
  const [text, setText] = useState(urlQ);
  const q = useDebounce(text.trim(), 500);
  useEffect(() => setText(urlQ), [urlQ]);

  const set = (key, value) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );
  };
  useEffect(() => {
    if (q !== urlQ) set('q', q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const list = usePagedList((page) => searchAnime({ q: urlQ, genre, year, type, orderBy: sort, page }), [urlQ, genre, year, type, sort]);
  const hasFilters = !!(urlQ || genre || year || type);
  const clearAll = () => {
    setText('');
    setParams({}, { replace: true });
  };

  return (
    <>
      <PageHeader eyebrow="Discover" icon={Compass} title="Find your next favourite" description="Search thousands of titles, then narrow them down by genre, year and format.">
        <div className="space-y-3">
          <label className="relative block">
            <span className="sr-only">Search anime by title</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary-bright" aria-hidden />
            <input
              type="search"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Search by title, e.g. Frieren, Haikyu, Mob Psycho…"
              className="h-14 w-full rounded-2xl border border-line bg-panel pl-12 pr-4 text-base placeholder:text-faint transition focus:border-primary focus:outline-none"
            />
          </label>
          <div className="flex flex-wrap gap-3">
            <FilterSelect label="Genre" icon={Tags} value={genre} onChange={(v) => set('genre', v)} options={GENRES.map((g) => ({ value: String(g.malId), label: g.name }))} />
            <FilterSelect label="Year" icon={CalendarDays} value={year} onChange={(v) => set('year', v)} options={yearOptions().map((y) => ({ value: String(y), label: String(y) }))} />
            <FilterSelect label="Type" icon={Film} value={type} onChange={(v) => set('type', v)} options={TYPES.map((t) => ({ value: t.label, label: t.label }))} />
            {!urlQ && (
              <FilterSelect
                label="Sort"
                icon={ArrowDownWideNarrow}
                allLabel="Popularity"
                value={sort === 'popularity' ? '' : sort}
                onChange={(v) => set('sort', v)}
                options={[{ value: 'score', label: 'Sort: Score' }]}
              />
            )}
            {hasFilters && (
              <button onClick={clearAll} className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-sm text-muted transition hover:bg-white/5 hover:text-white">
                <X className="h-4 w-4" aria-hidden /> Clear all
              </button>
            )}
          </div>
        </div>
      </PageHeader>

      <Container className="mt-10">
        {!list.loading && list.items.length > 0 && (
          <p className="mb-6 text-sm text-faint">{urlQ ? `Results for “${urlQ}”` : hasFilters ? 'Filtered results' : 'Most popular anime of all time'}</p>
        )}
        <AnimeGrid
          items={list.items}
          loading={list.loading}
          error={list.error}
          onRetry={list.retry}
          skeletonCount={18}
          empty={
            <EmptyState
              title="No anime found"
              message={urlQ ? `Nothing matches “${urlQ}” with these filters.` : 'No titles match these filters.'}
              action={
                <button onClick={clearAll} className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium hover:bg-white/15">
                  Clear search and filters
                </button>
              }
            />
          }
        />
        {!list.loading && list.hasNextPage && list.items.length > 0 && <LoadMoreButton onClick={list.loadMore} loading={list.loadingMore} />}
      </Container>
    </>
  );
}
