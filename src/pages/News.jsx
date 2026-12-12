import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Clock, Newspaper, Radio, RefreshCw, Rss, Search } from 'lucide-react';
import Container from '../components/Container.jsx';
import PageHeader from '../components/PageHeader.jsx';
import NewsCard, { FreshDot, NewsCardSkeleton } from '../components/NewsCard.jsx';
import StoryImage from '../components/StoryImage.jsx';
import FilterSelect from '../components/FilterSelect.jsx';
import { CategoryPill } from '../components/Badges.jsx';
import { EmptyState, ErrorState, LoadMoreButton } from '../components/States.jsx';
import { useNews } from '../hooks/useNews.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { dayGroup, filterNews, pickFeatured, timeAgo } from '../services/newsService.js';

const PAGE_SIZE = 12;

function Featured({ story }) {
  return (
    <Link to={`/news/${story.id}`} className="group mb-12 grid overflow-hidden rounded-3xl border border-line/70 bg-panel/50 transition hover:border-primary/50 hover:glow md:grid-cols-[1.15fr_1fr]">
      <StoryImage story={story} size="lg" className="aspect-[16/9] md:aspect-auto md:min-h-72" imgClassName="transition duration-700 group-hover:scale-[1.03]" />
      <div className="flex flex-col justify-center p-6 sm:p-10">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-bright">Top story</span>
          <CategoryPill>{story.category}</CategoryPill>
          <FreshDot story={story} />
        </div>
        <h2 className="text-2xl font-bold leading-tight sm:text-3xl">{story.title}</h2>
        {story.summary && <p className="mt-3 line-clamp-4 text-muted">{story.summary}</p>}
        <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-faint">
          <span className="inline-flex items-center gap-1.5"><Rss className="h-4 w-4" aria-hidden />{story.sourceName}</span>
          <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" aria-hidden />{timeAgo(story.date)}</span>
        </div>
        <span className="mt-6 inline-flex items-center gap-1.5 font-semibold text-primary-bright">
          Read the story <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden />
        </span>
      </div>
    </Link>
  );
}

export default function News() {
  useDocumentTitle('Anime News');
  const { data, items, loading, error, retry } = useNews();
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  const source = params.get('source') || '';
  const [q, setQ] = useState('');
  const [shown, setShown] = useState(PAGE_SIZE);

  const set = (key, value) => {
    setShown(PAGE_SIZE);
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

  const filtering = !!(category || source || q.trim());
  const featured = filtering ? null : pickFeatured(items);
  const stories = useMemo(
    () => filterNews(items, { category, source, q }).filter((s) => s.id !== featured?.id),
    [items, category, source, q, featured?.id],
  );

  // Only offer categories that have stories right now, busiest first.
  const categories = useMemo(() => {
    const count = new Map();
    items.forEach((s) => count.set(s.category, (count.get(s.category) || 0) + 1));
    return (data?.categories || []).filter((c) => count.has(c)).map((c) => ({ name: c, count: count.get(c) }));
  }, [items, data?.categories]);

  // Group the visible stories by day: Today, Yesterday, weekday names, Earlier.
  const groups = useMemo(() => {
    const out = [];
    for (const s of stories.slice(0, shown)) {
      const label = dayGroup(s.date);
      if (out.at(-1)?.label !== label) out.push({ label, stories: [] });
      out.at(-1).stories.push(s);
    }
    return out;
  }, [stories, shown]);

  const offline = data?.sources?.filter((s) => !s.ok) ?? [];
  const last24h = items.filter((s) => s.date && Date.now() - new Date(s.date) < 86400000).length;

  return (
    <>
      <PageHeader eyebrow="Anime News" icon={Newspaper} title="Today in the animeverse" description="Fresh headlines from Anime News Network, Crunchyroll, MyAnimeList and Otaku USA, gathered in one feed that updates itself.">
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1.5 text-emerald-200">
            <Radio className="h-4 w-4" aria-hidden /> Live
            {data && <span className="text-emerald-100/70">· updated {timeAgo(data.fetchedAt)}</span>}
          </span>
          {data && <span>{last24h} {last24h === 1 ? 'story' : 'stories'} in the last 24 hours · {items.length} this week</span>}
          <button onClick={retry} disabled={loading} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 transition hover:bg-white/5 hover:text-white disabled:opacity-50">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden /> Refresh
          </button>
        </div>
      </PageHeader>

      <Container className="mt-10">
        {loading && !data ? (
          <>
            <div className="skeleton mb-12 h-80 rounded-3xl" aria-hidden />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <NewsCardSkeleton key={i} />)}</div>
          </>
        ) : error && !data ? (
          <ErrorState title="Couldn’t load today’s news" message="The news feeds didn’t answer. Check your connection and try again." onRetry={retry} />
        ) : (
          <>
            {featured && <Featured story={featured} />}

            <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
                {[{ name: '', count: items.length }, ...categories].map((c) => (
                  <button
                    key={c.name || 'all'}
                    onClick={() => set('category', c.name)}
                    aria-pressed={category === c.name}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                      category === c.name ? 'bg-primary text-white shadow-[0_8px_24px_-8px_rgb(147_51_234)]' : 'border border-line bg-panel/60 text-muted hover:border-primary/40 hover:text-white'
                    }`}
                  >
                    {c.name || 'All'} <span className="ml-1 text-xs opacity-60">{c.count}</span>
                  </button>
                ))}
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <FilterSelect label="Source" icon={Rss} value={source} onChange={(v) => set('source', v)} options={(data?.sources || []).map((s) => ({ value: s.id, label: s.name }))} />
                <label className="relative block sm:w-72">
                  <span className="sr-only">Search news</span>
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" aria-hidden />
                  <input
                    type="search"
                    value={q}
                    onChange={(e) => {
                      setQ(e.target.value);
                      setShown(PAGE_SIZE);
                    }}
                    placeholder="Search headlines…"
                    className="w-full rounded-xl border border-line bg-panel py-2.5 pl-10 pr-4 text-sm placeholder:text-faint focus:border-primary focus:outline-none"
                  />
                </label>
              </div>
            </div>

            {offline.length > 0 && <p className="mb-6 text-xs text-amber-300/80">Not reachable right now: {offline.map((s) => s.name).join(', ')}</p>}

            {stories.length === 0 ? (
              <EmptyState
                title="No stories match"
                message="Try another word, category or source."
                action={
                  <button onClick={() => { setQ(''); setParams({}, { replace: true }); }} className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium hover:bg-white/15">
                    Clear filters
                  </button>
                }
              />
            ) : (
              <>
                {groups.map((g) => (
                  <section key={g.label} className="mb-12">
                    <h2 className="mb-5 flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.2em] text-accent-soft">
                      {g.label}
                      <span className="h-px flex-1 bg-gradient-to-r from-line to-transparent" aria-hidden />
                    </h2>
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                      {g.stories.map((s) => (
                        <NewsCard key={s.id} story={s} />
                      ))}
                    </div>
                  </section>
                ))}
                {shown < stories.length && <LoadMoreButton onClick={() => setShown((n) => n + PAGE_SIZE)} />}
              </>
            )}

            <p className="mt-12 text-center text-xs text-faint">
              Headlines, summaries and images come from each publisher’s public RSS feed. Every story links to the original article.
            </p>
          </>
        )}
      </Container>
    </>
  );
}
