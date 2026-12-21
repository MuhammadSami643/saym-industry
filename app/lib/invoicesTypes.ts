export type InvoiceStatus =
  | 'draft'
  | 'issued'
  | 'partial'
  | 'paid'
  | 'closed'
  | 'cancelled';

export interface InvoiceLineItem {
  id: string;
  description: string;
  specs?: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoicePayment {
  id: string;
  amount: number;
  date: string; // YYYY-MM-DD
  method: string;
  reference?: string;
  note?: string;
  createdAt?: string;
}

export interface InvoiceEmailLog {
  sentAt: string;
  to: string;
  event: 'created' | 'updated' | 'payment_received' | 'closed' | 'manual';
  subject: string;
  provider: 'smtp' | 'simulated' | 'error';
}

export interface InvoiceRecord {
  id: string; // e.g. BRE-PI-2026-1042
  invoiceType: 'PROFORMA INVOICE' | 'COMMERCIAL INVOICE';
  status: InvoiceStatus;
  inquiryId?: string;
  orderId?: string;
  issueDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  validityDays: number;

  // Buyer
  buyerName: string;
  company: string;
  email: string;
  phone: string;
  country: string;
  address?: string;

  // Terms
  incoterm: string;
  shipmentMode: string;
  paymentTerms: string;
  leadTime: string;
  currency: string;
  currencySymbol: string;

  // Items
  items: InvoiceLineItem[];

  // Pricing
  discountType: 'percent' | 'fixed';
  discountValue: number;
  shippingCost: number;
  taxOrOtherLabel: string;
  taxOrOtherAmount: number;
  initialDepositAmount: number;

  // Payments
  payments: InvoicePayment[];

  // Bank
  bankAccountName: string;
  bankName: string;
  bankIban: string;
  bankSwift: string;

  // Notes
  notes?: string;
  buyerNotes?: string;
  techpackUrl?: string;

  // Tracking
  emailHistory: InvoiceEmailLog[];
  createdAt: string;
  updatedAt: string;
  closedAt?: string;
}

export interface InvoiceTotals {
  subtotal: number;
  discountAmount: number;
  grandTotal: number;
  totalPaid: number;
  remainingBalance: number;
  depositRemaining: number;
}

export function calculateInvoiceTotals(inv: Partial<InvoiceRecord>): InvoiceTotals {
  const items = Array.isArray(inv.items) ? inv.items : [];
  const subtotal = items.reduce((sum, it) => {
    const q = Number(it.quantity) || 0;
    const p = Number(it.unitPrice) || 0;
    return sum + q * p;
  }, 0);

  const discountVal = Math.max(0, Number(inv.discountValue) || 0);
  const discountAmount =
    inv.discountType === 'percent'
      ? Math.min(subtotal, (subtotal * discountVal) / 100)
      : Math.min(subtotal, discountVal);

  const shippingCost = Math.max(0, Number(inv.shippingCost) || 0);
  const taxOrOtherAmount = Number(inv.taxOrOtherAmount) || 0;

  const grandTotal = Math.max(0, subtotal - discountAmount + shippingCost + taxOrOtherAmount);

  const payments = Array.isArray(inv.payments) ? inv.payments : [];
  const totalPaid = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  const remainingBalance = Math.max(0, grandTotal - totalPaid);
  const depositTarget = Math.max(0, Number(inv.initialDepositAmount) || 0);
  const depositRemaining = Math.max(0, depositTarget - totalPaid);

  return {
    subtotal: round2(subtotal),
    discountAmount: round2(discountAmount),
    grandTotal: round2(grandTotal),
    totalPaid: round2(totalPaid),
    remainingBalance: round2(remainingBalance),
    depositRemaining: round2(depositRemaining),
  };
}

export function deriveStatusFromPayments(
  currentStatus: InvoiceStatus,
  grandTotal: number,
  totalPaid: number
): InvoiceStatus {
  if (currentStatus === 'closed' || currentStatus === 'cancelled') return currentStatus;
  if (totalPaid >= grandTotal && grandTotal > 0) return 'paid';
  if (totalPaid > 0) return 'partial';
  if (currentStatus === 'draft') return 'draft';
  return 'issued';
}

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatMoney(amount: number, symbol = '$', code = 'USD'): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `${symbol}${safe.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ${code}`;
}

export const INVOICE_STATUS_META: Record<
  InvoiceStatus,
  { label: string; color: string; bg: string; border: string }
> = {
  draft: {
    label: 'Draft',
    color: '#cbd5e1',
    bg: 'rgba(148, 163, 184, 0.14)',
    border: 'rgba(148, 163, 184, 0.35)',
  },
  issued: {
    label: 'Issued',
    color: '#38bdf8',
    bg: 'rgba(56, 189, 248, 0.14)',
    border: 'rgba(56, 189, 248, 0.35)',
  },
  partial: {
    label: 'Partial Paid',
    color: '#fbbf24',
    bg: 'rgba(251, 191, 36, 0.14)',
    border: 'rgba(251, 191, 36, 0.35)',
  },
  paid: {
    label: 'Paid in Full',
    color: '#34d399',
    bg: 'rgba(52, 211, 153, 0.16)',
    border: 'rgba(52, 211, 153, 0.4)',
  },
  closed: {
    label: 'Closed',
    color: '#00e599',
    bg: 'rgba(0, 229, 153, 0.18)',
    border: 'rgba(0, 229, 153, 0.45)',
  },
  cancelled: {
    label: 'Cancelled',
    color: '#f87171',
    bg: 'rgba(248, 113, 113, 0.14)',
    border: 'rgba(248, 113, 113, 0.35)',
  },
};

export const DEFAULT_BANK_DETAILS = {
  bankAccountName: 'Bin Rasool Enterprises',
  bankName: 'Habib Bank Limited (HBL) Small Industrial Estate Sialkot',
  bankIban: 'PK36HABB0000001234567890',
  bankSwift: 'HABBPKKA',
};

export const INVOICES_TABLE_SQL = `CREATE TABLE IF NOT EXISTS public.invoices (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);`;
