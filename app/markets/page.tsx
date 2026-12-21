import Link from 'next/link';
import type { Metadata } from 'next';
import { REGIONAL_MARKETS } from '../lib/regionalMarketData';

export const metadata: Metadata = {
  title: 'Global Export Markets',
  description:
    'Direct OEM & private label apparel manufacturing export programs from Sialkot, Pakistan for USA, UK, Europe, Australia, Canada, and UAE brands.',
  alternates: {
    canonical: '/markets',
  },
  openGraph: {
    title: "Global Export Markets | Bin Rasool",
    description: "Direct OEM & private label apparel manufacturing export programs from Sialkot, Pakistan for USA, UK, Europe, Australia, Canada, and UAE brands.",
    url: "/markets",
    images: [{ url: '/images/site/site-og-cover.webp', width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Global Export Markets | Bin Rasool",
    description: "Direct OEM & private label apparel manufacturing export programs from Sialkot, Pakistan for USA, UK, Europe, Australia, Canada, and UAE brands.",
    images: ["/images/site/site-og-cover.webp"],
  },
};

export default function MarketsHubPage() {
  const markets = Object.values(REGIONAL_MARKETS);

  return (
    <section className="section" style={{ padding: '64px 0', background: '#f8fafc' }}>
      <div className="container">
        <h1 style={{ marginTop: 0, fontSize: '2.1rem', fontWeight: 800, color: '#0f172a' }}>
          Global Apparel Export Markets
        </h1>
        <p className="muted" style={{ maxWidth: '680px', fontSize: '15.5px', lineHeight: 1.65, marginBottom: '32px' }}>
          We manufacture and export custom activewear, sportswear, heavyweight hoodies, and combat gear from Sialkot,
          Pakistan to brands worldwide with 50-piece startup MOQs and DHL/FedEx Air or Sea Freight.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '18px',
          }}
        >
          {markets.map((m) => (
            <Link
              key={m.slug}
              href={`/${m.slug}`}
              style={{
                display: 'block',
                background: '#ffffff',
                padding: '22px',
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                textDecoration: 'none',
                color: '#0f172a',
              }}
            >
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#0ea5e9', marginBottom: '6px' }}>
                {m.countryName}
              </div>
              <h2 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800 }}>{m.title}</h2>
              <p className="muted" style={{ margin: 0, fontSize: '13.5px', lineHeight: 1.55 }}>
                {m.description}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
