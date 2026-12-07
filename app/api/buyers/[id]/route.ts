import { NextResponse } from 'next/server';
import { requireAdminAuth } from '@/app/lib/adminAuth';
import { updateBuyer, deleteBuyer } from '@/app/lib/buyersStore';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const { id } = await params;
    const body = await request.json();
    const updated = await updateBuyer(id, body);

    if (!updated) {
      return NextResponse.json({ error: 'Buyer record not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Buyer profile updated successfully.',
      data: updated,
    });
  } catch (err: any) {
    console.error('API /api/buyers/[id] PUT error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to update buyer profile' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const { id } = await params;
    const deleted = await deleteBuyer(id);

    if (!deleted) {
      return NextResponse.json({ error: 'Buyer record not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Buyer profile deleted successfully.',
    });
  } catch (err: any) {
    console.error('API /api/buyers/[id] DELETE error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to delete buyer profile' },
      { status: 500 }
    );
  }
}
