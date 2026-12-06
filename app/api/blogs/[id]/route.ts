import { NextResponse } from 'next/server';
import { requireAdminAuth } from '@/app/lib/adminAuth';
import { updateBlog } from '@/app/lib/blogsStore';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authErr = await requireAdminAuth();
  if (authErr) return authErr;

  try {
    const { id } = await params;
    const body = await request.json();
    const updated = await updateBlog(id, body);
    if (!updated) {
      return NextResponse.json({ error: 'Blog post not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, blog: updated });
  } catch (err: any) {
    console.error('PUT /api/blogs/[id] error:', err);
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
