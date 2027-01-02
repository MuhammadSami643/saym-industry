import nodemailer from 'nodemailer';
import {
  InvoicePayment,
  InvoiceRecord,
  calculateInvoiceTotals,
  formatMoney,
} from './invoicesTypes';

export type InvoiceEmailEvent = 'created' | 'updated' | 'payment_received' | 'closed' | 'manual';

export interface SendInvoiceEmailResult {
  sent: boolean;
  provider: 'smtp' | 'simulated' | 'error';
  subject: string;
  error?: string;
}

export async function sendInvoiceEmail(params: {
  invoice: InvoiceRecord;
  event: InvoiceEmailEvent;
  payment?: InvoicePayment;
  customMessage?: string;
  customSubject?: string;
  senderAccount?: 'sales' | 'info' | 'noreply';
  replyToEmail?: string;
}): Promise<SendInvoiceEmailResult> {
  const { invoice, event, payment, customMessage, customSubject, senderAccount = 'sales', replyToEmail } = params;
  const totals = calculateInvoiceTotals(invoice);
  const sym = invoice.currencySymbol || '$';
  const code = invoice.currency || 'USD';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://binrasoolenterprises.com';
  const invoiceUrl = `${siteUrl}/invoice?id=${encodeURIComponent(invoice.id)}`;
  const brandName = 'Bin Rasool Enterprises';

  let smtpUser = process.env.SMTP_USER;
  let smtpPass = process.env.SMTP_PASS;
  let senderAddress = process.env.SENDER_EMAIL || process.env.SMTP_FROM || process.env.SMTP_USER || 'sales@binrasoolenterprises.com';

  if (senderAccount === 'info') {
    if (process.env.INFO_EMAIL_USER && process.env.INFO_EMAIL_PASS) {
      smtpUser = process.env.INFO_EMAIL_USER;
      smtpPass = process.env.INFO_EMAIL_PASS;
    }
    senderAddress = process.env.INFO_EMAIL_USER || 'info@binrasoolenterprises.com';
  } else if (senderAccount === 'noreply') {
    if (process.env.NOREPLY_EMAIL_USER && process.env.NOREPLY_EMAIL_PASS) {
      smtpUser = process.env.NOREPLY_EMAIL_USER;
      smtpPass = process.env.NOREPLY_EMAIL_PASS;
    }
    senderAddress = process.env.NOREPLY_EMAIL_USER || 'noreply@binrasoolenterprises.com';
  }

  const replyTo = replyToEmail?.trim() || (senderAccount === 'noreply' ? (process.env.REPLY_TO_EMAIL || 'info@binrasoolenterprises.com') : senderAddress);

  let subject = '';
  let headline = '';
  let intro = '';
  let badgeText = '';
  let badgeColor = '#f3a626';

  if (event === 'created') {
    subject = `${invoice.invoiceType}: ${invoice.id} - ${brandName}`;
    headline = `Your ${invoice.invoiceType === 'COMMERCIAL INVOICE' ? 'Commercial' : 'Proforma'} Invoice Is Ready`;
    intro = `Thank you for working with ${brandName}. Please review your invoice details below and use the button to view or save a PDF copy.`;
    badgeText = 'INVOICE ISSUED';
    badgeColor = '#38bdf8';
  } else if (event === 'updated') {
    subject = `Updated Invoice ${invoice.id} - ${brandName}`;
    headline = `Invoice ${invoice.id} Has Been Updated`;
    intro = `We have updated the details on your invoice. Please review the latest totals and payment schedule below.`;
    badgeText = 'INVOICE UPDATED';
    badgeColor = '#f3a626';
  } else if (event === 'payment_received') {
    const amt = payment ? formatMoney(payment.amount, sym, code) : '';
    subject = `Payment Received (${amt}) - Invoice ${invoice.id}`;
    headline = `Payment Received — Thank You`;
    intro = payment
      ? `We confirm receipt of your payment of <strong>${amt}</strong> via <strong>${payment.method}</strong>${payment.reference ? ` (Ref: ${payment.reference})` : ''} on ${payment.date}.`
      : `We have recorded a payment on your invoice ${invoice.id}.`;
    badgeText = totals.remainingBalance <= 0 ? 'PAID IN FULL' : 'PAYMENT RECORDED';
    badgeColor = '#16a34a';
  } else if (event === 'closed') {
    subject = `Invoice Closed / Paid in Full: ${invoice.id} - ${brandName}`;
    headline = `Invoice Closed — Final Payment Received`;
    intro = `Your final payment for invoice <strong>${invoice.id}</strong> has been received and this invoice is now marked as <strong>Closed / Paid in Full</strong>. Thank you for your business.`;
    badgeText = 'CLOSED & PAID';
    badgeColor = '#059669';
  } else {
    subject = `Invoice ${invoice.id} Summary - ${brandName}`;
    headline = `Invoice ${invoice.id} Summary`;
    intro = `Please find your latest invoice summary and balance below.`;
    badgeText = invoice.status.toUpperCase();
    badgeColor = '#f3a626';
  }

  if (customSubject?.trim()) {
    subject = customSubject.trim();
  }

  const customNoteHtml = customMessage?.trim()
    ? `<div style="margin: 18px 0; padding: 14px 16px; background: #fffbeb; border-left: 3px solid #f3a626; border-radius: 6px; color: #334155; font-size: 14px; line-height: 1.6;">${customMessage.trim().replace(/\n/g, '<br/>')}</div>`
    : '';

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body style="margin:0;padding:0;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
        <div style="padding:28px 12px;">
          <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;">
            <div style="background:#0b0b0d;padding:24px;text-align:center;border-bottom:3px solid #f3a626;">
              <div style="color:#ffffff;font-size:20px;font-weight:900;letter-spacing:0.06em;text-transform:uppercase;">${brandName}</div>
              <div style="color:#f3a626;font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;margin-top:4px;">Sialkot, Pakistan &bull; Export Billing</div>
            </div>
            <div style="padding:30px 28px;">
              <div style="display:inline-block;padding:4px 10px;border-radius:999px;background:${badgeColor};color:#ffffff;font-size:10px;font-weight:800;letter-spacing:0.06em;margin-bottom:12px;">${badgeText}</div>
              <h2 style="margin:0 0 12px;font-size:20px;color:#0f172a;font-weight:800;">${headline}</h2>
              <p style="margin:0 0 16px;font-size:14px;color:#475569;line-height:1.6;">Dear ${invoice.buyerName || invoice.company || 'Valued Partner'},</p>
              <p style="margin:0 0 18px;font-size:14px;color:#475569;line-height:1.6;">${intro}</p>
              ${customNoteHtml}
              <table style="width:100%;border-collapse:collapse;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;margin:18px 0;font-size:13px;">
                <tr>
                  <td style="padding:10px 14px;color:#64748b;border-bottom:1px solid #e2e8f0;">Invoice Number</td>
                  <td style="padding:10px 14px;color:#0f172a;font-weight:800;text-align:right;border-bottom:1px solid #e2e8f0;">${invoice.id}</td>
                </tr>
                <tr>
                  <td style="padding:10px 14px;color:#64748b;border-bottom:1px solid #e2e8f0;">Grand Total</td>
                  <td style="padding:10px 14px;color:#0f172a;font-weight:800;text-align:right;border-bottom:1px solid #e2e8f0;">${formatMoney(totals.grandTotal, sym, code)}</td>
                </tr>
                ${
                  invoice.initialDepositAmount > 0
                    ? `<tr>
                        <td style="padding:10px 14px;color:#64748b;border-bottom:1px solid #e2e8f0;">Initial Deposit Required</td>
                        <td style="padding:10px 14px;color:#0f172a;font-weight:700;text-align:right;border-bottom:1px solid #e2e8f0;">${formatMoney(invoice.initialDepositAmount, sym, code)}</td>
                      </tr>`
                    : ''
                }
                <tr>
                  <td style="padding:10px 14px;color:#64748b;border-bottom:1px solid #e2e8f0;">Total Paid</td>
                  <td style="padding:10px 14px;color:#16a34a;font-weight:800;text-align:right;border-bottom:1px solid #e2e8f0;">${formatMoney(totals.totalPaid, sym, code)}</td>
                </tr>
                <tr>
                  <td style="padding:12px 14px;color:#0f172a;font-weight:800;">Remaining Balance</td>
                  <td style="padding:12px 14px;color:${totals.remainingBalance > 0 ? '#d97706' : '#16a34a'};font-weight:900;font-size:15px;text-align:right;">${formatMoney(totals.remainingBalance, sym, code)}</td>
                </tr>
                <tr>
                  <td style="padding:10px 14px;color:#64748b;border-top:1px solid #e2e8f0;">Due Date</td>
                  <td style="padding:10px 14px;color:#0f172a;font-weight:700;text-align:right;border-top:1px solid #e2e8f0;">${invoice.dueDate}</td>
                </tr>
              </table>

              <div style="text-align:center;margin:24px 0 8px;">
                <a href="${invoiceUrl}" style="display:inline-block;background:#0b0b0d;color:#ffffff;font-weight:800;font-size:14px;text-decoration:none;padding:13px 26px;border-radius:8px;border:1px solid #f3a626;">
                  View / Print Invoice &rarr;
                </a>
              </div>
              <p style="margin:12px 0 0;font-size:12px;color:#94a3b8;text-align:center;">If you have any questions, reply directly to this email or contact ${replyTo}.</p>
            </div>
            <div style="background:#f8fafc;padding:18px 24px;text-align:center;font-size:11.5px;color:#94a3b8;border-top:1px solid #f1f5f9;">
              &copy; ${new Date().getFullYear()} ${brandName} &bull; Pakki Kotli, Daska Road, Sialkot 51310, Pakistan
            </div>
          </div>
        </div>
      </body>
    </html>
  `;

  if (!invoice.email || !invoice.email.includes('@')) {
    return {
      sent: false,
      provider: 'error',
      subject,
      error: 'Valid buyer email is required to send notification.',
    };
  }

  if (process.env.SMTP_HOST && smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587', 10),
        secure: process.env.SMTP_SECURE === 'true' || process.env.SMTP_PORT === '465',
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      await transporter.sendMail({
        from: `"${brandName}" <${senderAddress}>`,
        replyTo,
        to: invoice.buyerName ? `"${invoice.buyerName}" <${invoice.email}>` : invoice.email,
        subject,
        html,
      });

      return { sent: true, provider: 'smtp', subject };
    } catch (err: any) {
      return {
        sent: false,
        provider: 'error',
        subject,
        error: err?.message || 'SMTP send failed',
      };
    }
  }

  return { sent: true, provider: 'simulated', subject };
}
