export interface Post {
  slug: string;
  title: string;
  description: string;
  author: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  content: string;
  keywords?: string;
  image: string;
  datePublished: string;
  dateModified: string;
  category: string;
}