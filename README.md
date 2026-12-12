# OTAKUVERSE

A premium, dark-themed anime news and discovery website: today's anime news, live rankings, what's airing now, what's coming next, and a search-and-filter discovery page.

**Live:** https://otakuverse-eight.vercel.app

**Stack:** React · JavaScript · Vite · Tailwind CSS · React Router · Lucide icons · Jikan API · RSS feeds. There is no database. The only server code is one small Vercel function that reads the news feeds (`api/news.js`).

## Run it locally

You need Node.js 20 or newer.

```powershell
npm install
```

```powershell
npm run dev
```

Then open http://localhost:5182. `npm run dev` also serves `/api/news` locally, so no Vercel account or CLI is needed. To make a production build, run `npm run build`; the output goes to `dist/`.

## Pages

| Route | What it shows |
|---|---|
| `/` | Hero, today's top story, latest news, trending anime (ranked), currently airing, upcoming |
| `/news` | Live feed: top story, stories grouped by day, category and source filters, search, Load more, refresh |
| `/news/:id` | Story: headline, picture, source, time, summary, link to the full article, related news |
| `/trending` | Top Rated / Most Popular / Top Airing rankings, genre and season filters |
| `/upcoming` | Announced anime with expected release date or season, genre chips |
| `/discover` | Search by title, filter by genre, year and type, sort by popularity or score |
| `/anime/:id` | Details: banner, poster, synopsis, score, rank, genres, episodes, status, studios |

Search is in the navbar: click the icon, or press `/` or `Ctrl+K`.

## Project structure

```
api/news.js     Vercel function: GET /api/news
api/story-image.js  share picture for stories whose feed has none
api/push-*.js   push alerts: public key, subscribe/unsubscribe, scheduled check
lib/news.js     reads, merges and categorises the RSS feeds
lib/storyImage.js  finds an article's og:image
src/
  components/   reusable UI: Navbar, Footer, SearchOverlay, AnimeCard, RankRow, NewsCard,
                ArticleCover, FilterSelect, skeletons, error and empty states…
  layouts/      MainLayout (navbar + page + footer, scroll restoration, page fade-in)
  pages/        Home, News, Article, Trending, Upcoming, Discover, AnimeDetails, NotFound
  services/     animeService.js (what pages call), jikan.js, anilist.js, normalize.js,
                newsService.js, format.js
  data/         filters.js (genres, types, seasons)
  hooks/        useNews (auto-refresh), useAsync, usePagedList (Load more), useDebounce, useDocumentTitle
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

## Daily news from RSS feeds

The news is live. `lib/news.js` reads the public RSS feeds of **Anime News Network, Crunchyroll News, MyAnimeList and Otaku USA**, merges them, removes duplicates, sorts them newest first and keeps the latest 200 stories (about a week).

- **Why a server function?** Browsers aren't allowed to read other sites' feeds directly (CORS), so `api/news.js` fetches them on Vercel. It's free on the Hobby plan.
- **Few requests.** The function keeps results for 10 minutes and Vercel's CDN caches the response, so the feeds are read at most every few minutes however many people visit.
- **Auto-refresh.** Open pages fetch new stories every 10 minutes and when you come back to the tab. Stories from the last 6 hours get a "New" badge.
- **Categories.** Each headline is sorted into Announcements, Industry, Manga, Reviews, Events or News by keywords (`RULES` in `lib/news.js`). Edit the rules to change how stories are sorted.
- **Rights.** Only headlines, short summaries and feed images are shown, and every story links to the original article. Anime News Network's feed has no pictures, so `api/story-image.js` looks up each article's share picture (`og:image`). It reads only the top of the page, only for ANN and MyAnimeList links, and only when a card is on screen, and Vercel caches the answer for a week. Stories still without a picture get generated artwork (`ArticleCover.jsx`).
- **Old links.** A story's page works while the story is in the feed (about a week). After that the page says so and points to today's news.

To add a source, add its RSS URL to `SOURCES` in `lib/news.js`.

## News alerts (browser notifications)

The bell in the navbar turns on notifications for new stories. Visitors can limit them to some categories and send themselves a test alert. Clicking an alert opens the story; more than 3 new stories at once become one summary alert.

### Push alerts: they arrive even when the site is closed

- **Subscribing.** Turning on the bell asks the browser for a push subscription and saves it with `POST /api/push-subscribe` (with the chosen categories). Turning it off deletes it.
- **Storage.** Subscriptions and the list of already-sent stories are kept in **Upstash Redis** (free plan), added to the Vercel project from **Storage → Create Database → Upstash for Redis**. That sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
- **Sending.** `.github/workflows/news-alerts.yml` calls `GET /api/push-check` every 15 minutes. It reads the feeds, finds stories it hasn't sent before and pushes them to every matching subscriber. Expired subscriptions are removed automatically. The first check only records what's already there.
- **Keys and secrets** (Vercel → Project → Settings → Environment Variables):
  - `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY`: create them once with `npx web-push generate-vapid-keys`. Never commit the private key.
  - `CRON_SECRET`: any long random string. Add the same value as a GitHub repository secret named `CRON_SECRET`, so only the workflow can trigger sends.
- **Local dev.** Put the same variables in `.env.local` (git ignores it). Without Redis variables, the dev server keeps subscriptions in memory.

### In-tab alerts (fallback)

Where push isn't available (browser without push, or the server not set up), alerts still arrive while OTAKUVERSE is open in a tab: the site checks the feed every 10 minutes and remembers seen stories in localStorage.

- **Service worker.** `public/sw.js` shows push messages and in-tab alerts and handles clicks. It caches nothing.
- **iPhone.** Safari only allows notifications for sites added to the Home Screen (Share → Add to Home Screen). `public/manifest.webmanifest` makes OTAKUVERSE install as an app.

Code: `lib/push.js`, `api/push-*.js`, `src/services/notifications.js`, `src/components/AlertsButton.jsx` (bell and panel), `src/components/NewsAlerts.jsx` (in-tab watcher).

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

`vercel.json` sends every route except `/api/...` to the app, so links like `/news/...` work when the page is refreshed. On Vercel, import the repo and keep the defaults (Framework: Vite). Vercel picks up `api/news.js` automatically. Every push to `main` deploys again.
