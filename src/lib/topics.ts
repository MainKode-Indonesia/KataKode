import { getCategories, type Category } from "./firebase-db";

export type Topic = {
  name: string;
  slug: string;
  description: string;
  icon: string;
};

export async function getAllTopics(): Promise<Topic[]> {
  const categories = await getCategories();
  return categories.map(cat => ({
    name: cat.name,
    slug: cat.slug,
    description: cat.description || `Jelajahi artikel, tutorial, dan pembahasan seputar ${cat.name}.`,
    icon: cat.icon || "◇",
  }));
}

export function getArticleCategory(
  article: {
    category?: string;
  }
): string {
  return article.category ?? "Umum";
}

export function isArticleInTopic(
  article: {
    category?: string;
  },
  topic: Topic
): boolean {
  return (
    getArticleCategory(article).trim().toLowerCase() ===
    topic.name.trim().toLowerCase()
  );
}
