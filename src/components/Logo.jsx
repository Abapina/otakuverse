import { Link } from 'react-router-dom';

export default function Logo({ className = '', onClick }) {
  return (
    <Link to="/" onClick={onClick} aria-label="OTAKUVERSE home" className={`group inline-flex items-center gap-2.5 ${className}`}>
      <span className="relative grid h-8 w-8 place-items-center rounded-[10px] border border-primary/40 bg-gradient-to-br from-primary/25 to-accent/10 transition group-hover:glow">
        <span className="h-3.5 w-3.5 rounded-full border-[2.5px] border-primary-bright" />
        <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-accent-soft shadow-[0_0_8px_2px_rgb(196_181_253_/_0.7)]" />
      </span>
      <span className="font-display text-lg font-bold tracking-[0.18em]">
        OTAKU<span className="text-gradient">VERSE</span>
      </span>
    </Link>
  );
}
