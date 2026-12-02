import type { Metadata } from 'next';
import Link from 'next/link';
import BreadcrumbJsonLd from '../components/BreadcrumbJsonLd';
import FaqSection from '../components/FaqSection';

export const metadata: Metadata = {
  title: 'Custom Apparel Sampling Process (7-10 Days)',
  description: 'Step-by-step custom activewear & streetwear sampling process in Sialkot: tech pack review, fabric swatching, 7-10 day proto sample & DHL delivery.',
  alternates: {
    canonical: '/sampling-process',
  },
  openGraph: {
    title: 'Custom Apparel Sampling Process (7-10 Days) | Bin Rasool',
    description: 'Order a physical Golden Sample before bulk production: CAD pattern making, custom labels & 4-6 day DHL Express delivery.',
    url: '/sampling-process',
    images: [{ url: '/images/site/hero-slide-factory-craft-wide.webp', width: 1200, height: 630 }],
  },
};

const SAMPLING_STEPS = [
  {
    badge: 'Step 01 • Brief & Tech Pack',
    title: 'Tech Pack or Reference Review',
    description: 'Send your CAD tech pack, measurement chart, or reference garment photos with target GSM and Pantone colors. Our pattern masters verify construction details within 24 hours.',
    specs: ['Tech Pack or Photos', 'Size Spec Grading', '24h Feasibility Check'],
  },
  {
    badge: 'Step 02 • Materials',
    title: 'Fabric, Dye & Custom Trim Prep',
    description: 'We source your exact fabric blend (e.g. 75/25 Nylon-Spandex or 450–500 GSM French Terry) and prepare custom woven neck labels, silicone transfers, or hang tags.',
    specs: ['Exact GSM Matching', 'Pantone Colorways', 'Custom Brand Trims'],
  },
  {
    badge: 'Step 03 • Prototyping',
    title: 'Proto Sample Stitching (7–10 Days)',
    description: 'Our master tailors cut and stitch your physical pre-production sample using 4-needle flatlock or heavy coverstitch machines, followed by a full measurement check.',
    specs: ['7–10 Business Days', 'Production-Grade Stitching', 'Pre-Dispatch Photos'],
  },
  {
    badge: 'Step 04 • Approval',
    title: 'DHL Express Delivery & Golden Sample',
    description: 'Your sample ships via DHL Express (4–6 days transit). Once you test the fit, fabric, and wash durability and approve it as your Golden Sample, bulk production begins.',
    specs: ['4–6 Days DHL Air', 'Fit & Wash Testing', 'Golden Sample Sign-Off'],
  },
];

const SAMPLE_TYPES = [
  {
    title: 'Proto / Fit Sample',
    desc: 'Built to test silhouette, pattern grading, seam placement and fabric stretch before committing to bulk.',
  },
  {
    title: 'Salesman / Shoot Sample',
    desc: 'Finished with your custom woven labels, prints, embroidery and packaging so you can shoot campaign photos or take pre-orders.',
  },
  {
    title: 'Pre-Production (Golden) Sample',
    desc: 'The final approved benchmark kept on our QC table so every bulk piece matches your exact standard.',
  },
  {
    title: 'Fabric & Trim Swatch Kit',
    desc: 'Physical GSM fabric cards and label/tag samples shipped to help you finalize materials before pattern cutting.',
  },
];

const SAMPLING_FAQS = [
  {
    question: 'How long does it take to make a custom apparel sample?',
    answer: 'Standard proto samples take 7 to 10 business days to manufacture in our Sialkot workshop, plus 4 to 6 business days for DHL Express door-to-door delivery.',
  },
  {
    question: 'Do I need a complete tech pack to order a sample?',
    answer: 'No. While a tech pack speeds things up, you can also send clear reference photos, target fabric GSM and basic measurements—our CAD pattern team will draft the pattern block for you.',
  },
  {
    question: 'Can my sample include my own logo, woven labels and hang tags?',
    answer: 'Yes. We can apply your custom logo via screen print, 3D puff, silicone heat transfer, embroidery or sublimation along with your woven neck labels.',
  },
  {
    question: 'What happens if I want to adjust the fit after receiving the sample?',
    answer: 'You can share measurement or fit feedback with photos, and we will update your CAD pattern block before starting bulk production or making a revised counter-sample.',
  },
];

export default function SamplingProcessPage() {
  return (
    <div className="sampling-process-page">
      {/* Hero */}
      <section className="hero" style={{ padding: '72px 0 56px' }}>
        <div className="container">
          <BreadcrumbJsonLd
            items={[
              { label: 'Home', href: '/' },
              { label: 'Order Sampling' },
            ]}
            style={{ marginBottom: '20px' }}
          />
          <span className="pl-kicker">PHYSICAL PROTOTYPING &bull; 7–10 DAYS TURNAROUND</span>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', margin: '12px 0 16px' }}>
            Custom Apparel Sampling Process
          </h1>
          <p style={{ maxWidth: '760px', color: '#cbd5e1', fontSize: '17px', lineHeight: 1.65, margin: 0 }}>
            Verify fabric weight, stretch recovery, stitching quality and private label branding in person before placing a bulk order.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '26px' }}>
            <Link href="/order-sample" className="btn btn-primary">
              Order Sample Prototype
            </Link>
            <Link href="/contact-us" className="btn btn-outline" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}>
              Send Tech Pack
            </Link>
          </div>
        </div>
      </section>

      {/* 4-Step Sampling Workflow */}
      <section className="section">
        <div className="container content">
          <span className="pl-label">4-Step Sampling Workflow</span>
          <h2>From tech pack to physical Golden Sample in 7–10 days</h2>
          <p className="muted" style={{ maxWidth: '820px' }}>
            Every successful clothing line starts with a tested physical sample. Here is how our Sialkot sampling unit turns your brief into a production-ready prototype.
          </p>

          <div className="pl-category-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))' }}>
            {SAMPLING_STEPS.map((step, idx) => (
              <div key={idx} className="pl-category" style={{ cursor: 'default' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#9a3412', background: '#ffedd5', padding: '4px 10px', borderRadius: '999px', width: 'max-content', marginBottom: '12px' }}>
                  {step.badge}
                </span>
                <h3>{step.title}</h3>
                <p className="muted">{step.description}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: 'auto' }}>
                  {step.specs.map((spec, sIdx) => (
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

      {/* Sample Types */}
      <section className="section" style={{ background: 'var(--bg-light)' }}>
        <div className="container content">
          <span className="pl-label">Prototype Options</span>
          <h2>Sample types we manufacture for brands</h2>
          <div className="pl-category-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))' }}>
            {SAMPLE_TYPES.map((item, idx) => (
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
        title="Sampling Process FAQs"
        subtitle="Answers on sample lead times, tech packs, custom branding and fit revisions."
        items={SAMPLING_FAQS}
        categoryBadge="Sampling & Prototyping"
      />
    </div>
  );
}
