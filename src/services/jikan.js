// Low-level Jikan v4 client (unofficial MyAnimeList API, https://docs.api.jikan.moe/).
// Jikan allows about 3 requests/second and 60/minute, so calls are queued and spaced out.
const BASE = 'https://api.jikan.moe/v4';
const GAP_MS = 400; // at most ~2.5 requests per second
const TIMEOUT_MS = 6000;
const DOWN_KEY = 'otakuverse.jikanDownUntil';
const DOWN_FOR_MS = 5 * 60 * 1000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// If Jikan can't be reached (blocked network, outage), remember it for a few minutes
// so every page doesn't wait for a timeout before using the fallback.
export function jikanIsDown() {
  return Date.now() < Number(sessionStorage.getItem(DOWN_KEY) || 0);
}
function markDown() {
  sessionStorage.setItem(DOWN_KEY, String(Date.now() + DOWN_FOR_MS));
}

let queue = Promise.resolve();
let lastStart = 0;
function enqueue(task) {
  const run = queue.then(async () => {
    const wait = lastStart + GAP_MS - Date.now();
    if (wait > 0) await sleep(wait);
    lastStart = Date.now();
    return task();
  });
  queue = run.catch(() => {});
  return run;
}

export class JikanError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export function jikan(path, params = {}) {
  const url = new URL(BASE + path);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
  }
  return enqueue(async () => {
    if (jikanIsDown()) throw new JikanError('Jikan is unavailable', 0);
    for (let attempt = 0; attempt < 2; attempt++) {
      let res;
      try {
        res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      } catch {
        markDown(); // network error or timeout
        throw new JikanError('Jikan is unreachable', 0);
      }
      if (res.status === 429 && attempt === 0) {
        await sleep(1200); // rate limited: wait and retry once
        continue;
      }
      if (res.status >= 500) markDown();
      if (!res.ok) throw new JikanError(`Jikan answered ${res.status}`, res.status);
      return res.json();
    }
    throw new JikanError('Jikan rate limit', 429);
  });
}
