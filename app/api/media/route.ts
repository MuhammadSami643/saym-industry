import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdminAuth } from '@/app/lib/adminAuth';
import { getSiteMedia, saveSiteMedia, DEFAULT_SITE_MEDIA, SiteMediaData } from '@/app/lib/siteMediaStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await getSiteMedia();
    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    console.error('API /api/media GET error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to fetch media' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const body = await request.json();

    if (body.reset) {
      const savedReset = await saveSiteMedia(DEFAULT_SITE_MEDIA);
      revalidatePath('/');
      revalidatePath('/about-us');
      revalidatePath('/categories');
      return NextResponse.json({ success: true, data: savedReset });
    }

    const current = await getSiteMedia();
    const updated: SiteMediaData = {
      hero_slides: Array.isArray(body.hero_slides) ? body.hero_slides : current.hero_slides,
      category_cards: Array.isArray(body.category_cards) ? body.category_cards : current.category_cards,
      featured_products: Array.isArray(body.featured_products)
        ? body.featured_products
        : current.featured_products,
      featured_product: body.featured_product || current.featured_product,
    };

    const saved = await saveSiteMedia(updated);

    revalidatePath('/');
    revalidatePath('/about-us');
    revalidatePath('/categories');

    return NextResponse.json({ success: true, data: saved });
  } catch (err: any) {
    console.error('API /api/media PUT error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to update media' },
      { status: 500 }
    );
  }
}
