import { Link } from 'react-router-dom';
import { ArrowRight, CalendarClock, Compass, Flame, Newspaper, Radio, Sparkles } from 'lucide-react';
import Container from '../components/Container.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import AnimeGrid from '../components/AnimeGrid.jsx';
import NewsCard, { FreshDot, NewsCardSkeleton } from '../components/NewsCard.jsx';
import StoryImage from '../components/StoryImage.jsx';
import ImageWithFallback from '../components/ImageWithFallback.jsx';
import { CategoryPill, StatusPill } from '../components/Badges.jsx';
import { ErrorState } from '../components/States.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useNews } from '../hooks/useNews.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { getAiringNow, getTopAnime, getUpcoming } from '../services/animeService.js';
import { pickFeatured, timeAgo } from '../services/newsService.js';
import { animePath, expectedRelease } from '../services/format.js';
import heroFallback from '../assets/hero-fallback.svg';

function Hero({ trending, featured }) {
  const posters = trending?.slice(0, 3) ?? [];
  const backdrop = posters[0]?.banner || posters[0]?.image;

  return (
    <section className="relative isolate -mt-16 overflow-hidden pt-16">
      {/* Cinematic backdrop: blurred artwork from the top trending show, or original art while loading */}
      <div className="absolute inset-0 -z-10">
        <img src={heroFallback} alt="" className="absolute inset-0 h-full w-full object-cover" />
        {backdrop && <img src={backdrop} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-2xl" />}
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/60" />
        <div className="absolute -right-24 top-10 h-[28rem] w-[28rem] rounded-full bg-primary/30 blur-[120px]" />
      </div>

      <Container className="grid items-center gap-12 pb-16 pt-14 lg:grid-cols-[1.1fr_1fr] lg:pb-24 lg:pt-20">
        <div>
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-accent-soft">
            <Sparkles className="h-3.5 w-3.5" aria-hidden /> Your anime universe
          </p>
          <h1 className="text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl">
            Every story in anime, <span className="text-gradient">beautifully in one place.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Today&rsquo;s anime news, live rankings, what&rsquo;s airing this season and what&rsquo;s coming next. Built for fans who want more than a feed.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/news" className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold shadow-[0_12px_40px_-12px_rgb(147_51_234)] transition hover:bg-primary-bright hover:glow">
              <Newspaper className="h-4 w-4" aria-hidden /> Read Anime News
            </Link>
            <Link to="/discover" className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold backdrop-blur transition hover:border-primary/50 hover:bg-white/10">
              <Compass className="h-4 w-4" aria-hidden /> Discover Anime
            </Link>
          </div>

          {featured && (
            <Link to={`/news/${featured.id}`} className="group mt-10 flex max-w-xl items-center gap-4 rounded-2xl border border-white/10 bg-ink/50 p-3 backdrop-blur-md transition hover:border-primary/50 hover:glow">
              <StoryImage story={featured} size="sm" className="h-20 w-28 shrink-0 rounded-xl" />
              <div className="min-w-0">
                <div className="mb-1 flex items-center gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary-bright">Top story</span>
                  <span className="text-[11px] text-faint">{timeAgo(featured.date)}</span>
                </div>
                <p className="line-clamp-2 text-sm font-semibold leading-snug transition group-hover:text-accent-soft">{featured.title}</p>
              </div>
              <ArrowRight className="ml-auto hidden h-5 w-5 shrink-0 text-muted transition group-hover:translate-x-1 group-hover:text-white sm:block" aria-hidden />
            </Link>
          )}
        </div>

        {/* Poster fan */}
        <div className="relative mx-auto hidden h-[30rem] w-full max-w-md lg:block" aria-label="Top trending anime">
          {posters.length === 0
            ? [0, 1, 2].map((i) => (
                <div key={i} className="skeleton absolute top-1/2 aspect-[2/3] w-56 -translate-y-1/2 rounded-3xl" style={{ left: `${i * 22}%`, transform: `translateY(-50%) rotate(${(i - 1) * 6}deg)` }} />
              ))
            : posters.map((a, i) => {
                // #1 sits in the centre, #2 on the left, #3 on the right
                const pos = [
                  { left: '23%', rotate: 0, z: 30, scale: 1 },
                  { left: '0%', rotate: -7, z: 10, scale: 0.9 },
                  { left: '46%', rotate: 7, z: 20, scale: 0.9 },
                ][i];
                return (
                  <Link
                    key={a.id}
                    to={animePath(a)}
                    className="group absolute top-1/2 w-56 transition duration-500 hover:z-40"
                    style={{ left: pos.left, zIndex: pos.z, transform: `translateY(-50%) rotate(${pos.rotate}deg) scale(${pos.scale})` }}
                  >
                    <div className="overflow-hidden rounded-3xl border border-white/15 shadow-2xl shadow-black/60 transition duration-500 group-hover:-translate-y-3 group-hover:glow">
                      <ImageWithFallback src={a.image} alt={a.title} label={a.title} className="aspect-[2/3] w-full object-cover" />
                    </div>
                    {i === 0 && (
                      <div className="absolute -bottom-6 left-1/2 w-[115%] -translate-x-1/2 rounded-2xl border border-white/10 bg-ink/80 px-4 py-3 text-center backdrop-blur-md">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary-bright">#1 Top airing</p>
                        <p className="truncate text-sm font-semibold">{a.title}</p>
                      </div>
                    )}
                  </Link>
                );
              })}
        </div>
      </Container>
    </section>
  );
}

export default function Home() {
  useDocumentTitle('');
  const trending = useAsync(() => getTopAnime({ mode: 'airing', limit: 12 }), []);
  const airing = useAsync(() => getAiringNow({ limit: 12 }), []);
  const upcoming = useAsync(() => getUpcoming({ limit: 6 }), []);
  const news = useNews();
  const lead = pickFeatured(news.items);
  const rest = news.items.filter((s) => s.id !== lead?.id).slice(0, 4);

  return (
    <>
      <Hero trending={trending.data?.items} featured={lead} />

      {/* Today's news */}
      <Container className="mt-16">
        <SectionHeader eyebrow="Live · updated every 10 minutes" icon={Radio} title="Today’s Anime News" to="/news" linkLabel="All news" />
        {news.loading && !news.data ? (
          <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
            <div className="skeleton min-h-[22rem] rounded-3xl" aria-hidden />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1"><NewsCardSkeleton /></div>
          </div>
        ) : news.error && !news.data ? (
          <ErrorState title="Couldn’t load today’s news" onRetry={news.retry} />
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
            {lead && (
              <Link to={`/news/${lead.id}`} className="group relative block min-h-[22rem] overflow-hidden rounded-3xl border border-line/70 transition hover:border-primary/50 hover:glow">
                <StoryImage story={lead} size="lg" className="absolute inset-0" imgClassName="transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-transparent" />
                <div className="absolute bottom-0 p-6 sm:p-8">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <CategoryPill>{lead.category}</CategoryPill>
                    <FreshDot story={lead} />
                    <span className="text-xs text-muted">{lead.sourceName} · {timeAgo(lead.date)}</span>
                  </div>
                  <h3 className="text-2xl font-bold leading-tight sm:text-3xl">{lead.title}</h3>
                  {lead.summary && <p className="mt-2 line-clamp-2 max-w-xl text-sm text-zinc-300">{lead.summary}</p>}
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-bright">
                    Read more <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden />
                  </span>
                </div>
              </Link>
            )}
            <div className="flex flex-col gap-2 rounded-3xl border border-line/70 bg-panel/40 p-3">
              {rest.map((s) => (
                <NewsCard key={s.id} story={s} variant="compact" />
              ))}
              <Link to="/news" className="mt-auto rounded-2xl px-3 py-3 text-center text-sm font-medium text-muted transition hover:bg-panel hover:text-white">
                See all of today’s news
              </Link>
            </div>
          </div>
        )}
      </Container>

      {/* Trending */}
      <section className="relative mt-24">
        <div className="pointer-events-none absolute inset-x-0 -top-20 h-64 bg-gradient-to-b from-primary/10 to-transparent blur-2xl" aria-hidden />
        <Container className="relative">
          <SectionHeader eyebrow="Top airing right now" icon={Flame} title="Trending Anime" to="/trending" linkLabel="Full rankings" />
          <AnimeGrid
            items={trending.data?.items}
            loading={trending.loading}
            error={trending.error}
            onRetry={trending.retry}
            cardProps={(a, i) => ({ rank: i + 1, meta: [a.type, a.members ? `${Intl.NumberFormat(undefined, { notation: 'compact' }).format(a.members)} fans` : null].filter(Boolean).join(' · ') })}
          />
        </Container>
      </section>

      {/* Currently airing */}
      <Container className="mt-24">
        <SectionHeader eyebrow="This season" icon={Radio} title="Currently Airing" to="/discover" linkLabel="Discover more" />
        <AnimeGrid
          items={airing.data?.items}
          loading={airing.loading}
          error={airing.error}
          onRetry={airing.retry}
          cardProps={(a) => ({ badge: <StatusPill status={a.status} className="bg-ink/80 backdrop-blur" /> })}
        />
      </Container>

      {/* Upcoming */}
      <Container className="mt-24">
        <SectionHeader eyebrow="Coming soon" icon={CalendarClock} title="Upcoming Anime" to="/upcoming" linkLabel="All upcoming" />
        <AnimeGrid
          items={upcoming.data?.items}
          loading={upcoming.loading}
          error={upcoming.error}
          onRetry={upcoming.retry}
          skeletonCount={6}
          cardProps={(a) => ({
            meta: [a.type, a.genres[0]].filter(Boolean).join(' · '),
            badge: (
              <span className="inline-flex items-center gap-1 rounded-full bg-ink/85 px-2.5 py-1 text-[11px] font-semibold text-accent-soft ring-1 ring-primary/40 backdrop-blur">
                <CalendarClock className="h-3 w-3" aria-hidden /> {expectedRelease(a)}
              </span>
            ),
          })}
        />
      </Container>
    </>
  );
}
