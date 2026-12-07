import { getSupabaseAdmin } from './supabase';
import type { BlogPost } from './blogs';

function mapDbRowToBlogPost(row: any): BlogPost {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category || 'Activewear Manufacturing',
    date:
      row.date ||
      new Date(row.created_at || Date.now()).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
    readTime: row.read_time || row.readTime || '6 min read',
    author: row.author || 'Bin Rasool Technical Team',
    image: row.image || '/images/blog/how-to-start-a-private-label-activewear-brand-2026.jpg',
    excerpt: row.excerpt || '',
    content: Array.isArray(row.content) ? row.content : [row.excerpt || ''],
    tags: Array.isArray(row.tags) ? row.tags : ['Manufacturing', 'Sialkot'],
    relatedSlugs: Array.isArray(row.related_slugs) ? row.related_slugs : [],
    status: row.status === 'published' ? 'published' : 'draft',
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function isMissingRelatedSlugsColumn(errorMessage?: string): boolean {
  return Boolean(errorMessage && errorMessage.includes('related_slugs'));
}

export async function getAllBlogs(): Promise<BlogPost[]> {
  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from('blogs')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`[BlogsStore] Failed to fetch blogs from Supabase: ${error.message}`);
  }

  return (data || []).map(mapDbRowToBlogPost);
}

export async function getPublishedBlogs(): Promise<BlogPost[]> {
  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from('blogs')
    .select('*')
    .eq('status', 'published')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`[BlogsStore] Failed to fetch published blogs from Supabase: ${error.message}`);
  }

  return (data || []).map(mapDbRowToBlogPost);
}

export async function getBlogBySlug(slug: string, includeDrafts = false): Promise<BlogPost | undefined> {
  const db = getSupabaseAdmin();
  let query = db.from('blogs').select('*').eq('slug', slug);
  if (!includeDrafts) {
    query = query.eq('status', 'published');
  }

  const { data, error } = await query.maybeSingle();
  if (error) {
    throw new Error(`[BlogsStore] Failed to fetch blog "${slug}": ${error.message}`);
  }

  return data ? mapDbRowToBlogPost(data) : undefined;
}

async function resolveBlogId(idOrSlug: string): Promise<string | null> {
  const db = getSupabaseAdmin();

  const { data: byId, error: byIdErr } = await db
    .from('blogs')
    .select('id')
    .eq('id', idOrSlug)
    .maybeSingle();
  if (byIdErr) {
    throw new Error(`[BlogsStore] Failed looking up blog "${idOrSlug}": ${byIdErr.message}`);
  }
  if (byId?.id) return byId.id;

  const { data: bySlug, error: bySlugErr } = await db
    .from('blogs')
    .select('id')
    .eq('slug', idOrSlug)
    .maybeSingle();
  if (bySlugErr) {
    throw new Error(`[BlogsStore] Failed looking up blog slug "${idOrSlug}": ${bySlugErr.message}`);
  }
  return bySlug?.id || null;
}

export async function createBlog(post: Partial<BlogPost>): Promise<BlogPost> {
  const db = getSupabaseAdmin();
  const id = `blog-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const now = new Date().toISOString();

  const slug =
    post.slug?.trim() ||
    (post.title
      ? post.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')
      : `post-${Date.now()}`);

  const baseRow: Record<string, any> = {
    id,
    slug,
    title: (post.title || 'Untitled Article').trim(),
    category: post.category?.trim() || 'Activewear Manufacturing',
    date:
      post.date ||
      new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
    read_time: post.readTime || '6 min read',
    author: post.author?.trim() || 'Bin Rasool Technical Team',
    image:
      post.image?.trim() ||
      '/images/blog/how-to-start-a-private-label-activewear-brand-2026.jpg',
    excerpt: post.excerpt?.trim() || '',
    content: Array.isArray(post.content) ? post.content : [post.excerpt || ''],
    tags: Array.isArray(post.tags) ? post.tags : ['Manufacturing', 'Sialkot'],
    related_slugs: Array.isArray(post.relatedSlugs) ? post.relatedSlugs : [],
    status: post.status === 'published' ? 'published' : 'draft',
    created_at: now,
    updated_at: now,
  };

  let { data, error } = await db.from('blogs').insert([baseRow]).select().single();

  if (error && isMissingRelatedSlugsColumn(error.message)) {
    console.warn('[BlogsStore] Column related_slugs missing yet; retrying insert without related_slugs. Run scripts/supabase_migration.sql.');
    const fallbackRow = { ...baseRow };
    delete fallbackRow.related_slugs;
    ({ data, error } = await db.from('blogs').insert([fallbackRow]).select().single());
  }

  if (error || !data) {
    throw new Error(`[BlogsStore] Supabase insert failed: ${error?.message || 'No row returned'}`);
  }

  return mapDbRowToBlogPost(data);
}

export async function updateBlog(idOrSlug: string, updates: Partial<BlogPost>): Promise<BlogPost | null> {
  const targetId = await resolveBlogId(idOrSlug);
  if (!targetId) return null;

  const db = getSupabaseAdmin();
  const dbUpdates: Record<string, any> = { updated_at: new Date().toISOString() };
  if (updates.title !== undefined) dbUpdates.title = updates.title.trim();
  if (updates.slug !== undefined) dbUpdates.slug = updates.slug.trim();
  if (updates.status !== undefined) dbUpdates.status = updates.status === 'published' ? 'published' : 'draft';
  if (updates.content !== undefined) dbUpdates.content = updates.content;
  if (updates.excerpt !== undefined) dbUpdates.excerpt = updates.excerpt;
  if (updates.image !== undefined) dbUpdates.image = updates.image;
  if (updates.tags !== undefined) dbUpdates.tags = updates.tags;
  if (updates.relatedSlugs !== undefined) dbUpdates.related_slugs = updates.relatedSlugs;
  if (updates.category !== undefined) dbUpdates.category = updates.category;
  if (updates.readTime !== undefined) dbUpdates.read_time = updates.readTime;
  if (updates.author !== undefined) dbUpdates.author = updates.author;
  if (updates.date !== undefined) dbUpdates.date = updates.date;

  let { data, error } = await db
    .from('blogs')
    .update(dbUpdates)
    .eq('id', targetId)
    .select()
    .maybeSingle();

  if (error && isMissingRelatedSlugsColumn(error.message)) {
    console.warn('[BlogsStore] Column related_slugs missing yet; retrying update without related_slugs. Run scripts/supabase_migration.sql.');
    const fallbackUpdates = { ...dbUpdates };
    delete fallbackUpdates.related_slugs;
    ({ data, error } = await db
      .from('blogs')
      .update(fallbackUpdates)
      .eq('id', targetId)
      .select()
      .maybeSingle());
  }

  if (error) {
    throw new Error(`[BlogsStore] Supabase update failed: ${error.message}`);
  }

  return data ? mapDbRowToBlogPost(data) : null;
}

export async function deleteBlog(idOrSlug: string): Promise<boolean> {
  const targetId = await resolveBlogId(idOrSlug);
  if (!targetId) return false;

  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from('blogs')
    .delete()
    .eq('id', targetId)
    .select('id');

  if (error) {
    throw new Error(`[BlogsStore] Supabase delete failed: ${error.message}`);
  }

  return Boolean(data && data.length > 0);
}
