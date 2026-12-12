import { useCallback, useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Menu, Search, X } from 'lucide-react';
import Logo from './Logo.jsx';
import SearchOverlay from './SearchOverlay.jsx';
import AlertsButton from './AlertsButton.jsx';

export const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/news', label: 'Anime News' },
  { to: '/trending', label: 'Trending' },
  { to: '/upcoming', label: 'Upcoming' },
  { to: '/discover', label: 'Discover' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => setMenuOpen(false), [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // "/" or Ctrl/Cmd+K opens search (unless typing in a field).
  useEffect(() => {
    const onKey = (e) => {
      const typing = /input|textarea|select/i.test(e.target.tagName);
      if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const closeSearch = useCallback(() => setSearchOpen(false), []);

  const linkClass = ({ isActive }) =>
    `relative rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'text-white' : 'text-muted hover:text-white'}`;

  return (
    <>
      <header className={`sticky top-0 z-40 transition duration-300 ${scrolled || menuOpen ? 'border-b border-line/70 bg-ink/85 backdrop-blur-xl' : 'border-b border-transparent bg-transparent'}`}>
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8" aria-label="Main">
          <Logo />

          <ul className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} end={l.end} className={linkClass}>
                  {({ isActive }) => (
                    <>
                      {l.label}
                      <span className={`absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-primary to-accent shadow-[0_0_12px_rgb(147_51_234)] transition-opacity ${isActive ? 'opacity-100' : 'opacity-0'}`} />
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <AlertsButton />
            <button
              onClick={() => setSearchOpen(true)}
              className="group flex items-center gap-2 rounded-xl border border-line bg-panel/70 px-3 py-2 text-sm text-muted transition hover:border-primary/50 hover:text-white"
              aria-label="Search"
            >
              <Search className="h-4 w-4" aria-hidden />
              <span className="hidden lg:inline">Search</span>
              <kbd className="hidden rounded border border-line px-1.5 text-[10px] text-faint lg:inline">/</kbd>
            </button>
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="rounded-xl border border-line bg-panel/70 p-2 text-muted transition hover:text-white md:hidden"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        {menuOpen && (
          <div className="animate-fade-up border-t border-line/70 md:hidden">
            <ul className="mx-auto max-w-7xl space-y-1 px-4 py-4 sm:px-6">
              {NAV_LINKS.map((l) => (
                <li key={l.to}>
                  <NavLink
                    to={l.to}
                    end={l.end}
                    className={({ isActive }) => `block rounded-xl px-4 py-3 text-base font-medium transition ${isActive ? 'bg-primary/15 text-white ring-1 ring-primary/40' : 'text-muted hover:bg-panel hover:text-white'}`}
                  >
                    {l.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        )}
      </header>
      <SearchOverlay open={searchOpen} onClose={closeSearch} />
    </>
  );
}
