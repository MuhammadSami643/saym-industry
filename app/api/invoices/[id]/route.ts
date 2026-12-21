import { NextResponse } from 'next/server';
import { requireAdminAuth } from '@/app/lib/adminAuth';
import {
  deleteInvoiceById,
  getInvoiceById,
  isMissingInvoicesTableError,
  saveInvoiceRecord,
} from '@/app/lib/invoicesStore';
import {
  INVOICES_TABLE_SQL,
  InvoicePayment,
  calculateInvoiceTotals,
  deriveStatusFromPayments,
} from '@/app/lib/invoicesTypes';
import { InvoiceEmailEvent, sendInvoiceEmail } from '@/app/lib/invoiceEmail';

// GET /api/invoices/[id] -> public single lookup
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const invoice = await getInvoiceById(id);
    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, invoice });
  } catch (err: any) {
    if (isMissingInvoicesTableError(err)) {
      return NextResponse.json(
        { error: 'Invoices table is not created yet in Supabase.', missingTable: true, sql: INVOICES_TABLE_SQL },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}

// PATCH /api/invoices/[id] -> Admin updates invoice, records/removes payments, closes/reopens, optionally emails customer
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const { id } = await context.params;
    const existing = await getInvoiceById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    const body = await request.json();
    const { action, payment, paymentId, sendEmail, customEmailMessage, customSubject, senderAccount, replyToEmail, updates } = body;

    let updated = { ...existing };
    let emailEvent: InvoiceEmailEvent = 'updated';
    let paymentForEmail: InvoicePayment | undefined;

    if (action === 'addPayment') {
      const amount = Number(payment?.amount);
      if (!Number.isFinite(amount) || amount <= 0) {
        return NextResponse.json({ error: 'Enter a valid payment amount greater than 0.' }, { status: 400 });
      }
      const entry: InvoicePayment = {
        id: `pay-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        amount: Math.round((amount + Number.EPSILON) * 100) / 100,
        date: payment?.date || new Date().toISOString().slice(0, 10),
        method: (payment?.method || 'Bank Wire T/T').trim(),
        reference: (payment?.reference || '').trim(),
        note: (payment?.note || '').trim(),
        createdAt: new Date().toISOString(),
      };
      updated.payments = [...(updated.payments || []), entry];
      const totals = calculateInvoiceTotals(updated);
      updated.status = deriveStatusFromPayments(updated.status, totals.grandTotal, totals.totalPaid);
      emailEvent = 'payment_received';
      paymentForEmail = entry;
    } else if (action === 'removePayment') {
      updated.payments = (updated.payments || []).filter((p) => p.id !== paymentId);
      const totals = calculateInvoiceTotals(updated);
      updated.status = deriveStatusFromPayments(
        updated.status === 'paid' ? 'issued' : updated.status,
        totals.grandTotal,
        totals.totalPaid
      );
      emailEvent = 'updated';
    } else if (action === 'closeInvoice') {
      updated.status = 'closed';
      updated.closedAt = new Date().toISOString();
      emailEvent = 'closed';
    } else if (action === 'reopenInvoice') {
      const totals = calculateInvoiceTotals(updated);
      updated.status = deriveStatusFromPayments('issued', totals.grandTotal, totals.totalPaid);
      updated.closedAt = undefined;
      emailEvent = 'updated';
    } else if (action === 'sendEmailOnly') {
      emailEvent = updated.status === 'closed' ? 'closed' : 'manual';
    } else if (updates && typeof updates === 'object') {
      // Full invoice edit (never overwrite id or createdAt)
      const { id: _ignoreId, createdAt: _ignoreCreated, payments: _ignorePayments, emailHistory: _ignoreLogs, ...safeUpdates } = updates;
      updated = {
        ...updated,
        ...safeUpdates,
      };
      const totals = calculateInvoiceTotals(updated);
      updated.status = deriveStatusFromPayments(updated.status, totals.grandTotal, totals.totalPaid);
      emailEvent = 'updated';
    }

    let emailResult: any = null;
    if (sendEmail || action === 'sendEmailOnly') {
      emailResult = await sendInvoiceEmail({
        invoice: updated,
        event: emailEvent,
        payment: paymentForEmail,
        customMessage: customEmailMessage,
        customSubject,
        senderAccount,
        replyToEmail,
      });
      updated.emailHistory = [
        {
          sentAt: new Date().toISOString(),
          to: updated.email,
          event: emailEvent,
          subject: emailResult.subject,
          provider: emailResult.provider,
        },
        ...(updated.emailHistory || []),
      ];
    }

    const saved = await saveInvoiceRecord(updated);
    return NextResponse.json({
      success: true,
      invoice: saved,
      emailResult,
      message: emailResult
        ? emailResult.sent
          ? `Invoice ${saved.id} updated and email sent (${emailResult.provider}).`
          : `Invoice ${saved.id} updated, but email failed: ${emailResult.error}`
        : `Invoice ${saved.id} updated (no email sent).`,
    });
  } catch (err: any) {
    if (isMissingInvoicesTableError(err)) {
      return NextResponse.json(
        { error: 'Invoices table is not created yet in Supabase.', missingTable: true, sql: INVOICES_TABLE_SQL },
        { status: 503 }
      );
    }
    console.error('API /api/invoices/[id] PATCH error:', err);
    return NextResponse.json({ error: err.message || 'Failed to update invoice' }, { status: 500 });
  }
}

// DELETE /api/invoices/[id] -> Admin deletes invoice
export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const { id } = await context.params;
    await deleteInvoiceById(id);
    return NextResponse.json({ success: true, message: `Invoice ${id} deleted.` });
  } catch (err: any) {
    if (isMissingInvoicesTableError(err)) {
      return NextResponse.json(
        { error: 'Invoices table is not created yet in Supabase.', missingTable: true, sql: INVOICES_TABLE_SQL },
        { status: 503 }
      );
    }
    console.error('API /api/invoices/[id] DELETE error:', err);
    return NextResponse.json({ error: err.message || 'Failed to delete invoice' }, { status: 500 });
  }
}
