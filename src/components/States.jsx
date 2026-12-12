import { AlertTriangle, RefreshCw, SearchX } from 'lucide-react';

export function ErrorState({ title = 'Something went wrong', message = 'We couldn’t load this right now. Check your connection and try again.', onRetry }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-red-500/20 bg-red-500/5 px-6 py-12 text-center">
      <AlertTriangle className="mb-3 h-8 w-8 text-red-300" aria-hidden />
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-muted">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium transition hover:bg-white/15">
          <RefreshCw className="h-4 w-4" aria-hidden /> Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title = 'No results', message = 'Try a different search or clear some filters.', action }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line px-6 py-14 text-center">
      <SearchX className="mb-3 h-8 w-8 text-faint" aria-hidden />
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-muted">{message}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function LoadMoreButton({ onClick, loading }) {
  return (
    <div className="mt-10 flex justify-center">
      <button
        onClick={onClick}
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-6 py-2.5 text-sm font-semibold text-accent-soft transition hover:bg-primary/20 hover:glow disabled:opacity-60"
      >
        {loading && <RefreshCw className="h-4 w-4 animate-spin" aria-hidden />}
        {loading ? 'Loading…' : 'Load more'}
      </button>
    </div>
  );
}
