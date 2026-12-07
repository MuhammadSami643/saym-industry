import { NextResponse } from 'next/server';
import { requireAdminAuth } from '@/app/lib/adminAuth';
import { getInquiryById, updateInquiryStatus, deleteInquiry, type InquiryStatus } from '@/app/lib/inquiriesStore';

const VALID_STATUSES: ReadonlySet<string> = new Set(['new', 'contacted', 'quoted', 'closed', 'completed']);

// GET /api/inquiries/[id] (Admin required — contains buyer PII)
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const { id } = await params;
    const item = await getInquiryById(id);

    if (!item) {
      return NextResponse.json({ error: 'Inquiry not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: item });
  } catch (err: any) {
    console.error('API /api/inquiries/[id] GET error:', err);
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}

// PATCH /api/inquiries/[id] -> Update inquiry status in Supabase (Admin required)
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (!status || !VALID_STATUSES.has(String(status).toLowerCase())) {
      return NextResponse.json(
        { error: 'Valid status is required (new, contacted, quoted, closed).' },
        { status: 400 }
      );
    }

    const updated = await updateInquiryStatus(id, String(status).toLowerCase() as InquiryStatus);

    if (!updated) {
      return NextResponse.json({ error: 'Inquiry not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Inquiry updated successfully',
      data: updated,
    });
  } catch (err: any) {
    console.error('API /api/inquiries/[id] PATCH error:', err);
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}

// DELETE /api/inquiries/[id] -> Delete an inquiry from Supabase (Admin required)
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const { id } = await params;
    const deleted = await deleteInquiry(id);

    if (!deleted) {
      return NextResponse.json({ error: 'Inquiry not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Inquiry deleted successfully',
    });
  } catch (err: any) {
    console.error('API /api/inquiries/[id] DELETE error:', err);
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
