import { getProducts } from '../actions';
import Link from 'next/link';
import ProductsCatalogClient from './ProductsCatalogClient';
import BreadcrumbJsonLd from '../components/BreadcrumbJsonLd';
import ProductCatalogJsonLd from '../components/ProductCatalogJsonLd';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "B2B Apparel Product Catalog & Specs",
  description: "Explore our wholesale OEM catalog: gym leggings, 500 GSM hoodies, sports jerseys, fight gloves & selvedge denim. 50 pcs low MOQ and fast DHL sampling.",
  alternates: {
    canonical: '/product-catalog',
  },
  openGraph: {
    title: "B2B Apparel Product Catalog & Specs | Bin Rasool",
    description: "Explore our wholesale OEM catalog: gym leggings, 500 GSM hoodies, sports jerseys, fight gloves & selvedge denim. 50 pcs low MOQ and fast DHL sampling.",
    url: "/product-catalog",
    images: [{ url: "/images/catalog/fitness-wear/charcoal-tapered-gym-joggers-flatlay.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "B2B Apparel Product Catalog & Specs | Bin Rasool",
    description: "Explore our wholesale OEM catalog: gym leggings, 500 GSM hoodies, sports jerseys, fight gloves & selvedge denim. 50 pcs low MOQ and fast DHL sampling.",
    images: ["/images/catalog/fitness-wear/charcoal-tapered-gym-joggers-flatlay.jpg"],
  },
};

export default async function Products() {
  const products = await getProducts();

  return (
    <div className="products-page">
      <ProductCatalogJsonLd products={products} />
      {/* B2B Factory Showcase Header */}
      <section
        style={{
          padding: '44px 0 36px',
          background: 'linear-gradient(135deg, #0b1116 0%, #111827 60%, #1e293b 100%)',
          color: '#ffffff',
          borderBottom: '3px solid var(--brand-orange)',
        }}
      >
        <div className="container">
          <BreadcrumbJsonLd
            items={[
              { label: 'Home', href: '/' },
              { label: 'Product Catalog' },
            ]}
            theme="dark"
            style={{ marginBottom: '16px', color: '#94a3b8' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '24px' }}>
            <div>
              <span
                style={{
                  display: 'inline-block',
                  fontSize: '11.5px',
                  fontWeight: 800,
                  color: '#fbbf24',
                  background: 'rgba(245, 158, 11, 0.14)',
                  border: '1px solid rgba(245, 158, 11, 0.3)',
                  padding: '4px 10px',
                  borderRadius: '999px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  marginBottom: '10px',
                }}
              >
                Direct Sialkot OEM Factory Showcase
              </span>
              <h1 style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.5rem)', fontWeight: 900, color: '#ffffff', margin: '0 0 10px', letterSpacing: '-0.02em' }}>
                B2B Apparel Product Catalog
              </h1>
              <p style={{ fontSize: '15px', color: '#cbd5e1', margin: 0, maxWidth: '640px', lineHeight: 1.6 }}>
                Custom activewear, heavyweight streetwear, combat gear, denim and team uniforms manufactured with full private label branding.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <a
                href="/api/catalog-pdf"
                download="Bin-Rasool-Enterprises-Product-Catalog-2026.pdf"
                className="btn btn-outline"
                style={{
                  padding: '10px 18px',
                  fontSize: '13.5px',
                  background: 'rgba(255,255,255,0.08)',
                  color: '#ffffff',
                  borderColor: 'rgba(255,255,255,0.22)',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <span>📥</span>
                <span>Download Catalog (PDF)</span>
              </a>
              <Link
                href="/linesheet"
                className="btn btn-outline"
                style={{ padding: '10px 16px', fontSize: '13.5px', background: 'rgba(255,255,255,0.08)', color: '#ffffff', borderColor: 'rgba(255,255,255,0.22)', fontWeight: 700 }}
              >
                📄 Interactive Line Sheet
              </Link>
              <Link href="/contact-us" className="btn btn-primary" style={{ padding: '10px 20px', fontSize: '13.5px', fontWeight: 700 }}>
                Request Custom Quote
              </Link>
            </div>
          </div>

          {/* 4 B2B Factory Trust Metrics */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '12px',
              marginTop: '28px',
              paddingTop: '22px',
              borderTop: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            {[
              { label: 'Minimum Order (MOQ)', value: '50 Pieces / Style & Colour' },
              { label: 'Sample Turnaround', value: '7–10 Business Days' },
              { label: 'Branding & Packaging', value: '100% Custom OEM' },
              { label: 'Global Export', value: 'DHL / Air / Sea Freight' },
            ].map((stat) => (
              <div key={stat.label} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '10px 14px' }}>
                <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{stat.label}</div>
                <div style={{ fontSize: '14.5px', color: '#ffffff', fontWeight: 800, marginTop: '3px' }}>{stat.value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Catalog Section */}
      <section style={{ background: '#f8fafc', padding: '32px 0 64px' }}>
        <div className="container">
          <ProductsCatalogClient initialProducts={products} />
        </div>
      </section>
    </div>
  );
}
