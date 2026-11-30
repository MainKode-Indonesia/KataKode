import { getArticles, getPublishedArticles as getFirebasePublishedArticles, type Article } from "./firebase-db";

export type { Article as UnifiedArticle };

export async function getPublishedArticles() {
  const articles = await getFirebasePublishedArticles();
  return articles.sort(
    (a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()
  );
}

export async function getFeaturedArticle() {
  const articles = await getPublishedArticles();
  return articles.find((article) => article.featured);
}

export async function getLatestArticles(limit = 6) {
  const articles = await getPublishedArticles();
  return articles
    .filter((article) => !article.featured)
    .slice(0, limit);
}

export function formatArticleDate(date: Date | string) {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}

export async function getAllPublishedArticles() {
  return await getPublishedArticles();
}
