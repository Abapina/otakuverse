import { Link } from 'react-router-dom';
import { AtSign, Mail, MessageCircle, Rss, Send } from 'lucide-react';
import Logo from './Logo.jsx';
import { NAV_LINKS } from './Navbar.jsx';

// Placeholders until real accounts exist.
const SOCIALS = [
  { icon: AtSign, label: 'X / Twitter (coming soon)' },
  { icon: MessageCircle, label: 'Discord (coming soon)' },
  { icon: Send, label: 'Telegram (coming soon)' },
  { icon: Rss, label: 'RSS (coming soon)' },
  { icon: Mail, label: 'Newsletter (coming soon)' },
];

export default function Footer() {
  return (
    <footer className="relative mt-24 border-t border-line/70 bg-night/60">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" aria-hidden />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            OTAKUVERSE is an anime news and discovery hub: editorial stories, live rankings, what&rsquo;s airing now and what&rsquo;s coming next, in one beautifully simple place.
          </p>
          <div className="mt-6 flex gap-2">
            {SOCIALS.map(({ icon: Icon, label }) => (
              <span key={label} title={label} aria-label={label} className="grid h-10 w-10 cursor-default place-items-center rounded-xl border border-line bg-panel text-muted transition hover:border-primary/50 hover:text-accent-soft">
                <Icon className="h-4 w-4" aria-hidden />
              </span>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-faint">Explore</h3>
          <ul className="mt-4 space-y-2.5">
            {NAV_LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-sm text-muted transition hover:text-white">{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-faint">About the data</h3>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Anime information comes from the Jikan API (unofficial MyAnimeList data), with AniList as a backup. News headlines come from the public RSS feeds of Anime News Network, Crunchyroll, MyAnimeList and Otaku USA, and link to the original articles.
          </p>
        </div>
      </div>
      <div className="border-t border-line/60">
        <p className="mx-auto max-w-7xl px-4 py-6 text-xs text-faint sm:px-6 lg:px-8">
          © {new Date().getFullYear()} OTAKUVERSE. Anime titles and artwork belong to their respective owners.
        </p>
      </div>
    </footer>
  );
}
