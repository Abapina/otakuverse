import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Calendar, Clock, Info, Newspaper, Search } from 'lucide-react';
import Container from '../components/Container.jsx';
import PageHeader from '../components/PageHeader.jsx';
import NewsCard from '../components/NewsCard.jsx';
import ArticleCover from '../components/ArticleCover.jsx';
import { CategoryPill, SampleTag } from '../components/Badges.jsx';
import { EmptyState, LoadMoreButton } from '../components/States.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { formatDate, getArticles, getFeaturedArticle, newsCategories } from '../services/newsService.js';

const PAGE_SIZE = 6;

export default function News() {
  useDocumentTitle('Anime News');
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  const [q, setQ] = useState('');
  const [shown, setShown] = useState(PAGE_SIZE);

  const featured = getFeaturedArticle();
  const filtering = !!(category || q.trim());
  // The featured story sits on top when not filtering, so leave it out of the grid then.
  const articles = useMemo(
    () => getArticles({ category, q, excludeSlug: filtering ? undefined : featured.slug }),
    [category, q, filtering, featured.slug],
  );

  const setCategory = (c) => {
    setShown(PAGE_SIZE);
    setParams(c ? { category: c } : {}, { replace: true });
  };

  return (
    <>
      <PageHeader eyebrow="Anime News" icon={Newspaper} title="Stories from across the animeverse" description="Features, explainers and guides on the industry, culture and craft of anime.">
        <p className="inline-flex items-start gap-2 rounded-xl border border-dashed border-white/15 bg-white/[0.03] px-4 py-3 text-sm text-muted">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent-soft" aria-hidden />
          These are sample articles for this first version of OTAKUVERSE. They are not live news, and the dates are placeholders.
        </p>
      </PageHeader>

      <Container className="mt-10">
        {!filtering && featured && (
          <Link to={`/news/${featured.slug}`} className="group mb-12 grid overflow-hidden rounded-3xl border border-line/70 bg-panel/50 transition hover:border-primary/50 hover:glow md:grid-cols-2">
            <ArticleCover article={featured} size="lg" className="min-h-64 transition duration-700 group-hover:scale-[1.03]" />
            <div className="flex flex-col justify-center p-6 sm:p-10">
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-bright">Featured</span>
                <CategoryPill>{featured.category}</CategoryPill>
                <SampleTag />
              </div>
              <h2 className="text-2xl font-bold leading-tight sm:text-3xl">{featured.title}</h2>
              <p className="mt-3 text-muted">{featured.excerpt}</p>
              <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-faint">
                <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4" aria-hidden />{formatDate(featured.date)}</span>
                <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" aria-hidden />{featured.readTime} min read</span>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 font-semibold text-primary-bright">
                Read the story <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden />
              </span>
            </div>
          </Link>
        )}

        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            {['', ...newsCategories()].map((c) => (
              <button
                key={c || 'all'}
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  category === c ? 'bg-primary text-white shadow-[0_8px_24px_-8px_rgb(147_51_234)]' : 'border border-line bg-panel/60 text-muted hover:border-primary/40 hover:text-white'
                }`}
              >
                {c || 'All'}
              </button>
            ))}
          </div>
          <label className="relative block lg:w-80">
            <span className="sr-only">Search articles</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" aria-hidden />
            <input
              type="search"
              value={q}
              onChange={(e) => { setQ(e.target.value); setShown(PAGE_SIZE); }}
              placeholder="Search articles…"
              className="w-full rounded-xl border border-line bg-panel py-2.5 pl-10 pr-4 text-sm placeholder:text-faint focus:border-primary focus:outline-none"
            />
          </label>
        </div>

        {articles.length === 0 ? (
          <EmptyState
            title="No articles match"
            message="Try another word or category."
            action={<button onClick={() => { setQ(''); setCategory(''); }} className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium hover:bg-white/15">Clear filters</button>}
          />
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {articles.slice(0, shown).map((a) => (
                <NewsCard key={a.slug} article={a} />
              ))}
            </div>
            {shown < articles.length && <LoadMoreButton onClick={() => setShown((n) => n + PAGE_SIZE)} />}
          </>
        )}
      </Container>
    </>
  );
}
