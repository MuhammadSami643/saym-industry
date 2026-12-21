import type { Metadata } from 'next';
import Link from 'next/link';
import BreadcrumbJsonLd from '../components/BreadcrumbJsonLd';
import FaqSection from '../components/FaqSection';
import { ArrowRightIcon } from '../components/AdminIcons';
import { getFaqsByPage } from '../lib/faqsStore';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Global Shipping & Export Logistics',
  description: 'Worldwide apparel shipping from Sialkot, Pakistan by express courier (DHL, UPS or FedEx, 4–6 business days), air cargo (6–9 days) & ocean freight (18–25 days).',
  alternates: {
    canonical: '/shipping-export',
  },
  openGraph: {
    title: "Global Shipping & Export Logistics | Bin Rasool",
    description: "Worldwide apparel shipping from Sialkot, Pakistan by express courier (DHL, UPS or FedEx, 4–6 business days), air cargo (6–9 days) & ocean freight (18–25 days).",
    url: "/shipping-export",
    images: [{ url: '/images/site/hero-slide-factory-craft-wide.webp', width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Global Shipping & Export Logistics | Bin Rasool",
    description: "Worldwide apparel shipping from Sialkot, Pakistan by express courier (DHL, UPS or FedEx, 4–6 business days), air cargo (6–9 days) & ocean freight (18–25 days).",
    images: ["/images/site/hero-slide-factory-craft-wide.webp"],
  },
};

const SHIPPING_MODES = [
  {
    title: 'DHL / FedEx Express Air (4–6 Days)',
    badge: 'Samples & Low MOQ Drops',
    description: 'Ideal for 7–10 day proto samples and 50–300 piece opening runs. Dispatched directly from Sialkot with live tracking to your studio, home, or 3PL warehouse.',
    specs: ['4–6 Business Days Transit', 'Live Door-to-Door Tracking', 'Ideal for 50–300 Pcs'],
  },
  {
    title: 'Consolidated Air Cargo (6–9 Days)',
    badge: 'Mid-Size Restocks',
    description: 'Cost-effective airport-to-airport or door-to-door air freight for 300–1,500+ piece bulk apparel orders requiring fast seasonal turnaround.',
    specs: ['Lower Per-Kg Freight Rate', 'Export Cartons', 'Major Global Airports'],
  },
  {
    title: 'Ocean Freight FCL / LCL (18–25 Days)',
    badge: 'Wholesale & Container Volume',
    description: 'Maximum margin efficiency for large wholesale orders and retail distribution. Shipped via Karachi Port / Port Qasim to USA, UK, EU, AU & NZ ports.',
    specs: ['20ft / 40ft FCL & LCL', 'Moisture-Protected Cartons', 'Highest Margin Efficiency'],
  },
];

const EXPORT_DOCS = [
  {
    title: 'Commercial Invoice & Packing List',
    desc: 'Itemized HS codes, fabric composition breakdowns, carton-by-carton size ratios, net/gross weights and declared customs values.',
  },
  {
    title: 'Airway Bill & Live Dispatch Tracking',
    desc: 'Every courier and air freight shipment is dispatched with an official Airway Bill (AWB) or Bill of Lading and real-time tracking link.',
  },
  {
    title: 'Express Courier Door Delivery',
    desc: 'Orders ship worldwide by express courier such as DHL, UPS or FedEx for fast door delivery, with tracking.',
  },
  {
    title: 'Export Carton Preparation',
    desc: 'Garments are folded inside frosted zip polybags and packed cleanly into labeled double-wall export cartons with itemized size ratios.',
  },
];

export default async function ShippingExportPage() {
  const faqs = await getFaqsByPage('shipping-export');
  return (
    <div className="shipping-export-page">
      {/* Hero */}
      <section className="hero" style={{ padding: '72px 0 56px' }}>
        <div className="container">
          <BreadcrumbJsonLd
            items={[
              { label: 'Home', href: '/' },
              { label: 'Shipping & Export' },
            ]}
            style={{ marginBottom: '20px' }}
          />
          <span className="pl-kicker">GLOBAL EXPORT LOGISTICS &bull; SIALKOT, PAKISTAN</span>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', margin: '12px 0 16px' }}>
            Worldwide Apparel Shipping &amp; Export Logistics
          </h1>
          <p style={{ maxWidth: '760px', color: '#cbd5e1', fontSize: '17px', lineHeight: 1.65, margin: 0 }}>
            From 7–10 day proto samples to full wholesale bulk containers, orders ship worldwide by express courier such as DHL, UPS or FedEx for fast door delivery, with tracking.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '26px' }}>
            <Link href="/contact-us" className="btn btn-primary">
              Request Export Quote
            </Link>
            <Link href="/order-sample" className="btn btn-outline" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}>
              Order Sample (DHL 4–6 Days)
            </Link>
          </div>
        </div>
      </section>

      {/* Shipping Modes */}
      <section className="section">
        <div className="container content">
          <span className="pl-label">Freight &amp; Courier Options</span>
          <h2>Choose the right shipping mode for your order volume</h2>
          <p className="muted" style={{ maxWidth: '820px' }}>
            Whether you are launching a 50-piece startup capsule or importing container-scale seasonal restocks, we match freight speed and cost to your launch timeline.
          </p>

          <div className="pl-category-grid">
            {SHIPPING_MODES.map((mode, idx) => (
              <div key={idx} className="pl-category" style={{ cursor: 'default' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#9a3412', background: '#ffedd5', padding: '4px 10px', borderRadius: '999px', width: 'max-content', marginBottom: '12px' }}>
                  {mode.badge}
                </span>
                <h3>{mode.title}</h3>
                <p className="muted">{mode.description}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: 'auto' }}>
                  {mode.specs.map((spec, sIdx) => (
                    <span
                      key={sIdx}
                      style={{
                        fontSize: '11px',
                        fontWeight: 600,
                        color: '#0f766e',
                        background: '#f0fdfa',
                        border: '1px solid #ccfbf1',
                        borderRadius: '6px',
                        padding: '3px 8px',
                      }}
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Export Documentation & Compliance */}
      <section className="section" style={{ background: 'var(--bg-light)' }}>
        <div className="container content">
          <span className="pl-label">Customs &amp; Paperwork</span>
          <h2>Export documentation &amp; carton compliance</h2>
          <div className="pl-category-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))' }}>
            {EXPORT_DOCS.map((doc, idx) => (
              <div key={idx} className="pl-category" style={{ cursor: 'default' }}>
                <h3>{doc.title}</h3>
                <p className="muted" style={{ margin: 0 }}>{doc.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Regional Hubs */}
      <section className="section">
        <div className="container content">
          <span className="pl-label">Dedicated Export Corridors</span>
          <h2>Explore our regional export programs</h2>
          <div className="link-grid" style={{ marginTop: '24px' }}>
            <Link className="intent-link" href="/private-label-activewear-manufacturer-usa"><strong>USA Export Program</strong><span>Express courier shipping via DHL, UPS or FedEx with live tracking.</span></Link>
            <Link className="intent-link" href="/private-label-activewear-manufacturer-uk"><strong>UK Export Program</strong><span>Express DHL air to London Heathrow &amp; Manchester.</span></Link>
            <Link className="intent-link" href="/private-label-activewear-manufacturer-europe"><strong>Europe (EU) Program</strong><span>Streamlined EU customs &amp; multi-country distribution.</span></Link>
            <Link className="intent-link" href="/private-label-activewear-manufacturer-australia"><strong>Australia Export Program</strong><span>Direct air &amp; sea freight to Sydney, Melbourne &amp; Brisbane.</span></Link>
            <Link className="intent-link" href="/private-label-activewear-manufacturer-new-zealand"><strong>New Zealand Export Program</strong><span>Express DHL air &amp; freight to Auckland &amp; Wellington.</span></Link>
            <Link className="intent-link" href="/track-order"><strong>Track Live Order</strong><span>Monitor cutting, stitching, QC &amp; DHL dispatch milestones.</span></Link>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <FaqSection
        title="Shipping &amp; Export FAQs"
        subtitle="Answers on transit times, courier tracking, packaging and export documentation."
        items={faqs}
        categoryBadge="Global Logistics"
      />
    </div>
  );
}
