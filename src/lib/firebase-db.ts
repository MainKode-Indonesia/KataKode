import { db } from "./firebase";
import { 
  collection, 
  getDocs, 
  doc, 
  getDoc, 
  setDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy 
} from "firebase/firestore";

export interface Article {
  id: string;
  title: string;
  slug: string;
  description: string; // Excerpt
  content: string;
  category: string;
  pubDate: string; // ISO string
  readingTime: number;
  featured: boolean;
  draft: boolean;
  tags: string[];
  coverImage?: string;
  metaTitle?: string;
  metaDescription?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  coverImage?: string;
  metaTitle?: string;
  metaDescription?: string;
}

export async function getArticles(): Promise<Article[]> {
  try {
    const q = query(collection(db, "articles"), orderBy("pubDate", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map(doc => doc.data() as Article);
  } catch (error) {
    console.error("Error getting articles from Firestore:", error);
    return [];
  }
}

export async function getPublishedArticles(): Promise<Article[]> {
  const articles = await getArticles();
  return articles.filter(a => !a.draft);
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  try {
    const docRef = doc(db, "articles", slug);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data() as Article;
    }
    const q = query(collection(db, "articles"), where("slug", "==", slug));
    const querySnap = await getDocs(q);
    if (!querySnap.empty) {
      return querySnap.docs[0].data() as Article;
    }
    return null;
  } catch (error) {
    console.error("Error getting article by slug:", error);
    return null;
  }
}

export async function getCategories(): Promise<Category[]> {
  try {
    const snap = await getDocs(collection(db, "categories"));
    return snap.docs.map(doc => doc.data() as Category);
  } catch (error) {
    console.error("Error getting categories:", error);
    return [];
  }
}

export async function saveArticle(article: Article): Promise<void> {
  const docRef = doc(db, "articles", article.id);
  await setDoc(docRef, article, { merge: true });
}

export async function deleteArticle(id: string): Promise<void> {
  await deleteDoc(doc(db, "articles", id));
}

export async function saveCategory(category: Category): Promise<void> {
  const docRef = doc(db, "categories", category.id);
  await setDoc(docRef, category, { merge: true });
}

export async function deleteCategory(id: string): Promise<void> {
  await deleteDoc(doc(db, "categories", id));
}
