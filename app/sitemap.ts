import fs from 'fs';
import path from 'path';
import type { MetadataRoute } from 'next';
import { getPublishedBlogs } from './lib/blogsStore';
import { getAllProductDetails } from './lib/productLookup';

export const dynamic = 'force-dynamic';

function getFileMtime(relPath: string): Date | undefined {
  try {
    const full = path.join(process.cwd(), relPath);
    if (fs.existsSync(full)) {
      return fs.statSync(full).mtime;
    }
  } catch {
    // omit lastModified if file stat fails
  }
  return undefined;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://binrasoolenterprises.com';

  // 1. Static Core Pages (Real per-file mtime)
  const staticRoutes: Array<{ route: string; file: string }> = [
    { route: '', file: 'app/page.tsx' },
    { route: '/about-us', file: 'app/about-us/page.tsx' },
    { route: '/manufacturing-process', file: 'app/manufacturing-process/page.tsx' },
    { route: '/shipping-export', file: 'app/shipping-export/page.tsx' },
    { route: '/quality-control', file: 'app/quality-control/page.tsx' },
    { route: '/sampling-process', file: 'app/sampling-process/page.tsx' },
    { route: '/low-moq-activewear-manufacturer', file: 'app/low-moq-activewear-manufacturer/page.tsx' },
    { route: '/private-label-manufacturing', file: 'app/private-label-manufacturing/page.tsx' },
    { route: '/product-catalog', file: 'app/product-catalog/page.tsx' },
    { route: '/order-sample', file: 'app/order-sample/page.tsx' },
    { route: '/contact-us', file: 'app/contact-us/page.tsx' },
    { route: '/linesheet', file: 'app/linesheet/page.tsx' },
    { route: '/markets', file: 'app/markets/page.tsx' },
    { route: '/privacy-policy', file: 'app/privacy-policy/page.tsx' },
    { route: '/terms', file: 'app/terms/page.tsx' },
    { route: '/blog', file: 'app/blog/page.tsx' },
  ];

  const staticPages: MetadataRoute.Sitemap = staticRoutes.map((item) => {
    const mtime = getFileMtime(item.file);
    return {
      url: `${baseUrl}${item.route}`,
      ...(mtime ? { lastModified: mtime } : {}),
    };
  });

  // 2. Primary B2B Category Divisions & Geo-Targeted Export Hubs
  const categorySlugs = [
    'hoodies-manufacturer',
    'streetwear-manufacturer',
    'jeans-manufacturer',
    'fitness-wear-manufacturer',
    'sportswear-manufacturer',
    'boxing-gear-manufacturer',
    'mma-gear',
    'compression-wear',
    'tracksuits-manufacturer',
    'activewear-manufacturer-for-startups',
    'private-label-activewear-manufacturer-usa',
    'private-label-activewear-manufacturer-uk',
    'private-label-activewear-manufacturer-europe',
    'private-label-activewear-manufacturer-germany',
    'private-label-activewear-manufacturer-france',
    'private-label-activewear-manufacturer-netherlands',
    'private-label-activewear-manufacturer-italy',
    'private-label-activewear-manufacturer-spain',
    'private-label-activewear-manufacturer-australia',
    'private-label-activewear-manufacturer-new-zealand',
    'private-label-activewear-manufacturer-south-africa',
  ];

  const regionalMtime = getFileMtime('app/lib/regionalMarketData.ts');
  const categoryPages: MetadataRoute.Sitemap = categorySlugs.map((slug) => {
    const pageMtime = getFileMtime(`app/${slug}/page.tsx`) || regionalMtime;
    return {
      url: `${baseUrl}/${slug}`,
      ...(pageMtime ? { lastModified: pageMtime } : {}),
    };
  });

  // 3. Capability, Technique & Fight-Gear Landing Pages (Fixed lastModified date)
  const FIXED_CONTENT_DATE = new Date('2026-12-21');
  const capabilitySlugs = [
    'custom-embroidery-manufacturer',
    'sublimation-printing-manufacturer',
    'screen-printing-manufacturer',
    'puff-printing-manufacturer',
    'garment-washing-dyeing',
    'cut-and-sew-manufacturer',
    'no-gi-apparel-manufacturer',
    'martial-arts-uniform-manufacturer',
    'fight-gear-for-gyms-and-academies',
  ];
  const capabilityPages: MetadataRoute.Sitemap = capabilitySlugs.map((slug) => ({
    url: `${baseUrl}/${slug}`,
    lastModified: FIXED_CONTENT_DATE,
  }));

  // 4. Individual Static Product Detail Pages (Fixed lastModified date)
  const productPages: MetadataRoute.Sitemap = getAllProductDetails().map((product) => ({
    url: `${baseUrl}/${product.categorySlug}/${product.slug}`,
    lastModified: FIXED_CONTENT_DATE,
  }));

  // 5. Dynamic Blog Articles (Real DB updated_at / created_at)
  const publishedBlogs = await getPublishedBlogs();
  const blogPages: MetadataRoute.Sitemap = publishedBlogs.map((post) => {
    const rawDate = post.updated_at || post.created_at;
    const parsed = rawDate ? new Date(rawDate) : undefined;
    const validDate = parsed && !isNaN(parsed.getTime()) ? parsed : undefined;
    return {
      url: `${baseUrl}/blog/${post.slug}`,
      ...(validDate ? { lastModified: validDate } : {}),
    };
  });

  return [...staticPages, ...categoryPages, ...capabilityPages, ...productPages, ...blogPages];
}
