import AnimeCard from './AnimeCard.jsx';
import { AnimeGridSkeleton } from './Skeletons.jsx';
import { EmptyState, ErrorState } from './States.jsx';

/** Responsive poster grid with loading, error and empty states built in. */
export default function AnimeGrid({ items, loading, error, onRetry, skeletonCount = 12, cardProps = () => ({}), empty }) {
  if (loading) return <AnimeGridSkeleton count={skeletonCount} />;
  if (error && !items?.length) return <ErrorState onRetry={onRetry} />;
  if (!items?.length) return empty ?? <EmptyState />;
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {items.map((a, i) => (
        <AnimeCard key={a.id} anime={a} {...cardProps(a, i)} />
      ))}
    </div>
  );
}
