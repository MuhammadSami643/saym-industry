export interface BlogPost {
  id?: string;
  slug: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  author: string;
  image: string;
  excerpt: string;
  content: string[];
  tags: string[];
  relatedSlugs?: string[];
  status?: 'published' | 'draft';
  created_at?: string;
  updated_at?: string;
}
