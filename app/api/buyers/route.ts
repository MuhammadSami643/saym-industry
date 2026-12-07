import { NextResponse } from 'next/server';
import { requireAdminAuth } from '@/app/lib/adminAuth';
import { getAllBuyers, createBuyer } from '@/app/lib/buyersStore';

export async function GET() {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const buyers = await getAllBuyers();
    return NextResponse.json({
      success: true,
      count: buyers.length,
      data: buyers,
    });
  } catch (err: any) {
    console.error('API /api/buyers GET error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to load buyer directory' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const body = await request.json();
    const { name, company, email, phone, country, tier, rfqCount, estVolume, category, lastContact, notes } = body;

    if (!name?.trim() || !company?.trim()) {
      return NextResponse.json(
        { error: 'Buyer name and brand/company name are required.' },
        { status: 400 }
      );
    }

    const created = await createBuyer({
      name,
      company,
      email,
      phone,
      country,
      tier,
      rfqCount,
      estVolume,
      category,
      lastContact,
      notes,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Buyer profile added successfully.',
        data: created,
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error('API /api/buyers POST error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to create buyer profile' },
      { status: 500 }
    );
  }
}
