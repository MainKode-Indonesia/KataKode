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
import { topics } from "../data/topics";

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

const initialArticles: Article[] = [
  {
    id: "memulai-perjalanan-web-developer",
    title: "Memulai Perjalanan sebagai Web Developer",
    slug: "memulai-perjalanan-web-developer",
    description: "Panduan awal memahami web development dan teknologi dasar yang perlu dipelajari.",
    content: "Web development adalah proses membangun dan mengembangkan website atau aplikasi berbasis web.\n\nBagi pemula, dunia web development mungkin terlihat rumit. Namun, semuanya bisa dimulai dari memahami tiga teknologi dasar.\n\n## 1. HTML — Struktur Website\n\nHTML adalah bahasa markup yang digunakan untuk menyusun struktur halaman web.\n\n## 2. CSS — Tampilan Website\n\nCSS digunakan untuk mengatur warna, ukuran, tata letak, dan tampilan halaman.\n\n## 3. JavaScript — Interaktivitas\n\nJavaScript memungkinkan website merespons interaksi pengguna.",
    category: "Web Development",
    pubDate: "2026-10-25T00:00:00.000Z",
    readingTime: 6,
    featured: true,
    draft: false,
    tags: ["HTML", "CSS", "JavaScript", "Beginner"],
    coverImage: "",
    metaTitle: "Memulai Perjalanan sebagai Web Developer — KataKode",
    metaDescription: "Panduan awal memahami web development dan teknologi dasar yang perlu dipelajari."
  },
  {
    id: "mengenal-linux-untuk-developer",
    title: "Mengenal Linux untuk Developer",
    slug: "mengenal-linux-untuk-developer",
    description: "Memahami Linux, cara kerjanya, dan alasan banyak developer memilihnya.",
    content: "Linux adalah keluarga sistem operasi yang menggunakan kernel Linux dan banyak digunakan pada server, komputer pribadi, serta berbagai perangkat lainnya.\n\n## Mengapa Linux Populer?\n\nLinux menawarkan fleksibilitas, ekosistem open source, dan berbagai tools yang mendukung pekerjaan developer.",
    category: "Linux",
    pubDate: "2026-10-25T00:00:00.000Z",
    readingTime: 5,
    featured: false,
    draft: false,
    tags: ["Linux", "Ubuntu", "Open Source"],
    coverImage: "",
    metaTitle: "Mengenal Linux untuk Developer — KataKode",
    metaDescription: "Memahami Linux, cara kerjanya, dan alasan banyak developer memilihnya."
  }
];

export async function getArticles(): Promise<Article[]> {
  try {
    const q = query(collection(db, "articles"), orderBy("pubDate", "desc"));
    const snap = await getDocs(q);
    if (snap.empty) {
      return initialArticles;
    }
    return snap.docs.map(doc => doc.data() as Article);
  } catch (error) {
    console.error("Error getting articles from Firestore:", error);
    return initialArticles;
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
    const foundInitial = initialArticles.find(a => a.slug === slug || a.id === slug);
    if (foundInitial) return foundInitial;

    return null;
  } catch (error) {
    console.error("Error getting article by slug:", error);
    return initialArticles.find(a => a.slug === slug || a.id === slug) || null;
  }
}

export async function getCategories(): Promise<Category[]> {
  try {
    const snap = await getDocs(collection(db, "categories"));
    if (snap.empty) {
      return topics.map(t => ({ id: t.slug, ...t, metaTitle: `${t.name} — KataKode`, metaDescription: t.description }));
    }
    return snap.docs.map(doc => doc.data() as Category);
  } catch (error) {
    console.error("Error getting categories:", error);
    return topics.map(t => ({ id: t.slug, ...t, metaTitle: `${t.name} — KataKode`, metaDescription: t.description }));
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
