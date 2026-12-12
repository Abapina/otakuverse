import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, Calendar, Clock, ExternalLink, Film, Hash, Layers, PlayCircle, Star, TrendingUp, Tv, Users } from 'lucide-react';
import Container from '../components/Container.jsx';
import ImageWithFallback from '../components/ImageWithFallback.jsx';
import { StatusPill } from '../components/Badges.jsx';
import { DetailsSkeleton } from '../components/Skeletons.jsx';
import { ErrorState } from '../components/States.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { getAnimeById } from '../services/animeService.js';
import { formatMembers } from '../services/format.js';

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-line/70 bg-panel/60 px-4 py-3">
      <p className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-faint">
        <Icon className="h-3.5 w-3.5" aria-hidden />
        {label}
      </p>
      <p className="mt-1 font-display text-xl font-bold">{value}</p>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  if (!value) return null;
  return (
    <div className="flex gap-3 py-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary-bright" aria-hidden />
      <div className="min-w-0">
        <dt className="text-xs uppercase tracking-wider text-faint">{label}</dt>
        <dd className="mt-0.5 text-sm text-white">{value}</dd>
      </div>
    </div>
  );
}

export default function AnimeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: anime, loading, error, retry } = useAsync(() => getAnimeById(id), [id]);
  useDocumentTitle(anime?.title || (loading ? 'Loading…' : 'Anime'));

  if (loading) return <DetailsSkeleton />;
  if (error || !anime) {
    return (
      <Container className="py-24">
        <ErrorState title="We couldn’t load this anime" message="It may not exist, or the anime database is unreachable right now." onRetry={retry} />
      </Container>
    );
  }

  const backdrop = anime.banner || anime.image;
  const aired =
    anime.airedText || (anime.startDate ? new Date(anime.startDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : null);
  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/discover'));

  return (
    <div>
      {/* Banner: AniList banner art when available, otherwise the poster, blurred */}
      <div className="relative -mt-16 h-[22rem] overflow-hidden sm:h-[26rem]">
        {backdrop && (
          <img src={backdrop} alt="" className={`absolute inset-0 h-full w-full object-cover ${anime.banner ? 'opacity-60' : 'scale-110 opacity-40 blur-2xl'}`} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/80 to-transparent" />
        <Container className="relative pt-24">
          <button onClick={goBack} className="inline-flex items-center gap-1.5 rounded-full bg-ink/50 px-3 py-1.5 text-sm text-muted backdrop-blur transition hover:text-white">
            <ArrowLeft className="h-4 w-4" aria-hidden /> Back
          </button>
        </Container>
      </div>

      <Container className="relative -mt-48 sm:-mt-56">
        <div className="flex flex-col gap-8 md:flex-row">
          <div className="mx-auto w-52 shrink-0 sm:w-60 md:mx-0">
            <div className="overflow-hidden rounded-3xl border border-white/15 shadow-2xl shadow-black/60 glow">
              <ImageWithFallback src={anime.image} alt={anime.title} label={anime.title} className="aspect-[2/3] w-full object-cover" />
            </div>
            <div className="mt-4 flex flex-col gap-2">
              {anime.trailerUrl && (
                <a href={anime.trailerUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold transition hover:bg-primary-bright hover:glow">
                  <PlayCircle className="h-4 w-4" aria-hidden /> Watch trailer
                </a>
              )}
              {anime.malUrl && (
                <a href={anime.malUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-panel px-4 py-2.5 text-sm font-medium text-muted transition hover:border-primary/50 hover:text-white">
                  View on MyAnimeList <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                </a>
              )}
            </div>
          </div>

          <div className="min-w-0 flex-1 md:pt-28">
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill status={anime.status} />
              {anime.type && <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-xs font-medium text-muted ring-1 ring-white/10">{anime.type}</span>}
              {anime.year && (
                <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-xs font-medium text-muted ring-1 ring-white/10">
                  {anime.season ? `${anime.season} ${anime.year}` : anime.year}
                </span>
              )}
            </div>
            <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-5xl">{anime.title}</h1>
            {anime.altTitle && <p className="mt-2 text-muted">{anime.altTitle}</p>}

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat icon={Star} label="Score" value={anime.score != null ? anime.score.toFixed(2) : 'N/A'} />
              <Stat icon={Hash} label="Ranked" value={anime.rank ? `#${anime.rank}` : 'N/A'} />
              <Stat icon={TrendingUp} label="Popularity" value={anime.popularityRank ? `#${anime.popularityRank}` : 'N/A'} />
              <Stat icon={Users} label="Members" value={formatMembers(anime.members) ?? 'N/A'} />
            </div>

            {anime.genres.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {anime.genres.map((g) => (
                  <span key={g} className="rounded-full bg-primary/10 px-3 py-1 text-sm text-accent-soft ring-1 ring-primary/30">{g}</span>
                ))}
              </div>
            )}

            <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_18rem]">
              <section>
                <h2 className="text-xl font-bold">Synopsis</h2>
                <p className="mt-3 whitespace-pre-line leading-relaxed text-zinc-300">{anime.synopsis || 'No synopsis available yet.'}</p>
              </section>
              <aside className="h-fit rounded-2xl border border-line/70 bg-panel/50 px-5 py-2">
                <h2 className="sr-only">Details</h2>
                <dl className="divide-y divide-line/60">
                  <InfoRow icon={Tv} label="Format" value={anime.type} />
                  <InfoRow icon={Layers} label="Episodes" value={anime.episodes ? String(anime.episodes) : anime.status === 'Currently Airing' ? 'Ongoing' : null} />
                  <InfoRow icon={Clock} label="Duration" value={anime.duration} />
                  <InfoRow icon={Calendar} label="Aired" value={aired} />
                  <InfoRow icon={Building2} label="Studios" value={anime.studios.join(', ')} />
                  <InfoRow icon={Film} label="Source" value={anime.sourceMaterial} />
                </dl>
              </aside>
            </div>
            <p className="mt-10 text-xs text-faint">
              Data from {anime.source === 'jikan' ? 'Jikan (MyAnimeList)' : 'AniList'}.{' '}
              <Link to="/discover" className="underline-offset-2 hover:text-white hover:underline">Discover more anime</Link>
            </p>
          </div>
        </div>
      </Container>
    </div>
  );
}
