import { BookOpen, Building2, Megaphone, Newspaper, Star, Ticket } from 'lucide-react';

// Generated artwork per news category, used when a story has no picture of its own.
const STYLE = {
  Announcements: { icon: Megaphone, hue: 275 },
  Industry: { icon: Building2, hue: 250 },
  Manga: { icon: BookOpen, hue: 295 },
  Reviews: { icon: Star, hue: 265 },
  Events: { icon: Ticket, hue: 310 },
  News: { icon: Newspaper, hue: 285 },
};

/**
 * Original generated artwork: layered purple/violet gradients, a soft grid and the
 * category's icon. No third-party images, so nothing needs licensing.
 */
export default function ArticleCover({ category = 'News', label, className = '', size = 'md' }) {
  const { icon: Icon, hue } = STYLE[category] || STYLE.News;
  const iconSize = { sm: 'h-7 w-7', md: 'h-11 w-11', lg: 'h-16 w-16' }[size];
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
        <div className="grid place-items-center rounded-2xl border border-white/15 bg-white/5 p-3.5 backdrop-blur-sm" style={{ boxShadow: `0 0 60px -10px hsl(${hue} 90% 60% / 0.7)` }}>
          <Icon className={`${iconSize} text-white/90`} strokeWidth={1.5} />
        </div>
      </div>
      {size !== 'sm' && (
        <span className="absolute bottom-3 left-4 font-display text-[10px] font-semibold uppercase tracking-[0.3em] text-white/40">{label || category}</span>
      )}
    </div>
  );
}
