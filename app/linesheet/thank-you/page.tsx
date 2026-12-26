import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Line Sheet Ready',
  description: 'Download your requested 2026 B2B Apparel Line Sheet PDF.',
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    title: "Line Sheet Ready | Bin Rasool",
    description: "Download your requested 2026 B2B Apparel Line Sheet PDF.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Line Sheet Ready | Bin Rasool",
    description: "Download your requested 2026 B2B Apparel Line Sheet PDF.",
  },
};

export default function LineSheetThankYouPage() {
  return (
    <section className="section" style={{ background: '#f8fafc', padding: '72px 0' }}>
      <div className="container" style={{ maxWidth: '640px', textAlign: 'center' }}>
        <div
          style={{
            background: '#ffffff',
            padding: '40px 28px',
            borderRadius: '16px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 4px 20px rgba(15, 23, 42, 0.04)',
          }}
        >
          <h1 style={{ margin: '0 0 12px', fontSize: '1.75rem', fontWeight: 800, color: '#0f172a' }}>
            Your 2026 Line Sheet Is Ready
          </h1>
          <p style={{ margin: '0 0 24px', color: '#475569', fontSize: '15px', lineHeight: 1.6 }}>
            Thank you! We have logged your request. You can view or print/save the full 2026 B2B Apparel Line Sheet below.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/linesheet/view" className="btn btn-primary">
              Open 2026 Line Sheet (PDF)
            </Link>
            <a href="/api/catalog-pdf" className="btn btn-outline">
              Download Full Catalog PDF
            </a>
            <Link href="/contact-us" className="btn btn-outline">
              Request Custom Quote
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
