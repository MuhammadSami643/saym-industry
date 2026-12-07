import { getSupabaseAdmin } from './supabase';
import type { BlogPost } from './blogs';
import { sanitizeBlogHtml } from './sanitizeBlogHtml';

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
    contentHtml: typeof row.content_html === 'string' ? row.content_html : undefined,
    featuredImageAlt: typeof row.featured_image_alt === 'string' ? row.featured_image_alt : '',
    featuredImageCaption: typeof row.featured_image_caption === 'string' ? row.featured_image_caption : '',
    tags: Array.isArray(row.tags) ? row.tags : ['Manufacturing', 'Sialkot'],
    relatedSlugs: Array.isArray(row.related_slugs) ? row.related_slugs : [],
    seoTitle: typeof row.seo_title === 'string' ? row.seo_title : '',
    metaDescription: typeof row.meta_description === 'string' ? row.meta_description : '',
    focusKeyword: typeof row.focus_keyword === 'string' ? row.focus_keyword : '',
    secondaryKeywords: Array.isArray(row.secondary_keywords) ? row.secondary_keywords : [],
    searchIntent: typeof row.search_intent === 'string' ? row.search_intent : 'Commercial / B2B',
    canonicalUrl: typeof row.canonical_url === 'string' ? row.canonical_url : '',
    ogTitle: typeof row.og_title === 'string' ? row.og_title : '',
    ogDescription: typeof row.og_description === 'string' ? row.og_description : '',
    ogImage: typeof row.og_image === 'string' ? row.og_image : '',
    twitterImage: typeof row.twitter_image === 'string' ? row.twitter_image : '',
    robotsIndex: typeof row.robots_index === 'boolean' ? row.robots_index : true,
    robotsFollow: typeof row.robots_follow === 'boolean' ? row.robots_follow : true,
    faqs: Array.isArray(row.faqs) ? row.faqs : [],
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
    content_html: post.contentHtml ? sanitizeBlogHtml(post.contentHtml) : null,
    featured_image_alt: (post.featuredImageAlt || '').trim(),
    featured_image_caption: (post.featuredImageCaption || '').trim(),
    tags: Array.isArray(post.tags) ? post.tags : ['Manufacturing', 'Sialkot'],
    related_slugs: Array.isArray(post.relatedSlugs) ? post.relatedSlugs : [],
    seo_title: (post.seoTitle || '').trim(),
    meta_description: (post.metaDescription || '').trim(),
    focus_keyword: (post.focusKeyword || '').trim(),
    secondary_keywords: Array.isArray(post.secondaryKeywords)
      ? post.secondaryKeywords.map((k) => String(k).trim()).filter(Boolean)
      : [],
    search_intent: (post.searchIntent || 'Commercial / B2B').trim(),
    canonical_url: (post.canonicalUrl || '').trim(),
    og_title: (post.ogTitle || '').trim(),
    og_description: (post.ogDescription || '').trim(),
    og_image: (post.ogImage || '').trim(),
    twitter_image: (post.twitterImage || '').trim(),
    robots_index: typeof post.robotsIndex === 'boolean' ? post.robotsIndex : true,
    robots_follow: typeof post.robotsFollow === 'boolean' ? post.robotsFollow : true,
    faqs: Array.isArray(post.faqs)
      ? post.faqs
          .map((f) => ({ question: String(f.question || '').trim(), answer: String(f.answer || '').trim() }))
          .filter((f) => f.question && f.answer)
      : [],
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

export async function getRedirectTargetSlug(oldSlug: string): Promise<string | null> {
  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from('blog_redirects')
    .select('new_slug')
    .eq('old_slug', oldSlug)
    .maybeSingle();

  if (error || !data?.new_slug || data.new_slug === oldSlug) {
    return null;
  }

  return data.new_slug;
}

export async function updateBlog(idOrSlug: string, updates: Partial<BlogPost>): Promise<BlogPost | null> {
  const targetId = await resolveBlogId(idOrSlug);
  if (!targetId) return null;

  const db = getSupabaseAdmin();
  const { data: existingRow } = await db
    .from('blogs')
    .select('slug')
    .eq('id', targetId)
    .maybeSingle();
  const previousSlug = existingRow?.slug;
  const dbUpdates: Record<string, any> = { updated_at: new Date().toISOString() };
  if (updates.title !== undefined) dbUpdates.title = updates.title.trim();
  if (updates.slug !== undefined) dbUpdates.slug = updates.slug.trim();
  if (updates.status !== undefined) dbUpdates.status = updates.status === 'published' ? 'published' : 'draft';
  if (updates.content !== undefined) dbUpdates.content = updates.content;
  if (updates.contentHtml !== undefined) dbUpdates.content_html = sanitizeBlogHtml(updates.contentHtml);
  if (updates.featuredImageAlt !== undefined) dbUpdates.featured_image_alt = updates.featuredImageAlt.trim();
  if (updates.featuredImageCaption !== undefined) dbUpdates.featured_image_caption = updates.featuredImageCaption.trim();
  if (updates.excerpt !== undefined) dbUpdates.excerpt = updates.excerpt;
  if (updates.image !== undefined) dbUpdates.image = updates.image;
  if (updates.tags !== undefined) dbUpdates.tags = updates.tags;
  if (updates.relatedSlugs !== undefined) dbUpdates.related_slugs = updates.relatedSlugs;
  if (updates.seoTitle !== undefined) dbUpdates.seo_title = updates.seoTitle.trim();
  if (updates.metaDescription !== undefined) dbUpdates.meta_description = updates.metaDescription.trim();
  if (updates.focusKeyword !== undefined) dbUpdates.focus_keyword = updates.focusKeyword.trim();
  if (updates.secondaryKeywords !== undefined) {
    dbUpdates.secondary_keywords = Array.isArray(updates.secondaryKeywords)
      ? updates.secondaryKeywords.map((k) => String(k).trim()).filter(Boolean)
      : [];
  }
  if (updates.searchIntent !== undefined) dbUpdates.search_intent = updates.searchIntent.trim();
  if (updates.canonicalUrl !== undefined) dbUpdates.canonical_url = updates.canonicalUrl.trim();
  if (updates.ogTitle !== undefined) dbUpdates.og_title = updates.ogTitle.trim();
  if (updates.ogDescription !== undefined) dbUpdates.og_description = updates.ogDescription.trim();
  if (updates.ogImage !== undefined) dbUpdates.og_image = updates.ogImage.trim();
  if (updates.twitterImage !== undefined) dbUpdates.twitter_image = updates.twitterImage.trim();
  if (updates.robotsIndex !== undefined) dbUpdates.robots_index = Boolean(updates.robotsIndex);
  if (updates.robotsFollow !== undefined) dbUpdates.robots_follow = Boolean(updates.robotsFollow);
  if (updates.faqs !== undefined) {
    dbUpdates.faqs = Array.isArray(updates.faqs)
      ? updates.faqs
          .map((f) => ({ question: String(f.question || '').trim(), answer: String(f.answer || '').trim() }))
          .filter((f) => f.question && f.answer)
      : [];
  }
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

  // Record permanent slug redirect if slug changed
  if (data && updates.slug && previousSlug && updates.slug.trim() !== previousSlug) {
    const nextSlug = updates.slug.trim();
    try {
      await db.from('blog_redirects').delete().eq('old_slug', nextSlug);
      await db.from('blog_redirects').update({ new_slug: nextSlug }).eq('new_slug', previousSlug);
      await db.from('blog_redirects').upsert(
        { old_slug: previousSlug, new_slug: nextSlug, blog_id: targetId },
        { onConflict: 'old_slug' }
      );
    } catch (redirErr) {
      console.warn('[BlogsStore] Slug redirect warning:', redirErr);
    }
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
