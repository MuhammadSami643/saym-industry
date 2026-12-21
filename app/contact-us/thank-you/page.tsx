import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Thank You | Inquiry Received',
  description: 'Your custom apparel manufacturing inquiry has been received by Bin Rasool Enterprises.',
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    title: "Thank You | Inquiry Received | Bin Rasool",
    description: "Your custom apparel manufacturing inquiry has been received by Bin Rasool Enterprises.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Thank You | Inquiry Received | Bin Rasool",
    description: "Your custom apparel manufacturing inquiry has been received by Bin Rasool Enterprises.",
  },
};

export default function ContactThankYouPage() {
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
            Inquiry Successfully Submitted
          </h1>
          <p style={{ margin: '0 0 24px', color: '#475569', fontSize: '15px', lineHeight: 1.6 }}>
            Thank you! Your manufacturing inquiry has been logged with our Sialkot factory merchandising desk.
            A dedicated merchandising manager will review your brief and reply within 24 hours.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/product-catalog" className="btn btn-primary">
              Browse Product Catalog
            </Link>
            <Link href="/contact-us" className="btn btn-outline">
              Back to Contact Page
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
