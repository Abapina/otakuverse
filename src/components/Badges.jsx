import { Star } from 'lucide-react';

export function ScoreBadge({ score, className = '' }) {
  if (score == null) return null;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-ink/80 px-2 py-0.5 text-xs font-semibold text-white backdrop-blur ${className}`}>
      <Star className="h-3 w-3 fill-amber-300 text-amber-300" aria-hidden />
      {Number(score).toFixed(1)}
    </span>
  );
}

const STATUS_STYLE = {
  'Currently Airing': 'bg-emerald-400/10 text-emerald-300 ring-emerald-400/30',
  'Not yet aired': 'bg-accent/10 text-accent-soft ring-accent/30',
  'Finished Airing': 'bg-white/5 text-muted ring-white/10',
};

export function StatusPill({ status, className = '' }) {
  if (!status) return null;
  const style = STATUS_STYLE[status] || 'bg-white/5 text-muted ring-white/10';
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${style} ${className}`}>{status}</span>;
}

export function CategoryPill({ children, className = '' }) {
  return (
    <span className={`inline-flex items-center rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-accent-soft ring-1 ring-primary/30 ${className}`}>
      {children}
    </span>
  );
}

export function SampleTag({ className = '' }) {
  return (
    <span className={`inline-flex items-center rounded-full border border-dashed border-white/20 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-faint ${className}`}>
      Sample
    </span>
  );
}
