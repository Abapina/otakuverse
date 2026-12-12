// News access for the app. Today it reads the local SAMPLE articles in data/news.js;
// swap these functions for a real source later without touching the pages.
import { ARTICLES, CATEGORIES } from '../data/news.js';

const byNewest = [...ARTICLES].sort((a, b) => b.date.localeCompare(a.date));

export const newsCategories = () => CATEGORIES;

export function getFeaturedArticle() {
  return byNewest.find((a) => a.featured) || byNewest[0];
}

export function getArticles({ category = '', q = '', excludeSlug } = {}) {
  const query = q.trim().toLowerCase();
  return byNewest.filter(
    (a) =>
      a.slug !== excludeSlug &&
      (!category || a.category === category) &&
      (!query || a.title.toLowerCase().includes(query) || a.excerpt.toLowerCase().includes(query) || a.category.toLowerCase().includes(query)),
  );
}

export function getArticle(slug) {
  return ARTICLES.find((a) => a.slug === slug) || null;
}

export function getRelatedArticles(article, count = 3) {
  const same = byNewest.filter((a) => a.slug !== article.slug && a.category === article.category);
  const others = byNewest.filter((a) => a.slug !== article.slug && a.category !== article.category);
  return [...same, ...others].slice(0, count);
}

export function formatDate(iso) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}
