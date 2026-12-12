# OTAKUVERSE

A premium, dark-themed anime news and discovery website: editorial articles, live rankings, what's airing now, what's coming next, and a search-and-filter discovery page.

**Stack:** React · JavaScript · Vite · Tailwind CSS · React Router · Lucide icons · Jikan API. There is no backend and no database; everything runs in the browser.

## Run it locally

You need Node.js 20 or newer.

```powershell
npm install
```

```powershell
npm run dev
```

Then open http://localhost:5182. To make a production build, run `npm run build`; the output goes to `dist/`.

## Pages

| Route | What it shows |
|---|---|
| `/` | Hero, latest news, trending anime (ranked), currently airing, upcoming |
| `/news` | Featured article, category filters, search, Load more |
| `/news/:slug` | Article: headline, cover art, date, category, body, related news |
| `/trending` | Top Rated / Most Popular / Top Airing rankings, genre and season filters |
| `/upcoming` | Announced anime with expected release date or season, genre chips |
| `/discover` | Search by title, filter by genre, year and type, sort by popularity or score |
| `/anime/:id` | Details: banner, poster, synopsis, score, rank, genres, episodes, status, studios |

Search is in the navbar: click the icon, or press `/` or `Ctrl+K`.

## Project structure

```
src/
  components/   reusable UI: Navbar, Footer, SearchOverlay, AnimeCard, RankRow, NewsCard,
                ArticleCover, FilterSelect, skeletons, error and empty states…
  layouts/      MainLayout (navbar + page + footer, scroll restoration, page fade-in)
  pages/        Home, News, Article, Trending, Upcoming, Discover, AnimeDetails, NotFound
  services/     animeService.js (what pages call), jikan.js, anilist.js, normalize.js,
                newsService.js, format.js
  data/         news.js (sample articles), filters.js (genres, types, seasons)
  hooks/        useAsync, usePagedList (Load more), useDebounce, useDocumentTitle
  assets/       hero-fallback.svg (original artwork)
  index.css     design tokens: colours, fonts, glow, skeleton shimmer
```

## Anime data: Jikan, with an AniList fallback

All anime data goes through `src/services/animeService.js`. Pages never call an API directly.

- **Jikan first.** Every request tries the [Jikan API](https://docs.api.jikan.moe/) (unofficial MyAnimeList data).
- **Rate limits respected.** Jikan allows about 3 requests per second, so calls are queued about 400 ms apart. Results are cached in memory for 10 minutes, so moving between pages doesn't refetch.
- **AniList fallback.** If Jikan can't be reached (some networks block it), the same request goes to the free [AniList API](https://docs.anilist.co/). The app remembers for 5 minutes that Jikan is down, so pages don't wait for a timeout each time.
- **One shape for both.** `normalize.js` converts both APIs to the same anime format, so components don't care which one answered. Detail pages use MyAnimeList ids in the URL (`/anime/52991`) for either source.

To use Jikan only, remove the AniList branch from each function in `animeService.js`. Pages will then show their error state when Jikan is unreachable.

## News is sample content

The articles in `src/data/news.js` are **sample, evergreen editorial pieces** written for this first version: guides, explainers and features. They are not live news, and the dates are placeholders. The site labels them as samples on the news page, on each article and on the home page.

Article artwork is generated in code (`ArticleCover.jsx`), so no third-party images are used. To connect real news later, replace the functions in `src/services/newsService.js`; the pages won't need to change.

## Design system

| Token | Value |
|---|---|
| Background | `#09090F` (`bg-ink`) |
| Primary | electric purple `#9333EA` (`bg-primary`) |
| Secondary | violet `#8B5CF6` (`text-accent`, `text-accent-soft`) |
| Text | white, muted grey (`text-muted`, `text-faint`) |
| Fonts | Space Grotesk for headings, Inter for body text (Google Fonts) |
| Effects | `glow` utility, `skeleton` shimmer, `animate-fade-up` |

All tokens live in `src/index.css`. Animations are turned off for people who set "reduce motion" on their device.

## Deploying

`vercel.json` already sends every route to the app, so links like `/news/...` work when the page is refreshed. On Vercel, import the repo and keep the defaults (Framework: Vite).
