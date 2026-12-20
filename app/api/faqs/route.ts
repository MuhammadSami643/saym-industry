import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdminAuth } from '@/app/lib/adminAuth';
import {
  getAllPagesFaqs,
  getFaqsByPage,
  saveFaqsForPage,
  ALL_FAQ_PAGE_CONFIGS,
} from '@/app/lib/faqsStore';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page');

    if (page) {
      const items = await getFaqsByPage(page);
      const pageConfig = ALL_FAQ_PAGE_CONFIGS.find((p) => p.key === page);
      return NextResponse.json({
        success: true,
        pageKey: page,
        pageConfig,
        count: items.length,
        items,
      });
    }

    const allFaqs = await getAllPagesFaqs();
    return NextResponse.json({
      success: true,
      pages: ALL_FAQ_PAGE_CONFIGS,
      faqs: allFaqs,
    });
  } catch (err: any) {
    console.error('API /api/faqs GET error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to fetch FAQs' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const body = await request.json();
    const { pageKey, items } = body;

    if (!pageKey || typeof pageKey !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Valid pageKey is required.' },
        { status: 400 }
      );
    }

    if (!Array.isArray(items)) {
      return NextResponse.json(
        { success: false, error: 'Items must be an array of FAQ items.' },
        { status: 400 }
      );
    }

    const saved = await saveFaqsForPage(pageKey, items);
    const pageCfg = ALL_FAQ_PAGE_CONFIGS.find((p) => p.key === pageKey);
    if (pageCfg?.route) {
      revalidatePath(pageCfg.route);
    }
    revalidatePath('/faqs');

    return NextResponse.json({
      success: true,
      message: `FAQs for "${pageKey}" saved successfully.`,
      pageKey,
      count: saved.length,
      data: saved,
    });
  } catch (err: any) {
    console.error('API /api/faqs POST error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to save FAQs' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const { searchParams } = new URL(request.url);
    const pageKey = searchParams.get('page');
    const id = searchParams.get('id');

    if (!pageKey || !id) {
      return NextResponse.json(
        { success: false, error: 'page and id parameters are required.' },
        { status: 400 }
      );
    }

    const currentItems = await getFaqsByPage(pageKey);
    const updated = currentItems.filter((item) => item.id !== id);
    const saved = await saveFaqsForPage(pageKey, updated);

    const pageCfg = ALL_FAQ_PAGE_CONFIGS.find((p) => p.key === pageKey);
    if (pageCfg?.route) {
      revalidatePath(pageCfg.route);
    }

    return NextResponse.json({
      success: true,
      message: 'FAQ deleted successfully.',
      pageKey,
      count: saved.length,
      data: saved,
    });
  } catch (err: any) {
    console.error('API /api/faqs DELETE error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to delete FAQ' },
      { status: 500 }
    );
  }
}
