-- ============================================================================
-- Bin Rasool Enterprises - Complete Supabase Schema, Indexes & RLS Migration
-- Safe, idempotent migration script (run in Supabase SQL Editor)
-- ============================================================================

BEGIN;

-- 1. Ensure blogs table has related_slugs and proper indexes
ALTER TABLE IF EXISTS public.blogs
  ADD COLUMN IF NOT EXISTS related_slugs jsonb NOT NULL DEFAULT '[]'::jsonb;

CREATE UNIQUE INDEX IF NOT EXISTS idx_blogs_slug_unique
  ON public.blogs (slug);

CREATE INDEX IF NOT EXISTS idx_blogs_status_created_at
  ON public.blogs (status, created_at DESC);

-- 2. Ensure products table has a server-side default ID and category/date index
ALTER TABLE IF EXISTS public.products
  ALTER COLUMN id SET DEFAULT ('prod-' || floor(extract(epoch from now()) * 1000)::bigint::text || '-' || substr(md5(random()::text), 1, 4));

CREATE INDEX IF NOT EXISTS idx_products_category_created_at
  ON public.products (category, created_at DESC);

-- 3. Ensure inquiries indexes for admin queue filtering
CREATE INDEX IF NOT EXISTS idx_inquiries_status_created_at
  ON public.inquiries (status, created_at DESC);

-- 4. Ensure production_orders indexes
CREATE INDEX IF NOT EXISTS idx_production_orders_updated_at
  ON public.production_orders (updated_at DESC);

-- 5. Ensure visitor_sessions indexes
CREATE INDEX IF NOT EXISTS idx_visitor_sessions_timestamp
  ON public.visitor_sessions (timestamp DESC);

-- 6. Create buyers table for Buyer CRM persistence
CREATE TABLE IF NOT EXISTS public.buyers (
  id text PRIMARY KEY DEFAULT ('BRE-B-' || floor(extract(epoch from now()) * 1000)::bigint::text),
  name text NOT NULL,
  company text NOT NULL,
  email text,
  phone text,
  country text DEFAULT 'United States',
  tier text NOT NULL DEFAULT 'Wholesale Buyer',
  rfq_count integer NOT NULL DEFAULT 1,
  est_volume text DEFAULT '$12,000 USD',
  category text DEFAULT 'Streetwear & Hoodies',
  last_contact text DEFAULT 'Just now',
  notes text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_buyers_tier_created_at
  ON public.buyers (tier, created_at DESC);

-- ============================================================================
-- 7. Row Level Security (RLS) Policies (Zero Global Disables)
-- Public (`anon` / `authenticated`) gets least-privilege read/submit access.
-- All admin CRUD uses server-side `SUPABASE_SERVICE_ROLE_KEY`, which
-- bypasses RLS securely and is NEVER exposed to client JavaScript.
-- ============================================================================

-- Enable RLS across all 8 tables
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blogs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.production_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visitor_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buyers ENABLE ROW LEVEL SECURITY;

-- Drop overly permissive legacy policies if present
DROP POLICY IF EXISTS "Allow all on blogs" ON public.blogs;
DROP POLICY IF EXISTS "Allow all on products" ON public.products;
DROP POLICY IF EXISTS "Allow all on inquiries" ON public.inquiries;
DROP POLICY IF EXISTS "Allow all on faqs" ON public.faqs;
DROP POLICY IF EXISTS "Allow all on site_media" ON public.site_media;
DROP POLICY IF EXISTS "Allow all on visitor_sessions" ON public.visitor_sessions;
DROP POLICY IF EXISTS "Allow all on production_orders" ON public.production_orders;
DROP POLICY IF EXISTS "Allow all on buyers" ON public.buyers;

-- PRODUCTS: public read only; writes via server service_role
DROP POLICY IF EXISTS "Public read products" ON public.products;
CREATE POLICY "Public read products"
  ON public.products FOR SELECT
  TO anon, authenticated
  USING (true);

-- BLOGS: public read published only; drafts & writes via server service_role
DROP POLICY IF EXISTS "Public read published blogs" ON public.blogs;
CREATE POLICY "Public read published blogs"
  ON public.blogs FOR SELECT
  TO anon, authenticated
  USING (status = 'published');

-- FAQS: public read only; writes via server service_role
DROP POLICY IF EXISTS "Public read faqs" ON public.faqs;
CREATE POLICY "Public read faqs"
  ON public.faqs FOR SELECT
  TO anon, authenticated
  USING (true);

-- SITE_MEDIA: public read only; writes via server service_role
DROP POLICY IF EXISTS "Public read site_media" ON public.site_media;
CREATE POLICY "Public read site_media"
  ON public.site_media FOR SELECT
  TO anon, authenticated
  USING (true);

-- INQUIRIES: public contact form INSERT only; admin read/update/delete via service_role
DROP POLICY IF EXISTS "Public insert inquiries" ON public.inquiries;
CREATE POLICY "Public insert inquiries"
  ON public.inquiries FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- PRODUCTION_ORDERS: read/write via server service_role (track-order uses server API)
-- VISITOR_SESSIONS: read/write via server service_role (analytics/track uses server API)
-- BUYERS: read/write strictly via server service_role

COMMIT;
