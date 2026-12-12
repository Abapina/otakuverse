import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, ExternalLink, Info, Rss } from 'lucide-react';
import Container from '../components/Container.jsx';
import StoryImage from '../components/StoryImage.jsx';
import NewsCard, { FreshDot } from '../components/NewsCard.jsx';
import { CategoryPill } from '../components/Badges.jsx';
import { EmptyState, ErrorState } from '../components/States.jsx';
import { useNews } from '../hooks/useNews.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { relatedStories, timeAgo } from '../services/newsService.js';

function ArticleSkeleton() {
  return (
    <Container className="max-w-4xl pt-10" aria-label="Loading">
      <div className="skeleton h-4 w-24 rounded" />
      <div className="skeleton mt-8 h-10 w-full rounded" />
      <div className="skeleton mt-3 h-10 w-2/3 rounded" />
      <div className="skeleton mt-8 aspect-[21/9] w-full rounded-3xl" />
    </Container>
  );
}

export default function Article() {
  const { id } = useParams();
  const { items, loading, error, retry, data } = useNews();
  const story = items.find((s) => s.id === id);
  useDocumentTitle(story?.title || (loading ? 'Loading…' : 'Story not found'));

  if (loading && !data) return <ArticleSkeleton />;
  if (error && !data) {
    return (
      <Container className="py-24">
        <ErrorState title="Couldn’t load this story" onRetry={retry} />
      </Container>
    );
  }
  if (!story) {
    return (
      <Container className="py-24">
        <EmptyState
          title="This story has left the feed"
          message="News feeds keep about a week of stories, so older links stop working here. Browse today’s news instead."
          action={<Link to="/news" className="rounded-full bg-primary px-5 py-2 text-sm font-semibold">Today’s news</Link>}
        />
      </Container>
    );
  }

  const related = relatedStories(items, story);
  const published = story.date ? new Date(story.date).toLocaleString(undefined, { dateStyle: 'long', timeStyle: 'short' }) : null;

  return (
    <article>
      <Container className="max-w-4xl pt-10">
        <Link to="/news" className="inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-white">
          <ArrowLeft className="h-4 w-4" aria-hidden /> All news
        </Link>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link to={`/news?category=${encodeURIComponent(story.category)}`}>
            <CategoryPill>{story.category}</CategoryPill>
          </Link>
          <FreshDot story={story} />
        </div>
        <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-5xl">{story.title}</h1>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-line/70 pb-6 text-sm text-faint">
          <span className="inline-flex items-center gap-1.5"><Rss className="h-4 w-4" aria-hidden />{story.sourceName}</span>
          {published && <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4" aria-hidden />{published}</span>}
          <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" aria-hidden />{timeAgo(story.date)}</span>
        </div>
      </Container>

      <Container className="mt-8 max-w-5xl">
        <StoryImage story={story} size="lg" className="aspect-[21/9] rounded-3xl border border-line/70" />
      </Container>

      <Container className="mt-10 max-w-3xl">
        {story.summary ? (
          <p className="text-lg leading-8 text-zinc-300 first-letter:float-left first-letter:mr-2 first-letter:font-display first-letter:text-5xl first-letter:font-bold first-letter:leading-none first-letter:text-accent-soft">
            {story.summary}
          </p>
        ) : (
          <p className="text-lg text-muted">This story has no summary in its feed. Read it on {story.sourceName}.</p>
        )}

        <a
          href={story.link}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-10 flex items-center justify-between gap-4 rounded-2xl border border-primary/40 bg-gradient-to-r from-primary/20 to-accent/10 p-5 transition hover:border-primary hover:glow sm:p-6"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-soft">Full story</p>
            <p className="mt-1 text-lg font-semibold">Read the full article on {story.sourceName}</p>
          </div>
          <ExternalLink className="h-6 w-6 shrink-0 text-primary-bright" aria-hidden />
        </a>

        <p className="mt-6 flex items-start gap-2 text-sm text-faint">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          OTAKUVERSE shows the headline and summary from {story.sourceName}’s public news feed. The full article, and all rights to it, belong to the publisher.
        </p>
      </Container>

      {related.length > 0 && (
        <Container className="mt-20">
          <h2 className="mb-6 text-2xl font-bold">Related news</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((s) => (
              <NewsCard key={s.id} story={s} />
            ))}
          </div>
        </Container>
      )}
    </article>
  );
}
