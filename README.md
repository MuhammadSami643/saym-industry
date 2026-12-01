# Bin Rasool Enterprises — B2B OEM/ODM Apparel Manufacturing Platform

Official web platform, B2B product catalog, regional export hubs, and Director Command Center (Admin Panel) for **Bin Rasool Enterprises (Pvt) Ltd**, Sialkot, Pakistan.

---

## 1. Tech Stack
- **Framework:** Next.js 16 (App Router, TypeScript)
- **Database:** Supabase (PostgreSQL + Row Level Security)
- **Styling:** Custom CSS (`app/index.css`) + responsive mobile-first design
- **Image Processing:** `sharp` (favicon & catalog optimization)
- **Deployment:** Dual Git remotes (`origin` + `production` / Vercel)

---

## 2. Core Website Routes

### Main Pages
- `/` — Homepage (Hero Slider, Trust Grid, Category Showcase, Featured Products)
- `/about-us` — Factory overview, ethical standards & export infrastructure
- `/manufacturing-process` — CAD pattern drafting, laser cutting, 4-needle flatlock & AQL 2.5 QC
- `/private-label-manufacturing` — Custom woven labels, hang tags, EVA polybags & 13 regional markets
- `/product-catalog` — 117+ OEM/ODM products across all divisions
- `/order-sample` — Physical proto-sample ordering (7–10 days DHL Express)
- `/track-order` — Live production milestone tracker
- `/linesheet` — Official 2026 B2B Line Sheet & PDF catalog download
- `/blog` — B2B Technical Manufacturing Guides & Insights
- `/contact-us` — Direct factory quote & tech pack submission

### Product Category Divisions
- `/fitness-wear-manufacturer`
- `/sportswear-manufacturer`
- `/hoodies-manufacturer`
- `/streetwear-manufacturer`
- `/jeans-manufacturer`
- `/tracksuits-manufacturer`
- `/boxing-gear-manufacturer`
- `/boxing-wear-manufacturer`
- `/mma-gear`
- `/compression-wear`

### Regional Export Hubs (13 Markets)
Dynamic `[slug]` route powered by `app/lib/regionalMarketData.ts`:
- `activewear-manufacturer-for-startups`
- `private-label-activewear-manufacturer-usa`
- `private-label-activewear-manufacturer-uk`
- `private-label-activewear-manufacturer-europe`
- `private-label-activewear-manufacturer-germany`
- `private-label-activewear-manufacturer-france`
- `private-label-activewear-manufacturer-netherlands`
- `private-label-activewear-manufacturer-italy`
- `private-label-activewear-manufacturer-spain`
- `private-label-activewear-manufacturer-australia`
- `private-label-activewear-manufacturer-new-zealand`
- `private-label-activewear-manufacturer-south-africa`

---

## 3. Supabase Database Architecture (7 Tables)
All dynamic modules are synced with **Supabase PostgreSQL** (with local `data/*.json` kept as safe SSR/offline fallback):
1. `products` — 117 catalog products (`app/actions.ts`)
2. `blogs` — Published & draft B2B articles (`app/lib/blogsStore.ts`)
3. `inquiries` — Buyer quote & sample inquiries
4. `faqs` — Page-wise FAQ management (`app/lib/faqsStore.ts`)
5. `production_orders` — Order tracking milestones (`app/lib/ordersStore.ts`)
6. `site_media` — Hero slider & featured media CMS (`app/lib/siteMediaStore.ts`)
7. `visitor_sessions` — Live visitor analytics & intent tracking (`app/api/analytics/track/route.ts`)

---

## 4. Admin Panel (`/admin`)
- `/admin` — Overview Dashboard & KPIs
- `/admin/products` — Product Catalog Manager
- `/admin/blogs` — Blog CMS & Markdown Editor
- `/admin/inquiries` — Buyer Leads & Production Batch Converter
- `/admin/production` — Live Order Milestone Manager
- `/admin/media` — Site Media & Hero Slider CMS
- `/admin/faqs` — Multi-Page FAQ Manager
- `/admin/analytics` — Real-Time Visitor Intelligence
- `/admin/email` — B2B Email Composer

---

## 5. SEO & AI Search (GEO)
- **Dynamic Sitemap:** `app/sitemap.ts` (`/sitemap.xml`)
- **Crawler Directives:** `app/robots.ts` (`/robots.txt`)
- **AI Engine Knowledge Base:** `public/llms.txt` & `public/llms-full.txt`
- **Structured Data:** `ManufacturingBusiness`, `BreadcrumbList`, `FAQPage`, `ItemList`, `Service` JSON-LD schemas.

---

## 6. Local Development
```bash
npm install
npm run dev
```
TypeScript verification:
```bash
npx tsc --noEmit
```
