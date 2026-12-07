import { NextResponse } from 'next/server';
import { requireAdminAuth } from '@/app/lib/adminAuth';
import { getAllInquiries, addInquiry } from '@/app/lib/inquiriesStore';

// GET /api/inquiries -> Fetch all inquiries directly from Supabase (Admin required)
export async function GET(request: Request) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    let all = await getAllInquiries();

    if (status) {
      all = all.filter((item) => item.status.toLowerCase() === status.toLowerCase());
    }

    return NextResponse.json({
      success: true,
      count: all.length,
      data: all,
    });
  } catch (err: any) {
    console.error('API /api/inquiries GET error:', err);
    return NextResponse.json(
      { error: err.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}

// POST /api/inquiries -> Create a new customer inquiry / quote request in Supabase
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      name,
      email,
      phone,
      whatsapp,
      company,
      country,
      category,
      quantity,
      subject,
      details,
      message,
    } = body;

    const messageContent = (details || message || '').trim();

    if (!name?.trim() || !email?.trim() || !messageContent) {
      return NextResponse.json(
        { error: 'Name, email and details/message are required fields.' },
        { status: 400 }
      );
    }

    const saved = await addInquiry({
      name,
      email,
      phone,
      whatsapp,
      company,
      country,
      category,
      quantity,
      subject,
      details: messageContent,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Inquiry submitted successfully.',
        data: saved,
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error('API /api/inquiries POST error:', err);
    return NextResponse.json(
      { error: err.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
