import { getSupabaseAdmin } from './supabase';
import {
  DEFAULT_BANK_DETAILS,
  InvoiceRecord,
  calculateInvoiceTotals,
  deriveStatusFromPayments,
} from './invoicesTypes';

export function isMissingInvoicesTableError(err: any): boolean {
  const msg = String(err?.message || err || '');
  const code = String(err?.code || '');
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    msg.includes("Could not find the table 'public.invoices'") ||
    msg.includes('relation "public.invoices" does not exist') ||
    msg.includes('relation "invoices" does not exist')
  );
}

export async function getAllInvoices(): Promise<InvoiceRecord[]> {
  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from('invoices')
    .select('id, data, updated_at')
    .order('updated_at', { ascending: false });

  if (error) {
    throw error;
  }

  return (data || [])
    .filter((row: any) => row?.data)
    .map((row: any) => row.data as InvoiceRecord);
}

export async function getInvoiceById(id: string): Promise<InvoiceRecord | null> {
  const normalized = id.trim().toUpperCase();
  if (!normalized) return null;

  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from('invoices')
    .select('data')
    .eq('id', normalized)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data?.data ? (data.data as InvoiceRecord) : null;
}

export function generateInvoiceId(invoiceType: 'PROFORMA INVOICE' | 'COMMERCIAL INVOICE'): string {
  const year = new Date().getFullYear();
  const prefix = invoiceType === 'COMMERCIAL INVOICE' ? 'BRE-CI' : 'BRE-PI';
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${year}-${suffix}`;
}

export async function createInvoice(input: Partial<InvoiceRecord>): Promise<InvoiceRecord> {
  const now = new Date().toISOString();
  const today = now.slice(0, 10);
  const invoiceType =
    input.invoiceType === 'COMMERCIAL INVOICE' ? 'COMMERCIAL INVOICE' : 'PROFORMA INVOICE';
  const id = (input.id?.trim().toUpperCase()) || generateInvoiceId(invoiceType);

  const validityDays = Math.max(1, Number(input.validityDays) || 30);
  const dueDateObj = new Date();
  dueDateObj.setDate(dueDateObj.getDate() + validityDays);

  const record: InvoiceRecord = {
    id,
    invoiceType,
    status: input.status || 'issued',
    inquiryId: input.inquiryId || undefined,
    orderId: input.orderId || undefined,
    issueDate: input.issueDate || today,
    dueDate: input.dueDate || dueDateObj.toISOString().slice(0, 10),
    validityDays,

    buyerName: (input.buyerName || '').trim(),
    company: (input.company || '').trim(),
    email: (input.email || '').trim(),
    phone: (input.phone || '').trim(),
    country: (input.country || '').trim(),
    address: (input.address || '').trim(),

    incoterm: input.incoterm || 'EXW Sialkot / Express Courier',
    shipmentMode: input.shipmentMode || 'DHL / UPS / FedEx Express Air',
    paymentTerms: input.paymentTerms || 'Custom Deposit T/T, Balance Before Dispatch',
    leadTime: input.leadTime || '3–4 Weeks after sample approval',
    currency: (input.currency || 'USD').toUpperCase(),
    currencySymbol: input.currencySymbol || '$',

    items: Array.isArray(input.items) ? input.items : [],

    discountType: input.discountType === 'fixed' ? 'fixed' : 'percent',
    discountValue: Math.max(0, Number(input.discountValue) || 0),
    shippingCost: Math.max(0, Number(input.shippingCost) || 0),
    taxOrOtherLabel: (input.taxOrOtherLabel || 'Tax / Other Charges').trim(),
    taxOrOtherAmount: Number(input.taxOrOtherAmount) || 0,
    initialDepositAmount: Math.max(0, Number(input.initialDepositAmount) || 0),

    payments: Array.isArray(input.payments) ? input.payments : [],

    bankAccountName: input.bankAccountName || DEFAULT_BANK_DETAILS.bankAccountName,
    bankName: input.bankName || DEFAULT_BANK_DETAILS.bankName,
    bankIban: input.bankIban || DEFAULT_BANK_DETAILS.bankIban,
    bankSwift: input.bankSwift || DEFAULT_BANK_DETAILS.bankSwift,

    notes: input.notes || '',
    buyerNotes: input.buyerNotes || '',
    techpackUrl: input.techpackUrl || '',

    emailHistory: Array.isArray(input.emailHistory) ? input.emailHistory : [],
    createdAt: now,
    updatedAt: now,
  };

  const totals = calculateInvoiceTotals(record);
  record.status = deriveStatusFromPayments(record.status, totals.grandTotal, totals.totalPaid);

  const db = getSupabaseAdmin();
  const { error } = await db
    .from('invoices')
    .upsert({ id: record.id, data: record, updated_at: now }, { onConflict: 'id' });

  if (error) {
    throw error;
  }

  return record;
}

export async function saveInvoiceRecord(record: InvoiceRecord): Promise<InvoiceRecord> {
  const now = new Date().toISOString();
  const updated: InvoiceRecord = { ...record, updatedAt: now };

  const db = getSupabaseAdmin();
  const { error } = await db
    .from('invoices')
    .upsert({ id: updated.id, data: updated, updated_at: now }, { onConflict: 'id' });

  if (error) {
    throw error;
  }

  return updated;
}

export async function deleteInvoiceById(id: string): Promise<boolean> {
  const normalized = id.trim().toUpperCase();
  if (!normalized) return false;

  const db = getSupabaseAdmin();
  const { error } = await db.from('invoices').delete().eq('id', normalized);

  if (error) {
    throw error;
  }

  return true;
}
