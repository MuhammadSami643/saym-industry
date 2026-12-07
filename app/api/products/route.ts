import { NextResponse } from 'next/server';
import { requireAdminAuth } from '@/app/lib/adminAuth';
import { getAllProducts, createProduct } from '@/app/lib/productsStore';

// GET /api/products -> Fetch all products or filter by category directly from Supabase
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const data = await getAllProducts(category);

    return NextResponse.json({
      success: true,
      count: data.length,
      data,
    });
  } catch (err: any) {
    console.error('API /api/products GET error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to fetch products from database' },
      { status: 500 }
    );
  }
}

// POST /api/products -> Add a new product to Supabase catalog (Admin required)
export async function POST(request: Request) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const body = await request.json();
    const { name, category, description, image_url } = body;

    if (!name?.trim() || !category?.trim()) {
      return NextResponse.json(
        { error: 'Name and category are required fields.' },
        { status: 400 }
      );
    }

    const created = await createProduct({
      name,
      category,
      description,
      image_url,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Product added successfully',
        data: created,
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error('API /api/products POST error:', err);
    return NextResponse.json(
      { error: err.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
