import fs from 'fs';
import path from 'path';
import { supabase, isSupabaseConfigured } from './supabase';
import { BlogPost } from './blogs';

const DATA_DIR = path.join(process.cwd(), 'data');
const BLOGS_FILE = path.join(DATA_DIR, 'blogs.json');

function ensureFileExists() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(BLOGS_FILE)) {
      fs.writeFileSync(BLOGS_FILE, JSON.stringify([], null, 2), 'utf-8');
    }
  } catch (err) {
    console.error('[BlogsStore] Error ensuring blogs file exists:', err);
  }
}

function mapDbRowToBlogPost(row: any): BlogPost {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category || 'Activewear Manufacturing',
    date: row.date || new Date(row.created_at || Date.now()).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    readTime: row.read_time || row.readTime || '6 min read',
    author: row.author || 'Bin Rasool Technical Team',
    image: row.image || '/images/blog/how-to-start-a-private-label-activewear-brand-2026.jpg',
    excerpt: row.excerpt || '',
    content: Array.isArray(row.content) ? row.content : [row.excerpt || ''],
    tags: Array.isArray(row.tags) ? row.tags : ['Manufacturing', 'Sialkot'],
    status: row.status === 'published' ? 'published' : 'draft',
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export async function getAllBlogs(): Promise<BlogPost[]> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('blogs')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && Array.isArray(data) && data.length > 0) {
        return data.map(mapDbRowToBlogPost);
      }
      if (error) {
        console.error('[BlogsStore] Supabase getAllBlogs error:', error.message);
      }
    } catch (err) {
      console.error('[BlogsStore] Supabase getAllBlogs exception:', err);
    }
  }

  try {
    if (!fs.existsSync(BLOGS_FILE)) return [];
    const raw = fs.readFileSync(BLOGS_FILE, 'utf-8');
    const items: BlogPost[] = JSON.parse(raw || '[]');
    return items.sort((a, b) => new Date(b.created_at || b.date).getTime() - new Date(a.created_at || a.date).getTime());
  } catch (err) {
    console.error('[BlogsStore] Error reading blogs.json:', err);
    return [];
  }
}

export async function getPublishedBlogs(): Promise<BlogPost[]> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('blogs')
        .select('*')
        .eq('status', 'published')
        .order('created_at', { ascending: false });

      if (!error && Array.isArray(data) && data.length > 0) {
        return data.map(mapDbRowToBlogPost);
      }
      if (error) {
        console.error('[BlogsStore] Supabase getPublishedBlogs error:', error.message);
      }
    } catch (err) {
      console.error('[BlogsStore] Supabase getPublishedBlogs exception:', err);
    }
  }

  const all = await getAllBlogs();
  return all.filter((b) => b.status === 'published');
}

export async function getBlogBySlug(slug: string): Promise<BlogPost | undefined> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('blogs')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();

      if (!error && data) {
        return mapDbRowToBlogPost(data);
      }
    } catch (err) {
      console.error('[BlogsStore] Supabase getBlogBySlug exception:', err);
    }
  }

  const all = await getAllBlogs();
  return all.find((b) => b.slug === slug);
}

export async function createBlog(post: Partial<BlogPost>): Promise<BlogPost> {
  const id = `blog-${Date.now()}`;
  const now = new Date().toISOString();

  const newPost: BlogPost = {
    id,
    slug: post.slug || (post.title ? post.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : `post-${Date.now()}`),
    title: post.title || 'Untitled Article',
    category: post.category || 'Activewear Manufacturing',
    date: post.date || new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    readTime: post.readTime || '6 min read',
    author: post.author || 'Bin Rasool Technical Team',
    image: post.image || '/images/blog/how-to-start-a-private-label-activewear-brand-2026.jpg',
    excerpt: post.excerpt || '',
    content: Array.isArray(post.content) ? post.content : [post.excerpt || ''],
    tags: Array.isArray(post.tags) ? post.tags : ['Manufacturing', 'Sialkot'],
    status: post.status || 'draft',
    created_at: now,
    updated_at: now,
  };

  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('blogs')
      .insert([{
        id: newPost.id,
        slug: newPost.slug,
        title: newPost.title,
        category: newPost.category,
        date: newPost.date,
        read_time: newPost.readTime,
        author: newPost.author,
        image: newPost.image,
        excerpt: newPost.excerpt,
        content: newPost.content,
        tags: newPost.tags,
        status: newPost.status,
        created_at: newPost.created_at,
        updated_at: newPost.updated_at,
      }])
      .select()
      .single();

    if (error) {
      throw new Error(`Supabase insert failed: ${error.message}`);
    }
    return data ? mapDbRowToBlogPost(data) : newPost;
  }

  ensureFileExists();
  const all = await getAllBlogs();
  all.unshift(newPost);
  fs.writeFileSync(BLOGS_FILE, JSON.stringify(all, null, 2), 'utf-8');
  return newPost;
}

export async function updateBlog(idOrSlug: string, updates: Partial<BlogPost>): Promise<BlogPost | null> {
  const now = new Date().toISOString();

  if (isSupabaseConfigured) {
    const dbUpdates: Record<string, any> = { updated_at: now };
    if (updates.title !== undefined) dbUpdates.title = updates.title;
    if (updates.slug !== undefined) dbUpdates.slug = updates.slug;
    if (updates.status !== undefined) dbUpdates.status = updates.status;
    if (updates.content !== undefined) dbUpdates.content = updates.content;
    if (updates.excerpt !== undefined) dbUpdates.excerpt = updates.excerpt;
    if (updates.image !== undefined) dbUpdates.image = updates.image;
    if (updates.tags !== undefined) dbUpdates.tags = updates.tags;
    if (updates.category !== undefined) dbUpdates.category = updates.category;
    if (updates.readTime !== undefined) dbUpdates.read_time = updates.readTime;
    if (updates.author !== undefined) dbUpdates.author = updates.author;

    const { data, error } = await supabase
      .from('blogs')
      .update(dbUpdates)
      .or(`id.eq.${idOrSlug},slug.eq.${idOrSlug}`)
      .select()
      .maybeSingle();

    if (error) {
      throw new Error(`Supabase update failed: ${error.message}`);
    }
    return data ? mapDbRowToBlogPost(data) : null;
  }

  ensureFileExists();
  const all = await getAllBlogs();
  const index = all.findIndex((b) => b.id === idOrSlug || b.slug === idOrSlug);
  if (index === -1) return null;

  const updated: BlogPost = { ...all[index], ...updates, updated_at: now };
  all[index] = updated;
  fs.writeFileSync(BLOGS_FILE, JSON.stringify(all, null, 2), 'utf-8');
  return updated;
}

export async function deleteBlog(idOrSlug: string): Promise<boolean> {
  if (isSupabaseConfigured) {
    const { error } = await supabase
      .from('blogs')
      .delete()
      .or(`id.eq.${idOrSlug},slug.eq.${idOrSlug}`);

    if (error) {
      throw new Error(`Supabase delete failed: ${error.message}`);
    }
    return true;
  }

  ensureFileExists();
  const all = await getAllBlogs();
  const filtered = all.filter((b) => b.id !== idOrSlug && b.slug !== idOrSlug);
  if (filtered.length === all.length) return false;

  fs.writeFileSync(BLOGS_FILE, JSON.stringify(filtered, null, 2), 'utf-8');
  return true;
}
