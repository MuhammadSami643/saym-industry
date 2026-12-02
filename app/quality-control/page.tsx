import type { Metadata } from 'next';
import Link from 'next/link';
import BreadcrumbJsonLd from '../components/BreadcrumbJsonLd';
import FaqSection from '../components/FaqSection';

export const metadata: Metadata = {
  title: 'Apparel Quality Control & AQL 2.5 Inspection',
  description: '4-stage in-house apparel quality control in Sialkot: fabric GSM & opacity check, inline flatlock audit, ±0.5cm grading & AQL 2.5 pre-shipment inspection.',
  alternates: {
    canonical: '/quality-control',
  },
  openGraph: {
    title: 'Apparel Quality Control & AQL 2.5 Inspection | Bin Rasool',
    description: 'How Bin Rasool Enterprises inspects fabric GSM, 4-needle flatlock seams, sizing tolerances & AQL 2.5 finishing before export.',
    url: '/quality-control',
    images: [{ url: '/images/site/hero-slide-factory-craft-wide.webp', width: 1200, height: 630 }],
  },
};

const QC_STAGES = [
  {
    badge: 'Stage 01 • Pre-Cutting',
    title: 'Fabric GSM, Shade & Opacity Inspection',
    description: 'Every incoming fabric roll is checked for consistent GSM weight, dye-lot shade continuity, 4-way stretch rebound and squat-proof opacity before laser/table cutting begins.',
    specs: ['GSM Weight Verification', 'Dye-Lot Shade Check', 'Squat-Proof Opacity Test'],
  },
  {
    badge: 'Stage 02 • Inline Production',
    title: 'Stitch Density & Seam Tension Audit',
    description: 'Line supervisors inspect garments mid-assembly on 4-needle 6-thread flatlock and coverstitch machines to ensure zero skipped stitches, clean seam alignment and high tensile strength.',
    specs: ['4-Needle Flatlock Audit', 'Bar-Tack Stress Points', 'Zero Skipped Stitches'],
  },
  {
    badge: 'Stage 03 • Fit & Sizing',
    title: 'Measurement Grading (±0.5 cm Tolerance)',
    description: 'Finished garments across every size (XS to 2XL) are measured flat on QC tables against your approved Golden Sample and graded spec sheet before pressing.',
    specs: ['±0.5 cm Spec Tolerance', 'Golden Sample Match', 'Full Size-Run Audit'],
  },
  {
    badge: 'Stage 04 • Pre-Shipment',
    title: 'AQL 2.5 Final Audit & Export Packing',
    description: 'Loose threads are trimmed, garments are steam-pressed, scanned for stray needles, individually polybagged with SKU/size stickers and sealed in 5-ply export cartons.',
    specs: ['AQL 2.5 Final Check', 'Steam Press & Trim', '5-Ply Carton Sealing'],
  },
];

const QC_CHECKS = [
  {
    title: 'Golden Sample Sign-Off',
    desc: 'Bulk cutting never starts until you physically inspect and approve your custom pre-production Golden Sample.',
  },
  {
    title: 'Print, Embroidery & Trim Adhesion',
    desc: '3D puff prints, silicone heat transfers, Italian sublimation and woven labels are checked for alignment, crispness and wash durability.',
  },
  {
    title: 'Photo & Video Pre-Dispatch Proof',
    desc: 'Before cartons leave Sialkot, we share clear QC table photos and packing list verification with you via WhatsApp or email.',
  },
  {
    title: 'Defect Isolation & Rework',
    desc: 'Any piece failing measurement, stitching, or fabric inspection is immediately pulled from the export batch and replaced.',
  },
];

const QC_FAQS = [
  {
    question: 'What quality control standard do you follow before shipping bulk orders?',
    answer: 'We follow an in-house 4-stage inspection workflow aligned with AQL 2.5 pre-shipment sampling—checking fabric GSM, inline stitching, measurement tolerances (±0.5 cm) and final packaging.',
  },
  {
    question: 'How do I know bulk production will match my approved sample?',
    answer: 'Your approved Golden Sample is kept on the QC table as the physical benchmark. Every production batch is compared directly against it for fabric weight, color, trim placement and fit.',
  },
  {
    question: 'Do you check leggings and activewear for squat-proof opacity?',
    answer: 'Yes. Circular knit activewear fabrics are stretch-tested before cutting to verify opacity under tension so finished leggings maintain coverage during workouts.',
  },
  {
    question: 'Can I see photos or videos of my finished order before dispatch?',
    answer: 'Yes. Once your order passes final QC and carton packing, our team sends inspection photos and tracking details before dispatch.',
  },
];

export default function QualityControlPage() {
  return (
    <div className="quality-control-page">
      {/* Hero */}
      <section className="hero" style={{ padding: '72px 0 56px' }}>
        <div className="container">
          <BreadcrumbJsonLd
            items={[
              { label: 'Home', href: '/' },
              { label: 'Quality Control' },
            ]}
            style={{ marginBottom: '20px' }}
          />
          <span className="pl-kicker">IN-HOUSE AQL 2.5 INSPECTION &bull; SIALKOT, PAKISTAN</span>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', margin: '12px 0 16px' }}>
            Apparel Quality Control &amp; 4-Stage Inspection
          </h1>
          <p style={{ maxWidth: '760px', color: '#cbd5e1', fontSize: '17px', lineHeight: 1.65, margin: 0 }}>
            Consistent sizing, durable flatlock seams and clean finishing are what protect your brand reputation. Every order at Bin Rasool Enterprises passes four structured in-house quality checkpoints before export.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '26px' }}>
            <Link href="/order-sample" className="btn btn-primary">
              Order Golden Sample
            </Link>
            <Link href="/manufacturing-process" className="btn btn-outline" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}>
              View Manufacturing Process
            </Link>
          </div>
        </div>
      </section>

      {/* 4-Stage QC Workflow */}
      <section className="section">
        <div className="container content">
          <span className="pl-label">4-Stage Inspection Workflow</span>
          <h2>How we verify quality from fabric roll to export carton</h2>
          <p className="muted" style={{ maxWidth: '820px' }}>
            Catching defects early at the fabric and inline sewing stages prevents costly delays and ensures your bulk delivery matches your approved sample.
          </p>

          <div className="pl-category-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))' }}>
            {QC_STAGES.map((stage, idx) => (
              <div key={idx} className="pl-category" style={{ cursor: 'default' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#9a3412', background: '#ffedd5', padding: '4px 10px', borderRadius: '999px', width: 'max-content', marginBottom: '12px' }}>
                  {stage.badge}
                </span>
                <h3>{stage.title}</h3>
                <p className="muted">{stage.description}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: 'auto' }}>
                  {stage.specs.map((spec, sIdx) => (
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

      {/* Additional Buyer Protections */}
      <section className="section" style={{ background: 'var(--bg-light)' }}>
        <div className="container content">
          <span className="pl-label">Buyer Protection</span>
          <h2>Practical quality safeguards for overseas brands</h2>
          <div className="pl-category-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))' }}>
            {QC_CHECKS.map((item, idx) => (
              <div key={idx} className="pl-category" style={{ cursor: 'default' }}>
                <h3>{item.title}</h3>
                <p className="muted" style={{ margin: 0 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <FaqSection
        title="Quality Control FAQs"
        subtitle="Common questions from international apparel brands on sampling, tolerances and pre-shipment checks."
        items={QC_FAQS}
        categoryBadge="Quality Assurance"
      />
    </div>
  );
}
