import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    absolute: 'Proforma Invoice & RFQ Estimator | Bin Rasool',
  },
  description: 'Internal printable proforma invoice and wholesale quotation estimator generated for Bin Rasool Enterprises B2B apparel inquiries.',
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    title: "Proforma Invoice & RFQ Estimator | Bin Rasool",
    description: "Internal printable proforma invoice and wholesale quotation estimator generated for Bin Rasool Enterprises B2B apparel inquiries.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Proforma Invoice & RFQ Estimator | Bin Rasool",
    description: "Internal printable proforma invoice and wholesale quotation estimator generated for Bin Rasool Enterprises B2B apparel inquiries.",
  },
};

export default function InvoiceLayout({ children }: { children: React.ReactNode }) {
  return children;
}
