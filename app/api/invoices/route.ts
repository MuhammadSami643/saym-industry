import { NextResponse } from 'next/server';
import { requireAdminAuth } from '@/app/lib/adminAuth';
import {
  createInvoice,
  getAllInvoices,
  getInvoiceById,
  isMissingInvoicesTableError,
  saveInvoiceRecord,
} from '@/app/lib/invoicesStore';
import { INVOICES_TABLE_SQL } from '@/app/lib/invoicesTypes';
import { sendInvoiceEmail } from '@/app/lib/invoiceEmail';

// GET /api/invoices -> public single lookup via ?id=..., otherwise admin list
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (id) {
      const invoice = await getInvoiceById(id);
      if (!invoice) {
        return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, invoice });
    }

    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const invoices = await getAllInvoices();
    return NextResponse.json({ success: true, count: invoices.length, invoices });
  } catch (err: any) {
    if (isMissingInvoicesTableError(err)) {
      return NextResponse.json(
        {
          error: 'Invoices table is not created yet in Supabase.',
          missingTable: true,
          sql: INVOICES_TABLE_SQL,
        },
        { status: 503 }
      );
    }
    console.error('API /api/invoices GET error:', err);
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}

// POST /api/invoices -> Admin creates custom invoice (+ optional customer email)
export async function POST(request: Request) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const body = await request.json();
    const { sendEmail, customEmailMessage, customSubject, senderAccount, replyToEmail, ...payload } = body;

    if (!payload.buyerName?.trim() && !payload.company?.trim()) {
      return NextResponse.json(
        { error: 'Buyer name or company name is required.' },
        { status: 400 }
      );
    }

    if (!Array.isArray(payload.items) || payload.items.length === 0) {
      return NextResponse.json(
        { error: 'Add at least one line item with quantity and unit price.' },
        { status: 400 }
      );
    }

    let created = await createInvoice(payload);
    let emailResult: any = null;

    if (sendEmail) {
      emailResult = await sendInvoiceEmail({
        invoice: created,
        event: 'created',
        customMessage: customEmailMessage,
        customSubject,
        senderAccount,
        replyToEmail,
      });
      created.emailHistory = [
        {
          sentAt: new Date().toISOString(),
          to: created.email,
          event: 'created',
          subject: emailResult.subject,
          provider: emailResult.provider,
        },
        ...(created.emailHistory || []),
      ];
      created = await saveInvoiceRecord(created);
    }

    return NextResponse.json(
      {
        success: true,
        invoice: created,
        emailResult,
        message: emailResult
          ? emailResult.sent
            ? `Invoice ${created.id} created and email sent (${emailResult.provider}).`
            : `Invoice ${created.id} created, but email failed: ${emailResult.error}`
          : `Invoice ${created.id} created (no email sent).`,
      },
      { status: 201 }
    );
  } catch (err: any) {
    if (isMissingInvoicesTableError(err)) {
      return NextResponse.json(
        {
          error: 'Invoices table is not created yet in Supabase.',
          missingTable: true,
          sql: INVOICES_TABLE_SQL,
        },
        { status: 503 }
      );
    }
    console.error('API /api/invoices POST error:', err);
    return NextResponse.json({ error: err.message || 'Failed to create invoice' }, { status: 500 });
  }
}
