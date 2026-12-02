import type { Metadata } from 'next';
import Link from 'next/link';
import BreadcrumbJsonLd from '../components/BreadcrumbJsonLd';
import FaqSection from '../components/FaqSection';
import { ArrowRightIcon } from '../components/AdminIcons';

export const metadata: Metadata = {
  title: 'Global Shipping & Export Logistics',
  description: 'Worldwide apparel shipping from Sialkot, Pakistan via DHL Express Air (4-6 days), air cargo & sea freight. DDP delivery & export documentation.',
  alternates: {
    canonical: '/shipping-export',
  },
  openGraph: {
    title: 'Global Shipping & Export Logistics | Bin Rasool',
    description: 'Door-to-door DHL Express Air, consolidated air cargo & sea freight from Sialkot to USA, UK, Europe, Australia & New Zealand.',
    url: '/shipping-export',
    images: [{ url: '/images/site/hero-slide-factory-craft-wide.webp', width: 1200, height: 630 }],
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
    specs: ['Lower Per-Kg Freight Rate', 'Palletized Export Cartons', 'Major Global Airports'],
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
    title: 'DDP (Delivered Duty Paid) Options',
    desc: 'Available for USA, UK, Europe and Australia buyers—we coordinate customs clearance and duties so cartons arrive directly at your door.',
  },
  {
    title: 'Barcode & FBA Carton Labeling',
    desc: 'Custom SKU barcode stickers, polybag suffocation warnings and Amazon FBA / 3PL pallet & master carton markings applied before dispatch.',
  },
];

const SHIPPING_FAQS = [
  {
    question: 'How long does DHL Express shipping take from Sialkot, Pakistan?',
    answer: 'Express air shipments via DHL or FedEx typically arrive in 4 to 6 business days to the USA, UK, Europe, Australia and New Zealand once dispatched from our Sialkot facility.',
  },
  {
    question: 'Do you offer DDP (Delivered Duty Paid) door-to-door shipping?',
    answer: 'Yes. For USA, UK, European Union and Australian brands, we can arrange DDP air freight so your shipment clears customs smoothly and delivers straight to your warehouse or 3PL.',
  },
  {
    question: 'What export documents do you provide with bulk orders?',
    answer: 'Every bulk shipment includes a Commercial Invoice, detailed Packing List (with size/color carton breakdown) and Airway Bill / Bill of Lading.',
  },
  {
    question: 'How are garments packed to prevent moisture damage during transit?',
    answer: 'Each garment is individually packed in frosted EVA zipper polybags or clear polybags with silica gel packets where needed, then sealed inside heavy-duty 5-ply export master cartons.',
  },
];

export default function ShippingExportPage() {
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
            From 7–10 day proto samples to full wholesale bulk containers, Bin Rasool Enterprises manages reliable door-to-door air courier, DDP freight and ocean shipping to 40+ countries.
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
            <Link className="intent-link" href="/private-label-activewear-manufacturer-usa"><strong>USA Export Program</strong><span>DDP air cargo &amp; Amazon FBA carton prep to US warehouses.</span></Link>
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
        subtitle="Answers on transit times, DDP customs clearance, packaging and export documentation."
        items={SHIPPING_FAQS}
        categoryBadge="Global Logistics"
      />
    </div>
  );
}
