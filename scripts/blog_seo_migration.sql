-- ============================================================================
-- Bin Rasool Enterprises - Blog Management, Media Library & SEO Migration
-- Safe, idempotent migration (preserves all existing blogs & content)
-- Run in Supabase Dashboard -> SQL Editor
-- ============================================================================

BEGIN;

-- 1. Extend public.blogs with rich HTML content, featured image metadata, and SEO fields
ALTER TABLE IF EXISTS public.blogs
  ADD COLUMN IF NOT EXISTS content_html text,
  ADD COLUMN IF NOT EXISTS featured_image_alt text DEFAULT '',
  ADD COLUMN IF NOT EXISTS featured_image_caption text DEFAULT '',
  ADD COLUMN IF NOT EXISTS seo_title text DEFAULT '',
  ADD COLUMN IF NOT EXISTS meta_description text DEFAULT '',
  ADD COLUMN IF NOT EXISTS focus_keyword text DEFAULT '',
  ADD COLUMN IF NOT EXISTS secondary_keywords jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(secondary_keywords) = 'array'),
  ADD COLUMN IF NOT EXISTS search_intent text DEFAULT 'Commercial / B2B',
  ADD COLUMN IF NOT EXISTS canonical_url text DEFAULT '',
  ADD COLUMN IF NOT EXISTS og_title text DEFAULT '',
  ADD COLUMN IF NOT EXISTS og_description text DEFAULT '',
  ADD COLUMN IF NOT EXISTS og_image text DEFAULT '',
  ADD COLUMN IF NOT EXISTS twitter_image text DEFAULT '',
  ADD COLUMN IF NOT EXISTS robots_index boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS robots_follow boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS faqs jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(faqs) = 'array');

-- 2. Create public.blog_media table for Media Library metadata
CREATE TABLE IF NOT EXISTS public.blog_media (
  id text PRIMARY KEY,
  file_name text NOT NULL,
  storage_path text NOT NULL UNIQUE,
  public_url text NOT NULL,
  category text NOT NULL DEFAULT 'Factory',
  alt_text text NOT NULL DEFAULT '',
  caption text NOT NULL DEFAULT '',
  mime_type text NOT NULL,
  file_size integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_blog_media_category_created_at
  ON public.blog_media (category, created_at DESC);

ALTER TABLE public.blog_media ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read blog_media" ON public.blog_media;
CREATE POLICY "Public read blog_media"
  ON public.blog_media FOR SELECT
  TO anon, authenticated
  USING (true);

-- 3. Create public.blog_redirects table for permanent 301/308 slug redirects
CREATE TABLE IF NOT EXISTS public.blog_redirects (
  id serial PRIMARY KEY,
  old_slug text NOT NULL UNIQUE,
  new_slug text NOT NULL,
  blog_id text NOT NULL REFERENCES public.blogs(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_blog_redirects_new_slug
  ON public.blog_redirects (new_slug);

CREATE INDEX IF NOT EXISTS idx_blog_redirects_blog_id
  ON public.blog_redirects (blog_id);

ALTER TABLE public.blog_redirects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read blog_redirects" ON public.blog_redirects;
CREATE POLICY "Public read blog_redirects"
  ON public.blog_redirects FOR SELECT
  TO anon, authenticated
  USING (true);

COMMIT;
