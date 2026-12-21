import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Privacy policy for Bin Rasool Enterprises regarding B2B apparel manufacturing inquiries, tech-pack files, analytics, and data retention.',
  alternates: {
    canonical: '/privacy-policy',
  },
  openGraph: {
    title: "Privacy Policy | Bin Rasool",
    description: "Privacy policy for Bin Rasool Enterprises regarding B2B apparel manufacturing inquiries, tech-pack files, analytics, and data retention.",
    url: "/privacy-policy",
    images: [{ url: '/images/site/site-og-cover.webp', width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy | Bin Rasool",
    description: "Privacy policy for Bin Rasool Enterprises regarding B2B apparel manufacturing inquiries, tech-pack files, analytics, and data retention.",
    images: ["/images/site/site-og-cover.webp"],
  },
};

export default function PrivacyPolicyPage() {
  return (
    <section className="section" style={{ padding: '64px 0', background: '#f8fafc' }}>
      <div className="container" style={{ maxWidth: '820px' }}>
        <div style={{ background: '#ffffff', padding: '36px 32px', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
          <h1 style={{ marginTop: 0, fontSize: '2rem', fontWeight: 800, color: '#0f172a' }}>Privacy Policy</h1>
          <p className="muted" style={{ fontSize: '14px', marginBottom: '24px' }}>
            Last updated: {new Date().getFullYear()} • Bin Rasool Enterprises (Sialkot, Pakistan)
          </p>

          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>1. Information We Collect</h2>
          <p style={{ color: '#475569', lineHeight: 1.7 }}>
            When you submit a manufacturing inquiry, quote request, or tech pack through our website, we collect your name,
            business email, phone/WhatsApp number, company name, destination country, product specifications, and any files you upload.
          </p>

          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', marginTop: '24px' }}>2. How We Use Your Information</h2>
          <p style={{ color: '#475569', lineHeight: 1.7 }}>
            We use your information strictly to prepare factory quotations, coordinate sample development, and communicate regarding
            your OEM/private-label production orders. We do not sell or rent your contact details or tech packs to third parties.
          </p>

          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', marginTop: '24px' }}>3. Tech-Pack &amp; Design Confidentiality</h2>
          <p style={{ color: '#475569', lineHeight: 1.7 }}>
            Uploaded tech packs, artwork, and CAD files are treated as confidential B2B client property and used solely for costing,
            pattern making, and production at our Sialkot facility.
          </p>

          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', marginTop: '24px' }}>4. Analytics, Data Retention &amp; Your Rights</h2>
          <p style={{ color: '#475569', lineHeight: 1.7 }}>
            We use Google Analytics 4 (GA4) to understand aggregate site traffic. Inquiry records are retained only as long as
            needed for B2B quoting and order fulfillment (legitimate business interest / contract preparation). EU, UK, and
            international buyers may request access, correction, or deletion of their data at any time.
          </p>

          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', marginTop: '24px' }}>5. Contact Us</h2>
          <p style={{ color: '#475569', lineHeight: 1.7 }}>
            For privacy or data removal requests, email{' '}
            <a href="mailto:sales@binrasoolenterprises.com" style={{ color: '#0f172a', fontWeight: 600 }}>
              sales@binrasoolenterprises.com
            </a>{' '}
            or write to Pakki Kotli, Daska Road, Sialkot 51310, Pakistan.
          </p>
        </div>
      </div>
    </section>
  );
}
