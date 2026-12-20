import { NextResponse } from 'next/server';
import { requireAdminAuth } from '@/app/lib/adminAuth';
import { listBlogMedia, uploadBlogMediaFile } from '@/app/lib/blogMediaStore';

// GET /api/blog-media -> List media with pagination, search & category filter (Admin required)
export async function GET(request: Request) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1', 10) || 1;
    const limit = parseInt(searchParams.get('limit') || '18', 10) || 18;
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || 'All';

    const result = await listBlogMedia({ page, limit, search, category });

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (err: any) {
    console.error('GET /api/blog-media error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to load media library' },
      { status: 500 }
    );
  }
}

// POST /api/blog-media -> Upload single or multiple images to Supabase Storage + blog_media (Admin required)
export async function POST(request: Request) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const formData = await request.formData();
    const multiFiles = formData.getAll('files').filter((f): f is File => f instanceof File);
    const singleFile = formData.get('file');
    const files: File[] =
      multiFiles.length > 0
        ? multiFiles
        : singleFile instanceof File
        ? [singleFile]
        : [];

    if (files.length === 0) {
      return NextResponse.json({ error: 'No image files provided.' }, { status: 400 });
    }

    const category = (formData.get('category') as string) || 'Factory';
    const altText = (formData.get('alt_text') as string) || '';
    const caption = (formData.get('caption') as string) || '';
    const watermarkParam = String(formData.get('watermark') ?? 'true').toLowerCase();
    const watermark = watermarkParam !== 'false' && watermarkParam !== '0';

    const uploaded = [];
    const errors: Array<{ fileName: string; error: string }> = [];

    for (const file of files) {
      try {
        const item = await uploadBlogMediaFile(file, { category, altText, caption, watermark });
        uploaded.push(item);
      } catch (err: any) {
        errors.push({
          fileName: file.name || 'unknown',
          error: err.message || 'Upload failed',
        });
      }
    }

    if (uploaded.length === 0 && errors.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: errors[0].error,
          errors,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: uploaded.length === 1 ? uploaded[0] : uploaded,
        items: uploaded,
        errors,
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error('POST /api/blog-media error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to upload media' },
      { status: 500 }
    );
  }
}
