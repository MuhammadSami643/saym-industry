import { NextResponse } from 'next/server';
import { requireAdminAuth } from '@/app/lib/adminAuth';
import { getProductById, updateProductById, deleteProductById } from '@/app/lib/productsStore';

// GET /api/products/[id]
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const product = await getProductById(id);

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: product });
  } catch (err: any) {
    console.error('API /api/products/[id] GET error:', err);
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}

// PUT /api/products/[id] -> Update product details (Admin required)
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const { id } = await params;
    const body = await request.json();
    const { name, category, description, image_url } = body;

    if (
      name === undefined &&
      category === undefined &&
      description === undefined &&
      image_url === undefined
    ) {
      return NextResponse.json(
        { error: 'At least one field to update is required.' },
        { status: 400 }
      );
    }

    const updated = await updateProductById(id, {
      name,
      category,
      description,
      image_url,
    });

    if (!updated) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Product updated successfully',
      data: updated,
    });
  } catch (err: any) {
    console.error('API /api/products/[id] PUT error:', err);
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}

// DELETE /api/products/[id] -> Delete a product (Admin required)
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const { id } = await params;
    const deleted = await deleteProductById(id);

    if (!deleted) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (err: any) {
    console.error('API /api/products/[id] DELETE error:', err);
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
