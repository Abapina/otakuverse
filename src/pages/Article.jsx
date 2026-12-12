import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, Info, PenLine } from 'lucide-react';
import Container from '../components/Container.jsx';
import ArticleCover from '../components/ArticleCover.jsx';
import NewsCard from '../components/NewsCard.jsx';
import { CategoryPill, SampleTag } from '../components/Badges.jsx';
import { EmptyState } from '../components/States.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { formatDate, getArticle, getRelatedArticles } from '../services/newsService.js';

export default function Article() {
  const { slug } = useParams();
  const article = getArticle(slug);
  useDocumentTitle(article?.title || 'Article not found');

  if (!article) {
    return (
      <Container className="py-24">
        <EmptyState title="Article not found" message="It may have moved, or the link is wrong." action={<Link to="/news" className="rounded-full bg-primary px-5 py-2 text-sm font-semibold">Back to news</Link>} />
      </Container>
    );
  }

  const related = getRelatedArticles(article);

  return (
    <article>
      <Container className="max-w-4xl pt-10">
        <Link to="/news" className="inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-white">
          <ArrowLeft className="h-4 w-4" aria-hidden /> All news
        </Link>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link to={`/news?category=${article.category}`}><CategoryPill>{article.category}</CategoryPill></Link>
          <SampleTag />
        </div>
        <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-5xl">{article.title}</h1>
        <p className="mt-4 text-lg text-muted">{article.excerpt}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-line/70 pb-6 text-sm text-faint">
          <span className="inline-flex items-center gap-1.5"><PenLine className="h-4 w-4" aria-hidden />{article.author}</span>
          <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4" aria-hidden />{formatDate(article.date)}</span>
          <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" aria-hidden />{article.readTime} min read</span>
        </div>
      </Container>

      <Container className="mt-8 max-w-5xl">
        <ArticleCover article={article} size="lg" className="aspect-[21/9] rounded-3xl border border-line/70" />
      </Container>

      <Container className="mt-10 max-w-3xl">
        <div className="space-y-5 text-[17px] leading-8 text-zinc-300">
          {article.content.map((block, i) => {
            if (block.type === 'h2') return <h2 key={i} className="pt-4 text-2xl font-bold text-white">{block.text}</h2>;
            if (block.type === 'quote')
              return (
                <blockquote key={i} className="my-8 border-l-2 border-primary pl-6 font-display text-xl font-medium leading-relaxed text-accent-soft">
                  {block.text}
                </blockquote>
              );
            return <p key={i}>{block.text}</p>;
          })}
        </div>
        <p className="mt-10 flex items-start gap-2 rounded-xl border border-dashed border-white/15 px-4 py-3 text-sm text-faint">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          Sample article written for this version of OTAKUVERSE. It is not a news report.
        </p>
      </Container>

      {related.length > 0 && (
        <Container className="mt-20">
          <h2 className="mb-6 text-2xl font-bold">Related news</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((a) => (
              <NewsCard key={a.slug} article={a} />
            ))}
          </div>
        </Container>
      )}
    </article>
  );
}
