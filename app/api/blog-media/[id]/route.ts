import { NextResponse } from 'next/server';
import { requireAdminAuth } from '@/app/lib/adminAuth';
import { updateBlogMediaMetadata, deleteBlogMediaById } from '@/app/lib/blogMediaStore';

// PATCH /api/blog-media/[id] -> Update alt text, caption, or category (Admin required)
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const { id } = await params;
    const body = await request.json();
    const { alt_text, caption, category } = body;

    if (alt_text === undefined && caption === undefined && category === undefined) {
      return NextResponse.json(
        { error: 'At least one field (alt_text, caption, category) is required.' },
        { status: 400 }
      );
    }

    const updated = await updateBlogMediaMetadata(id, {
      alt_text,
      caption,
      category,
    });

    if (!updated) {
      return NextResponse.json({ error: 'Media item not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: updated,
    });
  } catch (err: any) {
    console.error('PATCH /api/blog-media/[id] error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to update media metadata' },
      { status: 500 }
    );
  }
}

// DELETE /api/blog-media/[id] -> Safely delete media after checking blog references (Admin required)
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const force = searchParams.get('force') === 'true';

    const result = await deleteBlogMediaById(id, force);

    if (result.blocked) {
      return NextResponse.json(
        {
          success: false,
          blocked: true,
          error: 'This image is currently used in one or more published blog articles.',
          references: result.references || [],
        },
        { status: 409 }
      );
    }

    if (!result.deleted) {
      return NextResponse.json({ error: 'Media item not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Media deleted permanently from Storage and database.',
    });
  } catch (err: any) {
    console.error('DELETE /api/blog-media/[id] error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to delete media' },
      { status: 500 }
    );
  }
}
