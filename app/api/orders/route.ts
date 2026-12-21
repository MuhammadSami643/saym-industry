import { NextResponse } from 'next/server';
import { requireAdminAuth } from '@/app/lib/adminAuth';
import {
  getAllProductionOrders,
  getProductionOrderById,
  createProductionOrderFromInquiry,
  updateProductionOrderStage,
  updateProductionOrderDetails,
  deleteProductionOrder,
} from '@/app/lib/ordersStore';
import { updateInquiryStatus } from '@/app/lib/inquiriesStore';

// GET /api/orders -> Fetch single order publicly via ?id=... OR list all orders (Admin required)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('id');

    if (orderId) {
      const order = await getProductionOrderById(orderId);
      if (!order) {
        return NextResponse.json({ error: 'Order not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, order });
    }

    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const all = await getAllProductionOrders();
    return NextResponse.json({
      success: true,
      count: Object.keys(all).length,
      orders: all,
    });
  } catch (err: any) {
    console.error('API /api/orders GET error:', err);
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}

// POST /api/orders -> Create Production Order (Admin required)
export async function POST(request: Request) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const body = await request.json();
    const { inquiryId, clientName, brand, country, item, quantity, fabricSpec, targetDays, carrier } = body;

    if (!clientName?.trim() || !item?.trim()) {
      return NextResponse.json(
        { error: 'Client name and garment item are required.' },
        { status: 400 }
      );
    }

    const newOrder = await createProductionOrderFromInquiry({
      inquiryId,
      clientName,
      brand: brand || clientName,
      country,
      item,
      quantity,
      fabricSpec,
      targetDays: targetDays ? parseInt(targetDays, 10) : 18,
      carrier,
    });

    if (inquiryId) {
      try {
        await updateInquiryStatus(String(inquiryId), 'completed');
      } catch (inqErr) {
        console.warn('Could not update inquiry status on order creation:', inqErr);
      }
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://binrasoolenterprises.com';
    const trackingUrl = `${siteUrl}/track-order?id=${newOrder.orderId}`;

    return NextResponse.json(
      {
        success: true,
        message: `Production Order ${newOrder.orderId} created successfully!`,
        order: newOrder,
        trackingUrl,
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error('API /api/orders POST error:', err);
    return NextResponse.json({ error: err.message || 'Failed to create order' }, { status: 500 });
  }
}

// PATCH /api/orders -> Advance stage, edit details, or close/reopen order (Admin required)
export async function PATCH(request: Request) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const body = await request.json();
    const { orderId, stage, action, updates } = body;
    if (!orderId) {
      return NextResponse.json({ error: 'orderId is required' }, { status: 400 });
    }

    let updated = null;
    if (action === 'close' || action === 'reopen' || (updates && typeof updates === 'object')) {
      updated = await updateProductionOrderDetails(orderId, { ...(updates || {}), action });
    } else if (stage) {
      updated = await updateProductionOrderStage(orderId, stage);
    } else {
      return NextResponse.json({ error: 'Provide stage, updates, or action.' }, { status: 400 });
    }

    if (!updated) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, order: updated });
  } catch (err: any) {
    console.error('API /api/orders PATCH error:', err);
    return NextResponse.json({ error: err.message || 'Failed to update order' }, { status: 500 });
  }
}

// DELETE /api/orders?id=... -> Delete a production order (Admin required)
export async function DELETE(request: Request) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('id');
    if (!orderId) {
      return NextResponse.json({ error: 'Order id parameter is required.' }, { status: 400 });
    }

    const deleted = await deleteProductionOrder(orderId);
    if (!deleted) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Production order deleted.' });
  } catch (err: any) {
    console.error('API /api/orders DELETE error:', err);
    return NextResponse.json({ error: err.message || 'Failed to delete order' }, { status: 500 });
  }
}
