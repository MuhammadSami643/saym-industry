import { NextResponse } from 'next/server';
import { requireAdminAuth } from '@/app/lib/adminAuth';
import { getInquiriesCounts } from '@/app/lib/inquiriesStore';

export async function GET() {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const { total, newCount } = await getInquiriesCounts();
    return NextResponse.json({
      success: true,
      totalInquiries: total,
      newInquiries: newCount,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to load metrics.' },
      { status: 500 }
    );
  }
}
