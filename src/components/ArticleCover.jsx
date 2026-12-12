import { BookOpen, Building2, CalendarClock, Clapperboard, Layers, Leaf, Music, Newspaper, PenTool, Ticket, Trophy } from 'lucide-react';

const ICONS = { BookOpen, Building2, CalendarClock, Clapperboard, Layers, Leaf, Music, PenTool, Ticket, Trophy };

/**
 * Original generated artwork for articles: layered purple/violet gradients, a soft grid
 * and the article's icon. No third-party images, so nothing needs licensing.
 */
export default function ArticleCover({ article, className = '', size = 'md' }) {
  const Icon = ICONS[article.cover?.icon] || Newspaper;
  const hue = article.cover?.hue ?? 275;
  const iconSize = { sm: 'h-8 w-8', md: 'h-12 w-12', lg: 'h-20 w-20' }[size];
  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        background: `radial-gradient(120% 90% at 85% 10%, hsl(${hue} 85% 55% / 0.55), transparent 55%),
                     radial-gradient(90% 80% at 10% 100%, hsl(${hue - 30} 80% 45% / 0.45), transparent 60%),
                     linear-gradient(135deg, #12121d, #0b0b13)`,
      }}
      aria-hidden
    >
      <div
        className="absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage: 'linear-gradient(rgb(255 255 255 / 0.25) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.25) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          maskImage: 'radial-gradient(ellipse at 70% 30%, black, transparent 70%)',
        }}
      />
      <div className="absolute -bottom-6 -right-6 h-40 w-40 rounded-full border border-white/10" />
      <div className="absolute -bottom-14 -right-14 h-64 w-64 rounded-full border border-white/5" />
      <div className="absolute inset-0 grid place-items-center">
        <div className="grid place-items-center rounded-2xl border border-white/15 bg-white/5 p-4 backdrop-blur-sm" style={{ boxShadow: `0 0 60px -10px hsl(${hue} 90% 60% / 0.7)` }}>
          <Icon className={`${iconSize} text-white/90`} strokeWidth={1.5} />
        </div>
      </div>
      <span className="absolute bottom-3 left-4 font-display text-[10px] font-semibold uppercase tracking-[0.3em] text-white/40">{article.category}</span>
    </div>
  );
}
