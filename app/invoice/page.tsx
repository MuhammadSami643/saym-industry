"use client";

import { useSearchParams } from 'next/navigation';
import { Suspense, useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeftIcon } from '@/app/components/AdminIcons';
import {
  DEFAULT_BANK_DETAILS,
  INVOICE_STATUS_META,
  InvoiceRecord,
  calculateInvoiceTotals,
} from '@/app/lib/invoicesTypes';

function parseQuantity(raw: string): number {
  const match = raw.match(/(\d+)[\s\-–]*(\d+)?/);
  if (!match) return 250;
  const first = parseInt(match[1], 10);
  const second = match[2] ? parseInt(match[2], 10) : first;
  return Math.round((first + second) / 2);
}

function parseNotes(raw: string): React.ReactNode[] {
  if (!raw) return [];
  const lines = raw.split('\n').filter((l) => l.trim() !== '');
  return lines.map((line, idx) => {
    const colonIdx = line.indexOf(':');
    if (colonIdx > 0) {
      const label = line.slice(0, colonIdx + 1);
      const value = line.slice(colonIdx + 1);
      return (
        <div key={idx} style={{ marginTop: '2px', display: 'flex', gap: '4px', alignItems: 'baseline' }}>
          <span style={{ fontWeight: 800, color: '#64748b' }}>{label}</span>
          <span style={{ color: '#64748b', fontStyle: 'italic' }}>{value}</span>
        </div>
      );
    }
    return <div key={idx} style={{ marginTop: '2px', color: '#64748b', fontStyle: 'italic' }}>{line}</div>;
  });
}

function InvoiceContent() {
  const searchParams = useSearchParams();
  const invoiceIdParam = searchParams.get('id');

  const [savedInvoice, setSavedInvoice] = useState<InvoiceRecord | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(invoiceIdParam));
  const [loadError, setLoadError] = useState<string>('');
  const [fallbackNo, setFallbackNo] = useState('');
  const [fallbackDate, setFallbackDate] = useState('');

  useEffect(() => {
    if (!invoiceIdParam) {
      setFallbackNo(`BRE-PI-${Date.now().toString().slice(-6)}`);
      setFallbackDate(new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }));
      return;
    }

    let cancelled = false;
    setLoading(true);
    setLoadError('');
    fetch(`/api/invoices?id=${encodeURIComponent(invoiceIdParam)}`, { cache: 'no-store' })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Invoice not found');
        if (!cancelled) setSavedInvoice(data.invoice);
      })
      .catch((err) => {
        if (!cancelled) setLoadError(err?.message || 'Unable to load invoice');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [invoiceIdParam]);

  useEffect(() => {
    if (!savedInvoice) return;
    const label =
      savedInvoice.invoiceType === 'COMMERCIAL INVOICE' ? 'Commercial Invoice' : 'Proforma Invoice';
    document.title = `${label} | Bin Rasool Enterprises`;
  }, [savedInvoice]);

  if (loading) {
    return <div style={{ padding: '60px', textAlign: 'center', color: '#475569' }}>Loading invoice...</div>;
  }

  if (invoiceIdParam && loadError) {
    return (
      <div style={{ padding: '60px 20px', textAlign: 'center', maxWidth: '520px', margin: '0 auto' }}>
        <h2 style={{ color: '#0f172a', marginBottom: '8px' }}>Invoice Not Found</h2>
        <p style={{ color: '#64748b', marginBottom: '20px' }}>{loadError}</p>
        <Link href="/contact-us" style={{ color: '#d97706', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <ArrowLeftIcon size={14} />
          <span>Back to Contact Us</span>
        </Link>
      </div>
    );
  }

  // Legacy query-param fallback when no ?id= is provided
  const inv: InvoiceRecord = savedInvoice || {
    id: fallbackNo || 'BRE-PI-DRAFT',
    invoiceType: 'PROFORMA INVOICE',
    status: 'draft',
    issueDate: fallbackDate,
    dueDate: 'Valid for 30 Days',
    validityDays: 30,
    buyerName: searchParams.get('name') || 'International Partner',
    company: searchParams.get('company') || 'Apparel Label',
    email: searchParams.get('email') || 'buyer@brand.com',
    phone: searchParams.get('phone') || '+1 555 0192',
    country: searchParams.get('country') || 'United States',
    incoterm: 'Express Courier Door Delivery',
    shipmentMode: 'DHL / UPS / FedEx Express Air',
    paymentTerms: 'Custom Deposit T/T, Balance Before Dispatch',
    leadTime: '3–4 Weeks after sample approval',
    currency: searchParams.get('currency') || 'USD',
    currencySymbol: searchParams.get('symbol') || '$',
    items: [
      {
        id: 'legacy-1',
        description: searchParams.get('garment') || 'Heavyweight Custom Hoodie (450 GSM French Terry)',
        specs: 'Custom cut & sew production with OEM private label woven neck tags, care labels and polybag packaging.',
        quantity: parseQuantity(searchParams.get('quantity') || '250'),
        unitPrice: parseFloat(searchParams.get('unitCost') || '16.50'),
      },
    ],
    discountType: 'percent',
    discountValue: 0,
    shippingCost: 0,
    taxOrOtherLabel: 'Other Charges',
    taxOrOtherAmount: 0,
    initialDepositAmount: 0,
    payments: [],
    ...DEFAULT_BANK_DETAILS,
    notes: searchParams.get('notes') || '',
    buyerNotes: '',
    techpackUrl: searchParams.get('techpackUrl') || '',
    emailHistory: [],
    createdAt: '',
    updatedAt: '',
  };

  const totals = calculateInvoiceTotals(inv);
  const sym = inv.currencySymbol || '$';
  const code = inv.currency || 'USD';
  const statusMeta = INVOICE_STATUS_META[inv.status] || INVOICE_STATUS_META.issued;

  return (
    <div style={{ background: '#f1f5f9', minHeight: '100vh', padding: '30px 16px' }}>
      {/* Action Header - Hidden during print */}
      <div className="no-print" style={{ maxWidth: '900px', margin: '0 auto 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <Link
          href={savedInvoice ? '/admin/invoices' : '/contact-us'}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '13px',
            fontWeight: 700,
            color: '#475569',
            textDecoration: 'none',
          }}
        >
          <ArrowLeftIcon size={14} />
          <span>{savedInvoice ? 'Back to Invoices Manager' : 'Back to Contact Us'}</span>
        </Link>

        <button
          type="button"
          onClick={() => window.print()}
          style={{
            background: '#0f172a',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            padding: '10px 20px',
            fontSize: '14px',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}
        >
          <span>Print / Save as PDF</span>
        </button>
      </div>

      {/* Printable Invoice Sheet */}
      <div
        className="invoice-sheet"
        style={{
          maxWidth: '900px',
          margin: '0 auto',
          background: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          padding: '44px 40px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
          color: '#1e293b',
        }}
      >
        {/* Top Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #0f172a', paddingBottom: '24px', marginBottom: '28px', gap: '20px', flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <img src="/images/site/logo.webp" alt="Bin Rasool Enterprises" style={{ height: '48px', width: 'auto', objectFit: 'contain' }} />
              <div>
                <h1 style={{ fontSize: '22px', fontWeight: 900, margin: 0, color: '#0f172a', letterSpacing: '0.02em' }}>
                  Bin Rasool Enterprises
                </h1>
                <div style={{ fontSize: '11px', textTransform: 'uppercase', color: '#d97706', fontWeight: 800, letterSpacing: '0.06em' }}>
                  Custom Sportswear, Streetwear &amp; Boxing Gear Exporter
                </div>
              </div>
            </div>
            <div style={{ fontSize: '12px', color: '#64748b', lineHeight: 1.9 }}>
              Pakki Kotli, Daska Road, Sialkot 51310, Pakistan<br />
              Sales: sales@binrasoolenterprises.com &bull; General: info@binrasoolenterprises.com<br />
              Web: www.binrasoolenterprises.com &bull; Export Reg: PK-SKT-788219-01
            </div>
          </div>

          <div style={{ background: '#f8fafc', padding: '12px 18px', borderRadius: '8px', border: '1px solid #e2e8f0', minWidth: '220px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: 800 }}>Document</span>
              <span style={{ fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '999px', background: '#0f172a', color: '#fff', textTransform: 'uppercase' }}>
                {statusMeta.label}
              </span>
            </div>
            <div style={{ fontSize: '16px', fontWeight: 900, color: '#0f172a', marginTop: '4px' }}>{inv.invoiceType}</div>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#d97706', marginTop: '4px' }}>{inv.id}</div>
            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>Issue Date: {inv.issueDate}</div>
            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>Due Date: {inv.dueDate}</div>
          </div>
        </div>

        {/* Buyer & Logistics */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', marginBottom: '28px', fontSize: '13px' }}>
          <div style={{ background: '#f8fafc', padding: '16px 18px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: 800, marginBottom: '6px' }}>Buyer / Consignee</div>
            <div style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>{inv.company || inv.buyerName}</div>
            {inv.buyerName && <div style={{ color: '#334155', marginTop: '2px' }}>Name: {inv.buyerName}</div>}
            {inv.email && <div style={{ color: '#64748b', marginTop: '2px' }}>Email: {inv.email}</div>}
            {inv.phone && <div style={{ color: '#64748b' }}>Phone/WhatsApp: {inv.phone}</div>}
            {inv.address && <div style={{ color: '#64748b' }}>Address: {inv.address}</div>}
            {inv.country && <div style={{ color: '#64748b', fontWeight: 600 }}>Country: {inv.country}</div>}
          </div>

          <div style={{ background: '#f8fafc', padding: '16px 18px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: 800, marginBottom: '6px' }}>Commercial Terms</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '4px 12px' }}>
              <span style={{ color: '#64748b' }}>Shipment Mode:</span>
              <strong style={{ color: '#0f172a' }}>{inv.shipmentMode}</strong>
              <span style={{ color: '#64748b' }}>Payment Terms:</span>
              <strong style={{ color: '#0f172a' }}>{inv.paymentTerms}</strong>
              <span style={{ color: '#64748b' }}>Lead Time:</span>
              <strong style={{ color: '#0f172a' }}>{inv.leadTime}</strong>
              {inv.initialDepositAmount > 0 && (
                <>
                  <span style={{ color: '#64748b' }}>Initial Deposit:</span>
                  <strong style={{ color: '#b45309' }}>{sym}{inv.initialDepositAmount.toFixed(2)} {code}</strong>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Itemized Table */}
        <div style={{ marginBottom: '26px', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: '#0f172a', color: '#ffffff' }}>
                <th style={{ padding: '11px 12px' }}>#</th>
                <th style={{ padding: '11px 12px' }}>Item Description &amp; Specs</th>
                <th style={{ padding: '11px 12px', textAlign: 'center' }}>Qty</th>
                <th style={{ padding: '11px 12px', textAlign: 'right' }}>Unit Price ({code})</th>
                <th style={{ padding: '11px 12px', textAlign: 'right' }}>Total ({code})</th>
              </tr>
            </thead>
            <tbody>
              {inv.items.map((item, idx) => {
                const lineTotal = (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
                return (
                  <tr key={item.id || idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '14px 12px', verticalAlign: 'top', fontWeight: 700 }}>{String(idx + 1).padStart(2, '0')}</td>
                    <td style={{ padding: '14px 12px', verticalAlign: 'top' }}>
                      <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '14px' }}>{item.description}</div>
                      {item.specs && <div style={{ fontSize: '12px', color: '#475569', marginTop: '3px' }}>{item.specs}</div>}
                    </td>
                    <td style={{ padding: '14px 12px', textAlign: 'center', verticalAlign: 'top', fontWeight: 700 }}>{item.quantity} pcs</td>
                    <td style={{ padding: '14px 12px', textAlign: 'right', verticalAlign: 'top' }}>{sym}{(Number(item.unitPrice) || 0).toFixed(2)}</td>
                    <td style={{ padding: '14px 12px', textAlign: 'right', verticalAlign: 'top', fontWeight: 800 }}>{sym}{lineTotal.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Notes + Totals */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '20px', alignItems: 'start', marginBottom: '28px' }}>
          <div>
            {(inv.buyerNotes || inv.notes) && (
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '14px 16px', fontSize: '12px' }}>
                <div style={{ fontWeight: 800, color: '#0f172a', marginBottom: '4px', textTransform: 'uppercase' }}>Notes / Instructions</div>
                {inv.buyerNotes && <div style={{ color: '#334155', whiteSpace: 'pre-line', marginBottom: inv.notes ? '8px' : 0 }}>{inv.buyerNotes}</div>}
                {inv.notes && <div style={{ whiteSpace: 'pre-line' }}>{parseNotes(inv.notes)}</div>}
              </div>
            )}

            {inv.payments?.length > 0 && (
              <div style={{ marginTop: '14px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '12px 14px', fontSize: '12px' }}>
                <div style={{ fontWeight: 800, color: '#166534', marginBottom: '6px', textTransform: 'uppercase' }}>Payments Received</div>
                {inv.payments.map((p) => (
                  <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', borderBottom: '1px dashed #bbf7d0' }}>
                    <span style={{ color: '#166534' }}>
                      {p.date} &bull; {p.method}{p.reference ? ` (${p.reference})` : ''}
                    </span>
                    <strong style={{ color: '#15803d' }}>{sym}{Number(p.amount).toFixed(2)}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ background: '#f8fafc', padding: '16px 20px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '13px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '7px' }}>
              <span style={{ color: '#64748b' }}>Subtotal:</span>
              <strong>{sym}{totals.subtotal.toFixed(2)} {code}</strong>
            </div>
            {totals.discountAmount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '7px', color: '#16a34a' }}>
                <span>Discount ({inv.discountType === 'percent' ? `${inv.discountValue}%` : 'Fixed'}):</span>
                <span>-{sym}{totals.discountAmount.toFixed(2)}</span>
              </div>
            )}
            {inv.shippingCost > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '7px' }}>
                <span style={{ color: '#64748b' }}>Shipping / Courier:</span>
                <strong>{sym}{inv.shippingCost.toFixed(2)}</strong>
              </div>
            )}
            {inv.taxOrOtherAmount !== 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '7px' }}>
                <span style={{ color: '#64748b' }}>{inv.taxOrOtherLabel || 'Other'}:</span>
                <strong>{sym}{inv.taxOrOtherAmount.toFixed(2)}</strong>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px solid #0f172a', paddingTop: '10px', marginTop: '8px', fontSize: '15px', fontWeight: 900, color: '#0f172a' }}>
              <span>Grand Total:</span>
              <span>{sym}{totals.grandTotal.toFixed(2)} {code}</span>
            </div>
            {inv.initialDepositAmount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '12.5px', color: '#b45309' }}>
                <span>Initial Deposit Required:</span>
                <strong>{sym}{inv.initialDepositAmount.toFixed(2)}</strong>
              </div>
            )}
            {totals.totalPaid > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px', fontSize: '12.5px', color: '#16a34a' }}>
                <span>Total Paid:</span>
                <strong>-{sym}{totals.totalPaid.toFixed(2)}</strong>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #cbd5e1', paddingTop: '8px', marginTop: '8px', fontSize: '14px', fontWeight: 900, color: totals.remainingBalance > 0 ? '#b45309' : '#16a34a' }}>
              <span>Balance Due:</span>
              <span>{sym}{totals.remainingBalance.toFixed(2)} {code}</span>
            </div>
          </div>
        </div>

        {/* Bank Details & Signature */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '20px', borderTop: '1px solid #e2e8f0', paddingTop: '22px', fontSize: '12px', color: '#475569' }}>
          <div>
            <div style={{ fontWeight: 800, color: '#0f172a', marginBottom: '6px', textTransform: 'uppercase' }}>
              Bank Remittance Coordinates (Wire T/T)
            </div>
            <div style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: '6px', border: '1px solid #e2e8f0', lineHeight: 1.6 }}>
              <div><strong>Beneficiary:</strong> {inv.bankAccountName}</div>
              <div><strong>Bank:</strong> {inv.bankName}</div>
              <div><strong>Account / IBAN:</strong> {inv.bankIban}</div>
              <div><strong>SWIFT / BIC:</strong> {inv.bankSwift}</div>
            </div>
          </div>

          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', position: 'relative' }}>
            <div style={{ marginBottom: '-14px', transform: 'rotate(-8deg)', pointerEvents: 'none', userSelect: 'none' }}>
              <svg
                width="132"
                height="132"
                viewBox="0 0 180 180"
                xmlns="http://www.w3.org/2000/svg"
                aria-label="Bin Rasool Enterprises Stamp"
                style={{ opacity: 0.84, mixBlendMode: 'multiply' }}
              >
                <defs>
                  <path id="stampTopArc" d="M 32,90 A 58,58 0 1,1 148,90" />
                  <path id="stampBottomArc" d="M 148,90 A 58,58 0 1,1 32,90" />
                </defs>
                {/* Outer & inner ink rings */}
                <circle cx="90" cy="90" r="82" fill="none" stroke="#1e3a8a" strokeWidth="3.2" />
                <circle cx="90" cy="90" r="76" fill="none" stroke="#1e3a8a" strokeWidth="1.2" />
                <circle cx="90" cy="90" r="46" fill="none" stroke="#1e3a8a" strokeWidth="1.6" />

                {/* Curved top & bottom text */}
                <text fill="#1e3a8a" fontSize="11.5" fontWeight="800" letterSpacing="1.6">
                  <textPath href="#stampTopArc" startOffset="50%" textAnchor="middle">
                    BIN RASOOL ENTERPRISES
                  </textPath>
                </text>
                <text fill="#1e3a8a" fontSize="10.2" fontWeight="800" letterSpacing="1.5">
                  <textPath href="#stampBottomArc" startOffset="50%" textAnchor="middle">
                    SIALKOT • PAKISTAN
                  </textPath>
                </text>

                {/* Side stars */}
                <text x="27" y="94" fill="#1e3a8a" fontSize="11" fontWeight="800" textAnchor="middle">★</text>
                <text x="153" y="94" fill="#1e3a8a" fontSize="11" fontWeight="800" textAnchor="middle">★</text>

                {/* Center stamp mark */}
                <line x1="56" y1="74" x2="124" y2="74" stroke="#1e3a8a" strokeWidth="1" />
                <text x="90" y="88" fill="#1e3a8a" fontSize="13.5" fontWeight="900" textAnchor="middle" letterSpacing="1.2">
                  BR
                </text>
                <text x="90" y="101" fill="#1e3a8a" fontSize="8.2" fontWeight="800" textAnchor="middle" letterSpacing="0.9">
                  EXPORT DESK
                </text>
                <line x1="56" y1="108" x2="124" y2="108" stroke="#1e3a8a" strokeWidth="1" />
              </svg>
            </div>
            <div style={{ borderTop: '1px solid #334155', width: '190px', paddingTop: '6px', fontWeight: 800, color: '#0f172a', fontSize: '12px', position: 'relative', zIndex: 1 }}>
              Authorized Merchandiser
            </div>
            <div style={{ fontSize: '11px', color: '#64748b' }}>Bin Rasool Enterprises</div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          body { background: #ffffff !important; padding: 0 !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          .site-header, .site-footer, .no-print, .whatsapp-fab, .back-to-top-fab { display: none !important; }
          .invoice-sheet { box-shadow: none !important; border: none !important; padding: 0 !important; max-width: 100% !important; }
        }
      `}</style>
    </div>
  );
}

export default function InvoicePage() {
  return (
    <Suspense fallback={<div style={{ padding: '60px', textAlign: 'center' }}>Loading Invoice...</div>}>
      <InvoiceContent />
    </Suspense>
  );
}
