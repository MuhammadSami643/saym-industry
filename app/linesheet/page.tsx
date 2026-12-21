import type { Metadata } from 'next';
import LineSheetView from './LineSheetView';

export const metadata: Metadata = {
  title: "Official 2026 B2B Apparel Line Sheet (PDF)",
  description: "Download the official 2026 B2B apparel line sheet: fabric GSM specs, MOQ tiers, private labeling options & export pricing from Sialkot factory direct.",
  alternates: {
    canonical: '/linesheet',
  },
  openGraph: {
    title: "Official 2026 B2B Apparel Line Sheet (PDF) | Bin Rasool",
    description: "Download the official 2026 B2B apparel line sheet: fabric GSM specs, MOQ tiers, private labeling options & export pricing from Sialkot factory direct.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Official 2026 B2B Apparel Line Sheet (PDF) | Bin Rasool",
    description: "Download the official 2026 B2B apparel line sheet: fabric GSM specs, MOQ tiers, private labeling options & export pricing from Sialkot factory direct.",
  },
};

export default async function LineSheetPage({
  searchParams,
}: {
  searchParams?: Promise<{ unlocked?: string }>;
}) {
  const params = searchParams ? await searchParams : {};
  if (params.unlocked === '1') {
    return <LineSheetView />;
  }

  return (
    <section className="section" style={{ background: '#f8fafc', padding: '64px 0' }}>
      <div className="container" style={{ maxWidth: '580px' }}>
        <div
          style={{
            background: '#ffffff',
            padding: '36px 28px',
            borderRadius: '16px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 4px 20px rgba(15, 23, 42, 0.04)',
          }}
        >
          <h1 style={{ margin: '0 0 10px', fontSize: '1.75rem', fontWeight: 800, color: '#0f172a' }}>
            Download the 2026 B2B Apparel Line Sheet (PDF)
          </h1>
          <p style={{ margin: '0 0 20px', color: '#475569', fontSize: '14.5px', lineHeight: 1.6 }}>
            Enter your name and business email to unlock our 2026 fabric GSM specs, MOQ tiers, and private-label options.
          </p>
          <form method="post" action="/api/contact" style={{ display: 'grid', gap: '12px' }}>
            <input type="hidden" name="subject" value="2026 Line Sheet PDF Request" />
            <input type="hidden" name="details" value="Requested access to the 2026 B2B Apparel Line Sheet PDF." />
            <input
              type="text"
              name="name"
              required
              placeholder="Your Full Name *"
              style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
            />
            <input
              type="email"
              name="email"
              required
              placeholder="Business Email *"
              style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
            />
            <input
              type="text"
              name="company"
              placeholder="Brand / Company Name (Optional)"
              style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
            />
            <button type="submit" className="btn btn-primary" style={{ marginTop: '4px' }}>
              Unlock 2026 Line Sheet
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

