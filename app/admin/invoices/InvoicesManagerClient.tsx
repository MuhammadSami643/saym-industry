'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  DEFAULT_BANK_DETAILS,
  INVOICES_TABLE_SQL,
  INVOICE_STATUS_META,
  InvoiceLineItem,
  InvoiceRecord,
  InvoiceStatus,
  calculateInvoiceTotals,
  formatMoney,
} from '@/app/lib/invoicesTypes';

function parseQtyNumber(raw: string): number {
  const m = String(raw || '').match(/(\d+)/);
  return m ? Math.max(1, parseInt(m[1], 10)) : 50;
}

function emptyItem(): InvoiceLineItem {
  return {
    id: `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    description: '',
    specs: '',
    quantity: 50,
    unitPrice: 0,
  };
}

function getTodayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function addDaysISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function buildBlankDraft(overrides?: Partial<InvoiceRecord>): InvoiceRecord {
  const now = new Date().toISOString();
  return {
    id: '',
    invoiceType: 'PROFORMA INVOICE',
    status: 'issued',
    issueDate: getTodayISO(),
    dueDate: addDaysISO(30),
    validityDays: 30,
    buyerName: '',
    company: '',
    email: '',
    phone: '',
    country: '',
    address: '',
    incoterm: 'Express Courier Door Delivery',
    shipmentMode: 'DHL / UPS / FedEx Express Air',
    paymentTerms: 'Custom Deposit T/T, Balance Before Dispatch',
    leadTime: '3–4 Weeks after sample approval',
    currency: 'USD',
    currencySymbol: '$',
    items: [emptyItem()],
    discountType: 'percent',
    discountValue: 0,
    shippingCost: 0,
    taxOrOtherLabel: 'Other Charges',
    taxOrOtherAmount: 0,
    initialDepositAmount: 0,
    payments: [],
    ...DEFAULT_BANK_DETAILS,
    notes: '',
    buyerNotes: '',
    techpackUrl: '',
    emailHistory: [],
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: '#090d0f',
  border: '1px solid rgba(255, 255, 255, 0.12)',
  borderRadius: '8px',
  padding: '9px 12px',
  color: '#ffffff',
  fontSize: '13px',
  outline: 'none',
  boxSizing: 'border-box',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '11px',
  fontWeight: 700,
  color: '#94a3b8',
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
  marginBottom: '5px',
};

export default function InvoicesManagerClient() {
  const searchParams = useSearchParams();
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [missingTable, setMissingTable] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'ok' | 'err' } | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | InvoiceStatus>('all');

  // Create / Edit modal state
  const [showEditor, setShowEditor] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<InvoiceRecord>(() => buildBlankDraft());
  const [sendEmailOnSave, setSendEmailOnSave] = useState(false);
  const [editorSenderAccount, setEditorSenderAccount] = useState<'sales' | 'info' | 'noreply'>('sales');
  const [customEmailNote, setCustomEmailNote] = useState('');
  const [saving, setSaving] = useState(false);

  // Payment / Close modal state
  const [activePayInvoice, setActivePayInvoice] = useState<InvoiceRecord | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payDate, setPayDate] = useState(getTodayISO());
  const [payMethod, setPayMethod] = useState('Bank Wire T/T');
  const [payRef, setPayRef] = useState('');
  const [payNote, setPayNote] = useState('');
  const [paySendEmail, setPaySendEmail] = useState(false);
  const [paySenderAccount, setPaySenderAccount] = useState<'sales' | 'info' | 'noreply'>('sales');
  const [payEmailNote, setPayEmailNote] = useState('');
  const [payBusy, setPayBusy] = useState(false);

  // Quick Send Email modal state
  const [emailModalInvoice, setEmailModalInvoice] = useState<InvoiceRecord | null>(null);
  const [quickSenderAccount, setQuickSenderAccount] = useState<'sales' | 'info' | 'noreply'>('noreply');
  const [quickReplyTo, setQuickReplyTo] = useState('sales@binrasoolenterprises.com');
  const [quickSubject, setQuickSubject] = useState('');
  const [quickMessage, setQuickMessage] = useState('');
  const [sendingQuickEmail, setSendingQuickEmail] = useState(false);

  // Custom glassmorphic confirmation modal state (replaces browser confirm())
  const [confirmModal, setConfirmModal] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    tone: 'danger' | 'warning';
    onConfirm: () => Promise<void> | void;
  } | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  useEffect(() => {
    if (!confirmModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !confirmBusy) setConfirmModal(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [confirmModal, confirmBusy]);

  const showToast = useCallback((msg: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/invoices', { cache: 'no-store' });
      const data = await res.json();
      if (data.missingTable) {
        setMissingTable(true);
        setInvoices([]);
      } else if (!res.ok) {
        showToast(data.error || 'Failed to load invoices', 'err');
      } else {
        setMissingTable(false);
        setInvoices(Array.isArray(data.invoices) ? data.invoices : []);
      }
    } catch {
      showToast('Network error loading invoices', 'err');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadInvoices();
  }, [loadInvoices]);

  // Auto-open prefilled Create modal when linked from /admin/inquiries
  useEffect(() => {
    if (searchParams.get('new') !== '1') return;
    const qty = parseQtyNumber(searchParams.get('quantity') || '50');
    const garment = searchParams.get('garment') || 'Custom Apparel Batch';
    const notes = searchParams.get('notes') || '';
    const prefilled = buildBlankDraft({
      inquiryId: searchParams.get('inquiryId') || undefined,
      buyerName: searchParams.get('name') || '',
      company: searchParams.get('company') || '',
      email: searchParams.get('email') || '',
      phone: searchParams.get('phone') || '',
      country: searchParams.get('country') || '',
      techpackUrl: searchParams.get('techpackUrl') || '',
      notes,
      items: [
        {
          id: `item-${Date.now()}`,
          description: garment,
          specs: notes ? notes.slice(0, 140) : '',
          quantity: qty,
          unitPrice: 0,
        },
      ],
    });
    setEditingId(null);
    setDraft(prefilled);
    setSendEmailOnSave(false);
    setCustomEmailNote('');
    setShowEditor(true);
  }, [searchParams]);

  const draftTotals = useMemo(() => calculateInvoiceTotals(draft), [draft]);

  const kpis = useMemo(() => {
    let billed = 0;
    let collected = 0;
    let balance = 0;
    let closedCount = 0;
    for (const inv of invoices) {
      if (inv.status === 'cancelled') continue;
      const t = calculateInvoiceTotals(inv);
      billed += t.grandTotal;
      collected += t.totalPaid;
      balance += inv.status === 'closed' ? 0 : t.remainingBalance;
      if (inv.status === 'closed' || inv.status === 'paid') closedCount += 1;
    }
    return { total: invoices.length, billed, collected, balance, closedCount };
  }, [invoices]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (statusFilter !== 'all' && inv.status !== statusFilter) return false;
      if (!q) return true;
      return (
        inv.id.toLowerCase().includes(q) ||
        inv.buyerName.toLowerCase().includes(q) ||
        inv.company.toLowerCase().includes(q) ||
        inv.email.toLowerCase().includes(q)
      );
    });
  }, [invoices, search, statusFilter]);

  function openNewModal() {
    setEditingId(null);
    setDraft(buildBlankDraft());
    setSendEmailOnSave(false);
    setCustomEmailNote('');
    setShowEditor(true);
  }

  function openEditModal(inv: InvoiceRecord) {
    setEditingId(inv.id);
    setDraft({
      ...inv,
      items: inv.items?.length ? inv.items.map((it) => ({ ...it })) : [emptyItem()],
    });
    setSendEmailOnSave(false);
    setCustomEmailNote('');
    setShowEditor(true);
  }

  function openPaymentModal(inv: InvoiceRecord) {
    const totals = calculateInvoiceTotals(inv);
    setActivePayInvoice(inv);
    const defaultAmt =
      totals.totalPaid === 0 && inv.initialDepositAmount > 0
        ? inv.initialDepositAmount
        : totals.remainingBalance;
    setPayAmount(defaultAmt > 0 ? String(defaultAmt) : '');
    setPayDate(getTodayISO());
    setPayMethod('Bank Wire T/T');
    setPayRef('');
    setPayNote('');
    setPaySendEmail(false);
    setPayEmailNote('');
  }

  async function handleSaveInvoice(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.buyerName.trim() && !draft.company.trim()) {
      showToast('Enter buyer name or company name.', 'err');
      return;
    }
    const cleanItems = draft.items.filter((it) => it.description.trim() !== '');
    if (cleanItems.length === 0) {
      showToast('Add at least one item description.', 'err');
      return;
    }
    setSaving(true);
    try {
      const payload = { ...draft, items: cleanItems };
      const res = await fetch(editingId ? `/api/invoices/${encodeURIComponent(editingId)}` : '/api/invoices', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          editingId
            ? { updates: payload, sendEmail: sendEmailOnSave, senderAccount: editorSenderAccount, customEmailMessage: customEmailNote }
            : { ...payload, sendEmail: sendEmailOnSave, senderAccount: editorSenderAccount, customEmailMessage: customEmailNote }
        ),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.missingTable) setMissingTable(true);
        showToast(data.error || 'Could not save invoice', 'err');
        return;
      }
      showToast(data.message || 'Invoice saved', data.emailResult && !data.emailResult.sent ? 'err' : 'ok');
      setShowEditor(false);
      await loadInvoices();
    } catch {
      showToast('Network error saving invoice', 'err');
    } finally {
      setSaving(false);
    }
  }

  async function handleRecordPayment(e: React.FormEvent) {
    e.preventDefault();
    if (!activePayInvoice) return;
    const amt = parseFloat(payAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      showToast('Enter a valid payment amount.', 'err');
      return;
    }
    setPayBusy(true);
    try {
      const res = await fetch(`/api/invoices/${encodeURIComponent(activePayInvoice.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'addPayment',
          payment: { amount: amt, date: payDate, method: payMethod, reference: payRef, note: payNote },
          sendEmail: paySendEmail,
          senderAccount: paySenderAccount,
          customEmailMessage: payEmailNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Failed to record payment', 'err');
        return;
      }
      showToast(data.message || 'Payment recorded', data.emailResult && !data.emailResult.sent ? 'err' : 'ok');
      setActivePayInvoice(data.invoice);
      setPayRef('');
      setPayNote('');
      const nt = calculateInvoiceTotals(data.invoice);
      setPayAmount(nt.remainingBalance > 0 ? String(nt.remainingBalance) : '');
      await loadInvoices();
    } catch {
      showToast('Network error recording payment', 'err');
    } finally {
      setPayBusy(false);
    }
  }

  async function executeRemovePayment(paymentId: string) {
    if (!activePayInvoice) return;
    setPayBusy(true);
    try {
      const res = await fetch(`/api/invoices/${encodeURIComponent(activePayInvoice.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'removePayment', paymentId, sendEmail: false }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Failed to remove payment', 'err');
        return;
      }
      setActivePayInvoice(data.invoice);
      showToast('Payment entry removed.');
      await loadInvoices();
    } finally {
      setPayBusy(false);
    }
  }

  function handleRemovePayment(paymentId: string) {
    if (!activePayInvoice) return;
    setConfirmModal({
      title: 'Remove Payment Entry?',
      message: 'This payment entry will be removed from the invoice ledger and the remaining balance will be recalculated.',
      confirmLabel: 'Remove Payment',
      tone: 'danger',
      onConfirm: () => executeRemovePayment(paymentId),
    });
  }

  async function executeCloseOrReopen(inv: InvoiceRecord, close: boolean) {
    setPayBusy(true);
    try {
      const res = await fetch(`/api/invoices/${encodeURIComponent(inv.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: close ? 'closeInvoice' : 'reopenInvoice',
          sendEmail: close ? paySendEmail : false,
          senderAccount: paySenderAccount,
          customEmailMessage: payEmailNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Failed to update status', 'err');
        return;
      }
      setActivePayInvoice(data.invoice);
      showToast(data.message || (close ? 'Invoice closed.' : 'Invoice reopened.'));
      await loadInvoices();
    } finally {
      setPayBusy(false);
    }
  }

  function handleCloseOrReopen(inv: InvoiceRecord, close: boolean) {
    const totals = calculateInvoiceTotals(inv);
    if (close && totals.remainingBalance > 0) {
      setConfirmModal({
        title: 'Close Invoice With Balance Due?',
        message: `Remaining balance is ${formatMoney(totals.remainingBalance, inv.currencySymbol, inv.currency)}. Are you sure you want to mark ${inv.id} as Closed anyway?`,
        confirmLabel: 'Close Anyway',
        tone: 'warning',
        onConfirm: () => executeCloseOrReopen(inv, true),
      });
      return;
    }
    void executeCloseOrReopen(inv, close);
  }

  async function executeDelete(inv: InvoiceRecord) {
    const res = await fetch(`/api/invoices/${encodeURIComponent(inv.id)}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Delete failed', 'err');
      return;
    }
    showToast(`Deleted ${inv.id}`);
    await loadInvoices();
  }

  function handleDelete(inv: InvoiceRecord) {
    setConfirmModal({
      title: `Delete ${inv.id}?`,
      message: `This will permanently delete the invoice for ${inv.company || inv.buyerName || 'this buyer'} along with its payment history. This action cannot be undone.`,
      confirmLabel: 'Delete Permanently',
      tone: 'danger',
      onConfirm: () => executeDelete(inv),
    });
  }

  function updateItem(idx: number, patch: Partial<InvoiceLineItem>) {
    setDraft((prev) => ({
      ...prev,
      items: prev.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)),
    }));
  }

  function openQuickEmailModal(inv: InvoiceRecord) {
    setEmailModalInvoice(inv);
    setQuickSenderAccount('noreply');
    setQuickReplyTo('sales@binrasoolenterprises.com');
    setQuickSubject(
      inv.status === 'closed'
        ? `Invoice Closed / Paid in Full: ${inv.id} - Bin Rasool Enterprises`
        : `${inv.invoiceType}: ${inv.id} - Bin Rasool Enterprises`
    );
    setQuickMessage('');
  }

  async function handleSendQuickEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!emailModalInvoice) return;
    setSendingQuickEmail(true);
    try {
      const res = await fetch(`/api/invoices/${encodeURIComponent(emailModalInvoice.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'sendEmailOnly',
          sendEmail: true,
          senderAccount: quickSenderAccount,
          replyToEmail: quickReplyTo.trim() || 'sales@binrasoolenterprises.com',
          customSubject: quickSubject,
          customEmailMessage: quickMessage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not send email', 'err');
        return;
      }
      showToast(
        data.emailResult?.sent
          ? `Email sent to ${emailModalInvoice.email} from ${
              quickSenderAccount === 'info'
                ? 'info@binrasoolenterprises.com'
                : quickSenderAccount === 'noreply'
                  ? 'noreply@binrasoolenterprises.com'
                  : 'sales@binrasoolenterprises.com'
            }.`
          : `Email failed: ${data.emailResult?.error || 'Unknown error'}`,
        data.emailResult?.sent ? 'ok' : 'err'
      );
      setEmailModalInvoice(null);
      await loadInvoices();
    } catch {
      showToast('Network error sending email', 'err');
    } finally {
      setSendingQuickEmail(false);
    }
  }

  function copyShareLink(id: string) {
    const url = `${window.location.origin}/invoice?id=${encodeURIComponent(id)}`;
    navigator.clipboard?.writeText(url);
    showToast(`Copied invoice link: ${id}`);
  }

  return (
    <div style={{ maxWidth: '1320px', margin: '0 auto', paddingBottom: '60px' }}>
      {/* Toast */}
      {toast && (() => {
        const accent = toast.type === 'ok' ? '#00e599' : '#f87171';
        return (
          <div
            key={toast.msg}
            style={{
              position: 'fixed',
              top: '80px',
              right: '24px',
              zIndex: 100000,
              minWidth: '280px',
              maxWidth: '400px',
              background: 'rgba(17, 23, 26, 0.96)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              color: '#fff',
              borderRadius: '12px',
              overflow: 'hidden',
              boxShadow: '0 14px 36px rgba(0,0,0,0.55)',
            }}
          >
            <div style={{ padding: '8px 14px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', lineHeight: 1.35, fontWeight: 700 }}>
              <span style={{ color: accent, fontSize: '15px' }}>{toast.type === 'ok' ? '✓' : '✕'}</span>
              <span>{toast.msg}</span>
            </div>
            <div style={{ height: '2.5px', width: '100%', background: 'rgba(255, 255, 255, 0.08)' }}>
              <div
                style={{
                  height: '100%',
                  background: accent,
                  animation: 'toastProgressShrink 4s linear forwards',
                }}
              />
            </div>
          </div>
        );
      })()}

      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '22px',
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
            Invoices &amp; Payment Tracking
          </h1>
          <p style={{ margin: '6px 0 0', color: '#94a3b8', fontSize: '13.5px' }}>
            Build custom proforma/commercial invoices per client, set your own rates &amp; initial deposit, record payments, close settled orders and optionally email updates.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewModal}
          style={{
            background: '#00e599',
            color: '#05140d',
            border: 'none',
            borderRadius: '10px',
            padding: '10px 18px',
            fontSize: '13px',
            fontWeight: 800,
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(0, 229, 153, 0.3)',
          }}
        >
          + Create Custom Invoice
        </button>
      </div>

      {/* Missing Table Warning with exact SQL */}
      {missingTable && (
        <div
          style={{
            background: 'rgba(120, 53, 15, 0.3)',
            border: '1px solid rgba(251, 191, 36, 0.45)',
            borderRadius: '14px',
            padding: '18px 20px',
            marginBottom: '20px',
            color: '#fef3c7',
          }}
        >
          <div style={{ fontWeight: 800, fontSize: '14px', marginBottom: '6px' }}>
            One-time setup needed: create `invoices` table in Supabase SQL Editor
          </div>
          <p style={{ fontSize: '12.5px', color: '#fde68a', margin: '0 0 10px' }}>
            Run this SQL once in Supabase → SQL Editor, then click Refresh below:
          </p>
          <pre
            style={{
              background: '#090d0f',
              color: '#34d399',
              padding: '12px',
              borderRadius: '8px',
              fontSize: '12px',
              overflowX: 'auto',
              margin: '0 0 12px',
            }}
          >
            {INVOICES_TABLE_SQL}
          </pre>
          <button
            type="button"
            onClick={loadInvoices}
            style={{
              background: '#fbbf24',
              color: '#111827',
              border: 'none',
              borderRadius: '8px',
              padding: '7px 14px',
              fontSize: '12px',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            Refresh After Creating Table
          </button>
        </div>
      )}

      {/* KPI Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: '14px',
          marginBottom: '20px',
        }}
      >
        {[
          { label: 'Total Invoices', value: String(kpis.total), color: '#e2e8f0' },
          { label: 'Total Billed', value: formatMoney(kpis.billed, '$', 'USD'), color: '#38bdf8' },
          { label: 'Collected', value: formatMoney(kpis.collected, '$', 'USD'), color: '#34d399' },
          { label: 'Pending Balance', value: formatMoney(kpis.balance, '$', 'USD'), color: '#fbbf24' },
          { label: 'Paid / Closed', value: String(kpis.closedCount), color: '#00e599' },
        ].map((k) => (
          <div
            key={k.label}
            style={{
              background: 'rgba(15, 23, 42, 0.6)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '12px',
              padding: '14px 16px',
            }}
          >
            <div style={{ fontSize: '11px', textTransform: 'uppercase', color: '#94a3b8', fontWeight: 700 }}>{k.label}</div>
            <div style={{ fontSize: '20px', fontWeight: 800, color: k.color, marginTop: '4px' }}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '16px' }}>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search invoice #, buyer, company or email..."
          style={{ ...inputStyle, maxWidth: '340px' }}
        />
        {(['all', 'draft', 'issued', 'partial', 'paid', 'closed'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            style={{
              padding: '7px 13px',
              borderRadius: '999px',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              border: statusFilter === st ? '1px solid #00e599' : '1px solid rgba(255,255,255,0.1)',
              background: statusFilter === st ? 'rgba(0, 229, 153, 0.16)' : 'rgba(255,255,255,0.04)',
              color: statusFilter === st ? '#00e599' : '#cbd5e1',
              textTransform: 'capitalize',
            }}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Invoices List */}
      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>Loading invoices...</div>
      ) : filtered.length === 0 ? (
        <div
          style={{
            background: 'rgba(15, 23, 42, 0.45)',
            border: '1px dashed rgba(255,255,255,0.15)',
            borderRadius: '14px',
            padding: '48px 24px',
            textAlign: 'center',
            color: '#94a3b8',
          }}
        >
          <div style={{ fontSize: '16px', fontWeight: 700, color: '#fff', marginBottom: '6px' }}>
            No invoices yet
          </div>
          <p style={{ fontSize: '13px', margin: '0 0 16px' }}>
            Click &ldquo;+ Create Custom Invoice&rdquo; or open any inquiry in Inquiries &amp; RFQs to start.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filtered.map((inv) => {
            const totals = calculateInvoiceTotals(inv);
            const meta = INVOICE_STATUS_META[inv.status] || INVOICE_STATUS_META.issued;
            const sym = inv.currencySymbol || '$';
            const code = inv.currency || 'USD';
            const pct = totals.grandTotal > 0 ? Math.min(100, Math.round((totals.totalPaid / totals.grandTotal) * 100)) : 0;

            return (
              <div
                key={inv.id}
                style={{
                  background: 'rgba(15, 23, 42, 0.6)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '14px',
                  padding: '18px 20px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '16px', fontWeight: 800, color: '#fff' }}>{inv.id}</span>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 800,
                          padding: '2px 9px',
                          borderRadius: '999px',
                          color: meta.color,
                          background: meta.bg,
                          border: `1px solid ${meta.border}`,
                        }}
                      >
                        {meta.label}
                      </span>
                      <span style={{ fontSize: '11px', color: '#94a3b8' }}>{inv.invoiceType}</span>
                    </div>
                    <div style={{ color: '#e2e8f0', fontSize: '13.5px', fontWeight: 600, marginTop: '6px' }}>
                      {inv.company || inv.buyerName} {inv.company && inv.buyerName ? `• ${inv.buyerName}` : ''}
                    </div>
                    <div style={{ color: '#94a3b8', fontSize: '12px', marginTop: '2px' }}>
                      {inv.email || 'No email'} &bull; Issued {inv.issueDate} &bull; Due {inv.dueDate}
                      {inv.emailHistory?.length ? ` • ${inv.emailHistory.length} email(s) logged` : ''}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right', minWidth: '210px' }}>
                    <div style={{ fontSize: '18px', fontWeight: 900, color: '#fff' }}>
                      {formatMoney(totals.grandTotal, sym, code)}
                    </div>
                    <div style={{ fontSize: '12px', color: '#34d399', marginTop: '2px' }}>
                      Paid: {formatMoney(totals.totalPaid, sym, code)} ({pct}%)
                    </div>
                    <div style={{ fontSize: '12px', color: totals.remainingBalance > 0 ? '#fbbf24' : '#34d399' }}>
                      Balance: {formatMoney(totals.remainingBalance, sym, code)}
                    </div>
                    {inv.initialDepositAmount > 0 && (
                      <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
                        Initial Deposit: {formatMoney(inv.initialDepositAmount, sym, code)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '14px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <button
                    type="button"
                    onClick={() => openEditModal(inv)}
                    style={{ padding: '7px 13px', borderRadius: '8px', background: 'rgba(255,255,255,0.06)', color: '#fff', border: '1px solid rgba(255,255,255,0.12)', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                  >
                    Edit Invoice
                  </button>
                  <button
                    type="button"
                    onClick={() => openPaymentModal(inv)}
                    style={{ padding: '7px 13px', borderRadius: '8px', background: 'rgba(0, 229, 153, 0.14)', color: '#00e599', border: '1px solid rgba(0, 229, 153, 0.35)', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                  >
                    Payments / Close
                  </button>
                  <Link
                    href={`/invoice?id=${encodeURIComponent(inv.id)}`}
                    target="_blank"
                    style={{ padding: '7px 13px', borderRadius: '8px', background: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8', border: '1px solid rgba(56, 189, 248, 0.3)', fontSize: '12px', fontWeight: 700, textDecoration: 'none' }}
                  >
                    View / Print PDF
                  </Link>
                  <button
                    type="button"
                    onClick={() => openQuickEmailModal(inv)}
                    style={{ padding: '7px 13px', borderRadius: '8px', background: 'rgba(168, 85, 247, 0.14)', color: '#d8b4fe', border: '1px solid rgba(168, 85, 247, 0.35)', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                  >
                    Send Email
                  </button>
                  <button
                    type="button"
                    onClick={() => copyShareLink(inv.id)}
                    style={{ padding: '7px 13px', borderRadius: '8px', background: 'rgba(255,255,255,0.04)', color: '#cbd5e1', border: '1px solid rgba(255,255,255,0.1)', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Copy Link
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(inv)}
                    style={{ marginLeft: 'auto', padding: '7px 12px', borderRadius: '8px', background: 'rgba(248, 113, 113, 0.1)', color: '#f87171', border: '1px solid rgba(248, 113, 113, 0.25)', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {showEditor && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.78)',
            backdropFilter: 'blur(6px)',
            zIndex: 99999,
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'center',
            overflowY: 'auto',
            padding: '28px 16px',
          }}
        >
          <form
            onSubmit={handleSaveInvoice}
            style={{
              width: '100%',
              maxWidth: '920px',
              background: '#0f172a',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '16px',
              padding: '24px',
              color: '#fff',
              boxShadow: '0 24px 60px rgba(0,0,0,0.75)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h2 style={{ margin: 0, fontSize: '19px', fontWeight: 800 }}>
                {editingId ? `Edit Invoice ${editingId}` : 'Create Custom Invoice'}
              </h2>
              <button
                type="button"
                onClick={() => setShowEditor(false)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '20px', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>

            {/* Document & Dates */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px', marginBottom: '16px' }}>
              <div>
                <label style={labelStyle}>Document Type</label>
                <select
                  value={draft.invoiceType}
                  onChange={(e) => setDraft({ ...draft, invoiceType: e.target.value as any })}
                  style={inputStyle}
                >
                  <option value="PROFORMA INVOICE">Proforma Invoice</option>
                  <option value="COMMERCIAL INVOICE">Commercial Invoice</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Status</label>
                <select
                  value={draft.status}
                  onChange={(e) => setDraft({ ...draft, status: e.target.value as InvoiceStatus })}
                  style={inputStyle}
                >
                  <option value="draft">Draft</option>
                  <option value="issued">Issued</option>
                  <option value="partial">Partial Paid</option>
                  <option value="paid">Paid in Full</option>
                  <option value="closed">Closed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Issue Date</label>
                <input type="date" value={draft.issueDate} onChange={(e) => setDraft({ ...draft, issueDate: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Due Date</label>
                <input type="date" value={draft.dueDate} onChange={(e) => setDraft({ ...draft, dueDate: e.target.value })} style={inputStyle} />
              </div>
            </div>

            {/* Buyer Info */}
            <div style={{ fontSize: '12px', fontWeight: 800, color: '#00e599', marginBottom: '8px', textTransform: 'uppercase' }}>
              Buyer Details
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '16px' }}>
              <div>
                <label style={labelStyle}>Buyer Name *</label>
                <input type="text" value={draft.buyerName} onChange={(e) => setDraft({ ...draft, buyerName: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Brand / Company</label>
                <input type="text" value={draft.company} onChange={(e) => setDraft({ ...draft, company: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Email (for optional updates)</label>
                <input type="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Phone / WhatsApp</label>
                <input type="text" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Country</label>
                <input type="text" value={draft.country} onChange={(e) => setDraft({ ...draft, country: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Address</label>
                <input type="text" value={draft.address || ''} onChange={(e) => setDraft({ ...draft, address: e.target.value })} style={inputStyle} />
              </div>
            </div>

            {/* Line Items */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 800, color: '#00e599', textTransform: 'uppercase' }}>
                Line Items &amp; Rates
              </span>
              <button
                type="button"
                onClick={() => setDraft((p) => ({ ...p, items: [...p.items, emptyItem()] }))}
                style={{ padding: '5px 11px', borderRadius: '6px', background: 'rgba(0,229,153,0.14)', color: '#00e599', border: '1px solid rgba(0,229,153,0.35)', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
              >
                + Add Item Row
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
              {draft.items.map((item, idx) => {
                const lineTotal = (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
                return (
                  <div
                    key={item.id}
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '10px',
                      padding: '10px',
                      display: 'grid',
                      gridTemplateColumns: '2fr 0.7fr 0.8fr 0.8fr auto',
                      gap: '8px',
                      alignItems: 'end',
                    }}
                  >
                    <div>
                      <label style={labelStyle}>Item Description *</label>
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => updateItem(idx, { description: e.target.value })}
                        placeholder="e.g. 500 GSM Boxy Hoodie"
                        style={inputStyle}
                      />
                      <input
                        type="text"
                        value={item.specs || ''}
                        onChange={(e) => updateItem(idx, { specs: e.target.value })}
                        placeholder="Optional specs (fabric, sizes, branding)"
                        style={{ ...inputStyle, marginTop: '6px', fontSize: '12px' }}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Qty</label>
                      <input
                        type="number"
                        min={1}
                        placeholder="0"
                        value={item.quantity === 0 ? '' : item.quantity}
                        onChange={(e) => updateItem(idx, { quantity: e.target.value === '' ? 0 : Number(e.target.value) })}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Unit Rate ({draft.currencySymbol})</label>
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        placeholder="0.00"
                        value={item.unitPrice === 0 ? '' : item.unitPrice}
                        onChange={(e) => updateItem(idx, { unitPrice: e.target.value === '' ? 0 : Number(e.target.value) })}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Line Total</label>
                      <div style={{ padding: '9px 6px', fontWeight: 800, fontSize: '13px', color: '#34d399' }}>
                        {draft.currencySymbol}{lineTotal.toFixed(2)}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={draft.items.length <= 1}
                      onClick={() => setDraft((p) => ({ ...p, items: p.items.filter((_, i) => i !== idx) }))}
                      style={{
                        padding: '9px 10px',
                        borderRadius: '8px',
                        border: '1px solid rgba(248,113,113,0.3)',
                        background: 'rgba(248,113,113,0.1)',
                        color: '#f87171',
                        cursor: draft.items.length <= 1 ? 'not-allowed' : 'pointer',
                        opacity: draft.items.length <= 1 ? 0.4 : 1,
                      }}
                    >
                      ×
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Pricing, Shipping, Initial Deposit */}
            <div style={{ fontSize: '12px', fontWeight: 800, color: '#00e599', marginBottom: '8px', textTransform: 'uppercase' }}>
              Discount, Shipping &amp; Initial Deposit
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px', marginBottom: '16px' }}>
              <div>
                <label style={labelStyle}>Discount Type</label>
                <select
                  value={draft.discountType}
                  onChange={(e) => setDraft({ ...draft, discountType: e.target.value as 'percent' | 'fixed' })}
                  style={inputStyle}
                >
                  <option value="percent">Percent (%)</option>
                  <option value="fixed">Fixed ({draft.currencySymbol})</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Discount Value</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  placeholder="0"
                  value={draft.discountValue === 0 ? '' : draft.discountValue}
                  onChange={(e) => setDraft({ ...draft, discountValue: e.target.value === '' ? 0 : Number(e.target.value) })}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Shipping / Courier ({draft.currencySymbol})</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  placeholder="0.00"
                  value={draft.shippingCost === 0 ? '' : draft.shippingCost}
                  onChange={(e) => setDraft({ ...draft, shippingCost: e.target.value === '' ? 0 : Number(e.target.value) })}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Extra Label</label>
                <input
                  type="text"
                  value={draft.taxOrOtherLabel}
                  onChange={(e) => setDraft({ ...draft, taxOrOtherLabel: e.target.value })}
                  placeholder="Sample / Tax / Fee"
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Extra Amount ({draft.currencySymbol})</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={draft.taxOrOtherAmount === 0 ? '' : draft.taxOrOtherAmount}
                  onChange={(e) => setDraft({ ...draft, taxOrOtherAmount: e.target.value === '' ? 0 : Number(e.target.value) })}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ ...labelStyle, color: '#fbbf24' }}>Initial Deposit ({draft.currencySymbol}) *</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  placeholder="0.00"
                  value={draft.initialDepositAmount === 0 ? '' : draft.initialDepositAmount}
                  onChange={(e) => setDraft({ ...draft, initialDepositAmount: e.target.value === '' ? 0 : Number(e.target.value) })}
                  style={{ ...inputStyle, borderColor: 'rgba(251, 191, 36, 0.5)' }}
                />
              </div>
            </div>

            {/* Live Preview Box */}
            <div
              style={{
                background: 'rgba(0,0,0,0.35)',
                border: '1px solid rgba(52,211,153,0.28)',
                borderRadius: '10px',
                padding: '12px 16px',
                display: 'flex',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                marginBottom: '16px',
                fontSize: '13px',
              }}
            >
              <span>Subtotal: <strong>{formatMoney(draftTotals.subtotal, draft.currencySymbol, draft.currency)}</strong></span>
              <span>Discount: <strong style={{ color: '#34d399' }}>-{formatMoney(draftTotals.discountAmount, draft.currencySymbol, draft.currency)}</strong></span>
              <span>Grand Total: <strong style={{ color: '#fff', fontSize: '15px' }}>{formatMoney(draftTotals.grandTotal, draft.currencySymbol, draft.currency)}</strong></span>
              <span>Initial Deposit: <strong style={{ color: '#fbbf24' }}>{formatMoney(draft.initialDepositAmount, draft.currencySymbol, draft.currency)}</strong></span>
              <span>After Deposit: <strong style={{ color: '#38bdf8' }}>{formatMoney(Math.max(0, draftTotals.grandTotal - draft.initialDepositAmount), draft.currencySymbol, draft.currency)}</strong></span>
            </div>

            {/* Terms & Bank */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px', marginBottom: '14px' }}>
              <div>
                <label style={labelStyle}>Payment Terms Text</label>
                <input type="text" value={draft.paymentTerms} onChange={(e) => setDraft({ ...draft, paymentTerms: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Shipment Mode</label>
                <input type="text" value={draft.shipmentMode} onChange={(e) => setDraft({ ...draft, shipmentMode: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Lead Time</label>
                <input type="text" value={draft.leadTime} onChange={(e) => setDraft({ ...draft, leadTime: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Beneficiary Name</label>
                <input
                  type="text"
                  value={draft.bankAccountName}
                  onChange={(e) => setDraft({ ...draft, bankAccountName: e.target.value })}
                  placeholder="Bin Rasool Enterprises"
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Bank Name</label>
                <input type="text" value={draft.bankName} onChange={(e) => setDraft({ ...draft, bankName: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Account / IBAN</label>
                <input type="text" value={draft.bankIban} onChange={(e) => setDraft({ ...draft, bankIban: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>SWIFT / BIC</label>
                <input type="text" value={draft.bankSwift} onChange={(e) => setDraft({ ...draft, bankSwift: e.target.value })} style={inputStyle} />
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle}>Visible Notes / Special Instructions on Invoice</label>
              <textarea
                rows={2}
                value={draft.buyerNotes || ''}
                onChange={(e) => setDraft({ ...draft, buyerNotes: e.target.value })}
                placeholder="Size breakdown, packing notes, payment instructions..."
                style={inputStyle}
              />
            </div>

            {/* Optional Email Checkbox */}
            <div
              style={{
                background: 'rgba(56, 189, 248, 0.08)',
                border: '1px solid rgba(56, 189, 248, 0.28)',
                borderRadius: '10px',
                padding: '12px 14px',
                marginBottom: '18px',
              }}
            >
              <label style={{ display: 'flex', alignItems: 'center', gap: '9px', cursor: 'pointer', fontSize: '13px', fontWeight: 700, color: '#e2e8f0' }}>
                <input
                  type="checkbox"
                  checked={sendEmailOnSave}
                  onChange={(e) => setSendEmailOnSave(e.target.checked)}
                  style={{ accentColor: '#00e599', width: '16px', height: '16px' }}
                />
                <span>Send email notification to customer ({draft.email || 'no email set'})</span>
              </label>
              {sendEmailOnSave && (
                <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div>
                    <label style={labelStyle}>Send &amp; Reply From</label>
                    <select
                      value={editorSenderAccount}
                      onChange={(e) => setEditorSenderAccount(e.target.value as 'sales' | 'info' | 'noreply')}
                      style={inputStyle}
                    >
                      <option value="sales">sales@binrasoolenterprises.com (Sales)</option>
                      <option value="info">info@binrasoolenterprises.com (General / Info)</option>
                      <option value="noreply">noreply@binrasoolenterprises.com (No-Reply)</option>
                    </select>
                  </div>
                  <textarea
                    rows={2}
                    value={customEmailNote}
                    onChange={(e) => setCustomEmailNote(e.target.value)}
                    placeholder="Optional custom note to include in the email..."
                    style={inputStyle}
                  />
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setShowEditor(false)}
                style={{ padding: '10px 18px', borderRadius: '8px', background: 'rgba(255,255,255,0.06)', color: '#cbd5e1', border: '1px solid rgba(255,255,255,0.12)', fontWeight: 700, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                style={{ padding: '10px 22px', borderRadius: '8px', background: '#00e599', color: '#05140d', border: 'none', fontWeight: 800, cursor: saving ? 'wait' : 'pointer' }}
              >
                {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Invoice'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* PAYMENTS & CLOSE MODAL */}
      {activePayInvoice && (() => {
        const totals = calculateInvoiceTotals(activePayInvoice);
        const sym = activePayInvoice.currencySymbol || '$';
        const code = activePayInvoice.currency || 'USD';
        const pct = totals.grandTotal > 0 ? Math.min(100, Math.round((totals.totalPaid / totals.grandTotal) * 100)) : 0;

        return (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.78)',
              backdropFilter: 'blur(6px)',
              zIndex: 99999,
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'center',
              overflowY: 'auto',
              padding: '28px 16px',
            }}
          >
            <div
              style={{
                width: '100%',
                maxWidth: '680px',
                background: '#0f172a',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: '16px',
                padding: '24px',
                color: '#fff',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>
                    Payments — {activePayInvoice.id}
                  </h2>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                    {activePayInvoice.company || activePayInvoice.buyerName} ({activePayInvoice.email || 'no email'})
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePayInvoice(null)}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '20px', cursor: 'pointer' }}
                >
                  ×
                </button>
              </div>

              {/* Balance summary */}
              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '14px', marginBottom: '16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '12.5px' }}>
                  <div>
                    <div style={{ color: '#94a3b8' }}>Grand Total</div>
                    <div style={{ fontWeight: 800, fontSize: '15px' }}>{formatMoney(totals.grandTotal, sym, code)}</div>
                  </div>
                  <div>
                    <div style={{ color: '#94a3b8' }}>Total Paid</div>
                    <div style={{ fontWeight: 800, fontSize: '15px', color: '#34d399' }}>{formatMoney(totals.totalPaid, sym, code)}</div>
                  </div>
                  <div>
                    <div style={{ color: '#94a3b8' }}>Remaining Balance</div>
                    <div style={{ fontWeight: 800, fontSize: '15px', color: totals.remainingBalance > 0 ? '#fbbf24' : '#34d399' }}>
                      {formatMoney(totals.remainingBalance, sym, code)}
                    </div>
                  </div>
                </div>
                <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '999px', overflow: 'hidden', marginTop: '12px' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: '#00e599', transition: 'width 0.25s ease' }} />
                </div>
              </div>

              {/* Payment History */}
              <div style={{ marginBottom: '18px' }}>
                <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '8px' }}>
                  Payment History ({activePayInvoice.payments?.length || 0})
                </div>
                {!activePayInvoice.payments?.length ? (
                  <div style={{ fontSize: '12.5px', color: '#64748b', padding: '10px', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '8px' }}>
                    No payments recorded yet.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {activePayInvoice.payments.map((p) => (
                      <div
                        key={p.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '9px 12px',
                          background: 'rgba(255,255,255,0.03)',
                          borderRadius: '8px',
                          border: '1px solid rgba(255,255,255,0.07)',
                          fontSize: '12.5px',
                        }}
                      >
                        <div>
                          <strong style={{ color: '#34d399' }}>{formatMoney(p.amount, sym, code)}</strong>
                          <span style={{ color: '#94a3b8' }}> &bull; {p.date} &bull; {p.method}</span>
                          {p.reference && <span style={{ color: '#cbd5e1' }}> &bull; Ref: {p.reference}</span>}
                          {p.note && <div style={{ fontSize: '11px', color: '#94a3b8' }}>{p.note}</div>}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemovePayment(p.id)}
                          disabled={payBusy}
                          style={{ background: 'none', border: 'none', color: '#f87171', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Record New Payment */}
              <form onSubmit={handleRecordPayment} style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '16px', marginBottom: '16px' }}>
                <div style={{ fontSize: '12px', fontWeight: 800, color: '#00e599', textTransform: 'uppercase', marginBottom: '10px' }}>
                  Record Payment Received
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px', marginBottom: '10px' }}>
                  <div>
                    <label style={labelStyle}>Amount ({sym}) *</label>
                    <input type="number" min="0.01" step="0.01" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} style={inputStyle} required />
                  </div>
                  <div>
                    <label style={labelStyle}>Date</label>
                    <input type="date" value={payDate} onChange={(e) => setPayDate(e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Method</label>
                    <select value={payMethod} onChange={(e) => setPayMethod(e.target.value)} style={inputStyle}>
                      <option value="Bank Wire T/T">Bank Wire T/T</option>
                      <option value="Wise">Wise</option>
                      <option value="Payoneer">Payoneer</option>
                      <option value="Western Union">Western Union</option>
                      <option value="Cash">Cash</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Reference / Slip #</label>
                    <input type="text" value={payRef} onChange={(e) => setPayRef(e.target.value)} placeholder="TXN ID" style={inputStyle} />
                  </div>
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <input type="text" value={payNote} onChange={(e) => setPayNote(e.target.value)} placeholder="Optional payment note..." style={inputStyle} />
                </div>

                {/* Email toggle for payment & close */}
                <div style={{ background: 'rgba(56, 189, 248, 0.08)', border: '1px solid rgba(56, 189, 248, 0.25)', borderRadius: '8px', padding: '10px 12px', marginBottom: '12px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={paySendEmail}
                      onChange={(e) => setPaySendEmail(e.target.checked)}
                      style={{ accentColor: '#00e599', width: '15px', height: '15px' }}
                    />
                    <span>Send email update to customer ({activePayInvoice.email || 'no email set'})</span>
                  </label>
                  {paySendEmail && (
                    <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div>
                        <label style={labelStyle}>Send &amp; Reply From</label>
                        <select
                          value={paySenderAccount}
                          onChange={(e) => setPaySenderAccount(e.target.value as 'sales' | 'info' | 'noreply')}
                          style={inputStyle}
                        >
                          <option value="sales">sales@binrasoolenterprises.com (Sales)</option>
                          <option value="info">info@binrasoolenterprises.com (General / Info)</option>
                          <option value="noreply">noreply@binrasoolenterprises.com (No-Reply)</option>
                        </select>
                      </div>
                      <input
                        type="text"
                        value={payEmailNote}
                        onChange={(e) => setPayEmailNote(e.target.value)}
                        placeholder="Optional message in email..."
                        style={inputStyle}
                      />
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  {activePayInvoice.status === 'closed' ? (
                    <button
                      type="button"
                      disabled={payBusy}
                      onClick={() => handleCloseOrReopen(activePayInvoice, false)}
                      style={{ padding: '9px 14px', borderRadius: '8px', background: 'rgba(251,191,36,0.14)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.35)', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                    >
                      Reopen Invoice
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={payBusy}
                      onClick={() => handleCloseOrReopen(activePayInvoice, true)}
                      style={{ padding: '9px 14px', borderRadius: '8px', background: 'rgba(0,229,153,0.16)', color: '#00e599', border: '1px solid rgba(0,229,153,0.4)', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                    >
                      Close Invoice (Final Payment Done)
                    </button>
                  )}

                  <button
                    type="submit"
                    disabled={payBusy}
                    style={{ padding: '9px 18px', borderRadius: '8px', background: '#00e599', color: '#05140d', border: 'none', fontSize: '13px', fontWeight: 800, cursor: payBusy ? 'wait' : 'pointer' }}
                  >
                    {payBusy ? 'Saving...' : 'Save Payment'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}

      {/* QUICK SEND EMAIL MODAL */}
      {emailModalInvoice && (
        <div
          onClick={() => !sendingQuickEmail && setEmailModalInvoice(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.78)',
            backdropFilter: 'blur(6px)',
            zIndex: 99999,
            display: 'grid',
            placeItems: 'center',
            padding: '20px',
          }}
        >
          <form
            onSubmit={handleSendQuickEmail}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '520px',
              background: '#0f172a',
              border: '1px solid rgba(0, 229, 153, 0.35)',
              borderRadius: '16px',
              padding: '24px',
              color: '#fff',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.75)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>
                  Send Invoice Email — {emailModalInvoice.id}
                </h2>
                <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
                  To: <strong style={{ color: '#e2e8f0' }}>{emailModalInvoice.email || 'No buyer email saved'}</strong>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEmailModalInvoice(null)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '20px', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
                <div>
                  <label style={labelStyle}>Send From Email</label>
                  <select
                    value={quickSenderAccount}
                    onChange={(e) => {
                      const val = e.target.value as 'sales' | 'info' | 'noreply';
                      setQuickSenderAccount(val);
                      setQuickReplyTo(val === 'info' ? 'info@binrasoolenterprises.com' : 'sales@binrasoolenterprises.com');
                    }}
                    style={inputStyle}
                  >
                    <option value="noreply">noreply@binrasoolenterprises.com (No-Reply)</option>
                    <option value="sales">sales@binrasoolenterprises.com (Sales)</option>
                    <option value="info">info@binrasoolenterprises.com (General / Info)</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Reply-To Email</label>
                  <input
                    type="email"
                    value={quickReplyTo}
                    onChange={(e) => setQuickReplyTo(e.target.value)}
                    placeholder="sales@binrasoolenterprises.com"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Subject</label>
                <input
                  type="text"
                  value={quickSubject}
                  onChange={(e) => setQuickSubject(e.target.value)}
                  required
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Custom Message / Note (optional)</label>
                <textarea
                  rows={4}
                  value={quickMessage}
                  onChange={(e) => setQuickMessage(e.target.value)}
                  placeholder="Write any custom message to include above the invoice summary table..."
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                disabled={sendingQuickEmail}
                onClick={() => setEmailModalInvoice(null)}
                style={{ padding: '9px 16px', borderRadius: '8px', background: 'rgba(255,255,255,0.06)', color: '#cbd5e1', border: '1px solid rgba(255,255,255,0.12)', fontWeight: 700, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={sendingQuickEmail || !emailModalInvoice.email}
                style={{ padding: '9px 20px', borderRadius: '8px', background: '#00e599', color: '#05140d', border: 'none', fontWeight: 800, cursor: sendingQuickEmail || !emailModalInvoice.email ? 'not-allowed' : 'pointer', opacity: !emailModalInvoice.email ? 0.5 : 1 }}
              >
                {sendingQuickEmail ? 'Sending...' : 'Send Email Now'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CUSTOM CONFIRMATION POPUP MODAL */}
      {confirmModal && (
        <div
          onClick={() => !confirmBusy && setConfirmModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.72)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            zIndex: 100001,
            display: 'grid',
            placeItems: 'center',
            padding: '20px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '420px',
              background: '#0f172a',
              border:
                confirmModal.tone === 'danger'
                  ? '1px solid rgba(248, 113, 113, 0.35)'
                  : '1px solid rgba(251, 191, 36, 0.38)',
              borderRadius: '16px',
              padding: '24px',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.78)',
              color: '#fff',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                  background:
                    confirmModal.tone === 'danger'
                      ? 'rgba(248, 113, 113, 0.14)'
                      : 'rgba(251, 191, 36, 0.14)',
                  border:
                    confirmModal.tone === 'danger'
                      ? '1px solid rgba(248, 113, 113, 0.3)'
                      : '1px solid rgba(251, 191, 36, 0.3)',
                  color: confirmModal.tone === 'danger' ? '#f87171' : '#fbbf24',
                  fontSize: '18px',
                  fontWeight: 900,
                }}
              >
                {confirmModal.tone === 'danger' ? '!' : '?'}
              </div>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#f8fafc' }}>
                {confirmModal.title}
              </h3>
            </div>

            <p style={{ margin: '0 0 22px', fontSize: '13.5px', lineHeight: 1.55, color: '#94a3b8' }}>
              {confirmModal.message}
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                disabled={confirmBusy}
                onClick={() => setConfirmModal(null)}
                style={{
                  padding: '9px 16px',
                  borderRadius: '8px',
                  background: 'rgba(255, 255, 255, 0.06)',
                  color: '#cbd5e1',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: confirmBusy ? 'not-allowed' : 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={confirmBusy}
                onClick={async () => {
                  setConfirmBusy(true);
                  try {
                    await confirmModal.onConfirm();
                    setConfirmModal(null);
                  } finally {
                    setConfirmBusy(false);
                  }
                }}
                style={{
                  padding: '9px 18px',
                  borderRadius: '8px',
                  background: confirmModal.tone === 'danger' ? '#ef4444' : '#f59e0b',
                  color: confirmModal.tone === 'danger' ? '#ffffff' : '#0f172a',
                  border: 'none',
                  fontSize: '13px',
                  fontWeight: 800,
                  cursor: confirmBusy ? 'wait' : 'pointer',
                }}
              >
                {confirmBusy ? 'Please wait...' : confirmModal.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
