import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description:
    'B2B manufacturing terms and conditions for custom apparel quotations, sample development, bulk production, and export shipping.',
  alternates: {
    canonical: '/terms',
  },
  openGraph: {
    title: "Terms & Conditions | Bin Rasool",
    description: "B2B manufacturing terms and conditions for custom apparel quotations, sample development, bulk production, and export shipping.",
    url: "/terms",
    images: [{ url: '/images/site/site-og-cover.webp', width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Terms & Conditions | Bin Rasool",
    description: "B2B manufacturing terms and conditions for custom apparel quotations, sample development, bulk production, and export shipping.",
    images: ["/images/site/site-og-cover.webp"],
  },
};

export default function TermsPage() {
  return (
    <section className="section" style={{ padding: '64px 0', background: '#f8fafc' }}>
      <div className="container" style={{ maxWidth: '820px' }}>
        <div style={{ background: '#ffffff', padding: '36px 32px', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
          <h1 style={{ marginTop: 0, fontSize: '2rem', fontWeight: 800, color: '#0f172a' }}>Terms &amp; Conditions</h1>
          <p className="muted" style={{ fontSize: '14px', marginBottom: '24px' }}>
            Last updated: {new Date().getFullYear()} • Bin Rasool Enterprises (Sialkot, Pakistan)
          </p>

          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>1. Quotations &amp; MOQ</h2>
          <p style={{ color: '#475569', lineHeight: 1.7 }}>
            All factory quotations are based on confirmed tech packs, fabric GSM, branding methods, and order quantities.
            Standard MOQs start from 50 pieces per style and colour on stock fabrics; custom-dyed or special-GSM orders are confirmed per mill.
          </p>

          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', marginTop: '24px' }}>2. Sample Development &amp; Bulk Lead Times</h2>
          <p style={{ color: '#475569', lineHeight: 1.7 }}>
            Proto samples typically take 7–10 business days after specification confirmation, and standard bulk production takes
            3–4 weeks after sample approval and deposit receipt.
          </p>

          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', marginTop: '24px' }}>3. Shipping</h2>
          <p style={{ color: '#475569', lineHeight: 1.7 }}>
            Orders ship worldwide by express courier such as DHL, UPS or FedEx for fast door delivery, with tracking.
            Consolidated air cargo and ocean freight are also available for larger wholesale volumes.
          </p>

          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', marginTop: '24px' }}>4. Contact</h2>
          <p style={{ color: '#475569', lineHeight: 1.7 }}>
            Questions regarding these terms can be sent to{' '}
            <a href="mailto:sales@binrasoolenterprises.com" style={{ color: '#0f172a', fontWeight: 600 }}>
              sales@binrasoolenterprises.com
            </a>.
          </p>
        </div>
      </div>
    </section>
  );
}
