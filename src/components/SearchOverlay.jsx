import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Newspaper, Search, X } from 'lucide-react';
import ImageWithFallback from './ImageWithFallback.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { searchAnime } from '../services/animeService.js';
import { filterNews, getNews } from '../services/newsService.js';
import { animeMeta, animePath } from '../services/format.js';

/** Full-screen search: live anime results (Jikan/AniList) plus matching news stories. */
export default function SearchOverlay({ open, onClose }) {
  const [q, setQ] = useState('');
  const input = useRef(null);
  const navigate = useNavigate();
  const term = useDebounce(q.trim(), 400);

  const { data, loading, error } = useAsync(() => (term.length >= 2 ? searchAnime({ q: term, limit: 6 }) : Promise.resolve(null)), [term]);
  const news = useAsync(() => (term.length >= 2 ? getNews().catch(() => null) : Promise.resolve(null)), [term]);
  const articles = term.length >= 2 && news.data ? filterNews(news.data.items, { q: term }).slice(0, 4) : [];

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setTimeout(() => input.current?.focus(), 30);
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const submit = (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    navigate(`/discover?q=${encodeURIComponent(q.trim())}`);
    onClose();
  };
  const anime = data?.items ?? [];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-ink/80 px-4 pt-[10vh] backdrop-blur-md" role="dialog" aria-modal="true" aria-label="Search" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-2xl animate-fade-up overflow-hidden rounded-2xl border border-line bg-night shadow-[0_30px_80px_-20px_rgb(147_51_234_/_0.45)]">
        <form onSubmit={submit} className="flex items-center gap-3 border-b border-line px-4">
          <Search className="h-5 w-5 shrink-0 text-primary-bright" aria-hidden />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search anime or news…"
            className="h-14 flex-1 bg-transparent text-base text-white placeholder:text-faint focus:outline-none"
            aria-label="Search anime or news"
          />
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-muted transition hover:bg-white/5 hover:text-white" aria-label="Close search">
            <X className="h-5 w-5" />
          </button>
        </form>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {term.length < 2 && <p className="px-3 py-8 text-center text-sm text-faint">Type at least 2 letters. Press Enter to see every result in Discover.</p>}

          {term.length >= 2 && (
            <>
              <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-faint">Anime</p>
              {loading && (
                <div className="space-y-2 p-2" aria-label="Loading">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="flex gap-3">
                      <div className="skeleton h-14 w-10 rounded-md" />
                      <div className="flex-1 space-y-2 py-1"><div className="skeleton h-3.5 w-2/3 rounded" /><div className="skeleton h-3 w-1/3 rounded" /></div>
                    </div>
                  ))}
                </div>
              )}
              {!loading && error && <p className="px-3 py-3 text-sm text-red-300">Anime search is unavailable right now.</p>}
              {!loading && !error && anime.length === 0 && <p className="px-3 py-3 text-sm text-muted">No anime found for “{term}”.</p>}
              {!loading &&
                anime.map((a) => (
                  <Link key={a.id} to={animePath(a)} onClick={onClose} className="group flex items-center gap-3 rounded-xl p-2 transition hover:bg-panel-2">
                    <ImageWithFallback src={a.image} alt="" className="h-14 w-10 shrink-0 rounded-md object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold group-hover:text-accent-soft">{a.title}</p>
                      <p className="truncate text-xs text-muted">{[animeMeta(a), a.score ? `★ ${a.score.toFixed(1)}` : null].filter(Boolean).join(' · ')}</p>
                    </div>
                  </Link>
                ))}

              {articles.length > 0 && (
                <>
                  <p className="px-3 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-faint">News</p>
                  {articles.map((a) => (
                    <Link key={a.id} to={`/news/${a.id}`} onClick={onClose} className="group flex items-center gap-3 rounded-xl p-2 transition hover:bg-panel-2">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/15 text-accent-soft"><Newspaper className="h-5 w-5" aria-hidden /></span>
                      <span className="min-w-0 flex-1 truncate text-sm font-medium group-hover:text-accent-soft">{a.title}</span>
                    </Link>
                  ))}
                </>
              )}

              <button onClick={submit} className="mt-2 flex w-full items-center justify-between rounded-xl px-3 py-3 text-sm font-medium text-primary-bright transition hover:bg-panel-2">
                See all results for “{q.trim()}” in Discover <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
