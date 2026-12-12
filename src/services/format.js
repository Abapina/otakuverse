// Small display helpers shared by components.

export function formatMembers(n) {
  if (n == null) return null;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return String(n);
}

/** "Apr 3, 2027", "Spring 2027", "2027" or "TBA" for upcoming anime, from whatever is known. */
export function expectedRelease(anime) {
  if (anime.startDate) {
    const d = new Date(anime.startDate);
    if (d.getTime() > Date.now() - 86400000 * 7) {
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    }
  }
  if (anime.season && anime.year) return `${anime.season} ${anime.year}`;
  if (anime.airedText && !anime.airedText.startsWith('Not')) return anime.airedText.replace(/ to \?$/, '');
  if (anime.year) return String(anime.year);
  return 'TBA';
}

export function animeMeta(anime) {
  return [anime.type, anime.year].filter(Boolean).join(' · ');
}

export const animePath = (anime) => `/anime/${anime.id}`;
