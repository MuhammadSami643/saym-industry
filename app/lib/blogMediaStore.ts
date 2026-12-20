import path from 'node:path';
import { getSupabaseAdmin } from './supabase';
import { applyBrWatermark } from './watermark';

export const BLOG_MEDIA_BUCKET = 'blog-media';
export const MAX_BLOG_MEDIA_SIZE = 10 * 1024 * 1024; // 10 MB

export const BLOG_MEDIA_CATEGORIES = [
  'Factory',
  'Manufacturing Process',
  'CAD / Pattern Making',
  'Fabric Cutting',
  'Stitching',
  'Quality Control',
  'Packing & Export',
  'Sportswear',
  'Activewear',
  'Boxing Gear',
  'Hoodies & Streetwear',
  'Tracksuits',
  'Other',
] as const;

export type BlogMediaCategory = (typeof BLOG_MEDIA_CATEGORIES)[number];

export interface BlogMediaItem {
  id: string;
  file_name: string;
  storage_path: string;
  public_url: string;
  category: string;
  alt_text: string;
  caption: string;
  mime_type: string;
  file_size: number;
  created_at: string;
  updated_at: string;
}

export interface BlogMediaReference {
  id: string;
  slug: string;
  title: string;
  status: string;
}

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

export function normalizeCategory(raw?: string | null): string {
  const trimmed = (raw || '').trim();
  if ((BLOG_MEDIA_CATEGORIES as readonly string[]).includes(trimmed)) {
    return trimmed;
  }
  return 'Factory';
}

function slugifyCategory(category: string): string {
  return category
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'factory';
}

export async function listBlogMedia(params: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
}): Promise<{ items: BlogMediaItem[]; total: number; page: number; limit: number }> {
  const page = Math.max(1, params.page || 1);
  const limit = Math.min(48, Math.max(1, params.limit || 18));
  const offset = (page - 1) * limit;

  const db = getSupabaseAdmin();
  let query = db
    .from('blog_media')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false });

  if (params.category && params.category !== 'All') {
    query = query.eq('category', params.category);
  }

  const q = (params.search || '').trim();
  if (q) {
    const safeQ = q.replace(/[%_,()]/g, '');
    if (safeQ) {
      query = query.or(
        `file_name.ilike.%${safeQ}%,alt_text.ilike.%${safeQ}%,caption.ilike.%${safeQ}%`
      );
    }
  }

  const { data, error, count } = await query.range(offset, offset + limit - 1);
  if (error) {
    throw new Error(`[BlogMediaStore] Failed to list media: ${error.message}`);
  }

  return {
    items: (data || []) as BlogMediaItem[],
    total: count || 0,
    page,
    limit,
  };
}

export async function uploadBlogMediaFile(
  file: File,
  meta: { category?: string; altText?: string; caption?: string; watermark?: boolean }
): Promise<BlogMediaItem> {
  if (!file || typeof file.arrayBuffer !== 'function') {
    throw new Error('Invalid file payload.');
  }

  if (file.size <= 0) {
    throw new Error(`File "${file.name}" is empty.`);
  }

  if (file.size > MAX_BLOG_MEDIA_SIZE) {
    throw new Error(`File "${file.name}" exceeds the 10 MB maximum upload limit.`);
  }

  const ext = path.extname(file.name || '').toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new Error(`Unsupported file extension "${ext || 'unknown'}". Allowed: JPG, JPEG, PNG, WebP.`);
  }

  const mime = (file.type || '').toLowerCase();
  if (!ALLOWED_MIME_TYPES.has(mime)) {
    throw new Error(`Unsupported MIME type "${mime || 'unknown'}". Allowed: image/jpeg, image/png, image/webp.`);
  }

  const category = normalizeCategory(meta.category);
  const catFolder = slugifyCategory(category);
  const safeBase = path
    .basename(file.name || 'image', ext)
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 50) || 'image';

  const uniqueId = `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const uniqueFileName = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${safeBase}${ext}`;
  const storagePath = `${catFolder}/${uniqueFileName}`;

  const db = getSupabaseAdmin();
  const bytes = await file.arrayBuffer();
  let buffer: Buffer = Buffer.from(bytes);

  if (meta.watermark !== false) {
    try {
      const wm = await applyBrWatermark(buffer, ext);
      buffer = wm.buffer;
    } catch (wmErr) {
      console.error('[BlogMediaStore] BR watermark failed, uploading original:', wmErr);
    }
  }

  const { error: uploadErr } = await db.storage
    .from(BLOG_MEDIA_BUCKET)
    .upload(storagePath, buffer, {
      contentType: mime,
      upsert: false,
    });

  if (uploadErr) {
    throw new Error(`[BlogMediaStore] Storage upload failed: ${uploadErr.message}`);
  }

  const { data: pubData } = db.storage.from(BLOG_MEDIA_BUCKET).getPublicUrl(storagePath);
  const publicUrl = pubData?.publicUrl;

  if (!publicUrl) {
    await db.storage.from(BLOG_MEDIA_BUCKET).remove([storagePath]).catch(() => {});
    throw new Error('[BlogMediaStore] Failed to resolve public URL after upload.');
  }

  const now = new Date().toISOString();
  const record = {
    id: uniqueId,
    file_name: file.name || uniqueFileName,
    storage_path: storagePath,
    public_url: publicUrl,
    category,
    alt_text: (meta.altText || '').trim(),
    caption: (meta.caption || '').trim(),
    mime_type: mime,
    file_size: buffer.length,
    created_at: now,
    updated_at: now,
  };

  const { data: inserted, error: dbErr } = await db
    .from('blog_media')
    .insert([record])
    .select('*')
    .single();

  if (dbErr || !inserted) {
    // Roll back Storage object so no orphaned file remains
    await db.storage.from(BLOG_MEDIA_BUCKET).remove([storagePath]).catch(() => {});
    throw new Error(`[BlogMediaStore] Metadata insert failed: ${dbErr?.message || 'No row returned'}`);
  }

  return inserted as BlogMediaItem;
}

export async function updateBlogMediaMetadata(
  id: string,
  updates: { alt_text?: string; caption?: string; category?: string }
): Promise<BlogMediaItem | null> {
  const db = getSupabaseAdmin();
  const dbUpdates: Record<string, string> = {
    updated_at: new Date().toISOString(),
  };

  if (updates.alt_text !== undefined) dbUpdates.alt_text = updates.alt_text.trim();
  if (updates.caption !== undefined) dbUpdates.caption = updates.caption.trim();
  if (updates.category !== undefined) dbUpdates.category = normalizeCategory(updates.category);

  const { data, error } = await db
    .from('blog_media')
    .update(dbUpdates)
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) {
    throw new Error(`[BlogMediaStore] Failed to update media "${id}": ${error.message}`);
  }

  return (data as BlogMediaItem) || null;
}

export async function findBlogMediaReferences(
  publicUrl: string,
  storagePath: string
): Promise<BlogMediaReference[]> {
  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from('blogs')
    .select('id, slug, title, status, image, og_image, twitter_image, content_html, content');

  if (error) {
    throw new Error(`[BlogMediaStore] Failed checking blog references: ${error.message}`);
  }

  const refs: BlogMediaReference[] = [];
  for (const row of data || []) {
    const haystack = [
      row.image || '',
      row.og_image || '',
      row.twitter_image || '',
      row.content_html || '',
      JSON.stringify(row.content || []),
    ].join('\n');

    if (haystack.includes(publicUrl) || haystack.includes(storagePath)) {
      refs.push({
        id: row.id,
        slug: row.slug,
        title: row.title,
        status: row.status || 'draft',
      });
    }
  }

  return refs;
}

export async function deleteBlogMediaById(
  id: string,
  force = false
): Promise<{ deleted: boolean; blocked?: boolean; references?: BlogMediaReference[] }> {
  const db = getSupabaseAdmin();
  const { data: item, error: readErr } = await db
    .from('blog_media')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (readErr) {
    throw new Error(`[BlogMediaStore] Failed looking up media "${id}": ${readErr.message}`);
  }

  if (!item) {
    return { deleted: false };
  }

  const references = await findBlogMediaReferences(item.public_url, item.storage_path);

  if (!force && references.length > 0) {
    return {
      deleted: false,
      blocked: true,
      references,
    };
  }

  const { error: storageErr } = await db.storage
    .from(BLOG_MEDIA_BUCKET)
    .remove([item.storage_path]);

  if (storageErr) {
    throw new Error(`[BlogMediaStore] Storage delete failed: ${storageErr.message}`);
  }

  const { error: delErr } = await db
    .from('blog_media')
    .delete()
    .eq('id', id);

  if (delErr) {
    throw new Error(`[BlogMediaStore] Metadata delete failed: ${delErr.message}`);
  }

  return { deleted: true, references };
}
