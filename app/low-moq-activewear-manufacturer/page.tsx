import type { Metadata } from 'next';
import Link from 'next/link';
import BreadcrumbJsonLd from '../components/BreadcrumbJsonLd';
import FaqSection from '../components/FaqSection';

export const metadata: Metadata = {
  title: 'Low MOQ Activewear Manufacturer (50 Pcs)',
  description: 'Start your activewear brand with 50 pcs low MOQ per style in Sialkot. Split across sizes, custom woven labels, 7-10 day proto samples & DHL export.',
  alternates: {
    canonical: '/low-moq-activewear-manufacturer',
  },
  openGraph: {
    title: 'Low MOQ Activewear Manufacturer (50 Pcs) | Bin Rasool',
    description: 'Accessible 50-piece opening MOQ for startup fitness brands: split sizes, custom branding & fast DHL delivery worldwide.',
    url: '/low-moq-activewear-manufacturer',
    images: [{ url: '/images/site/hero-slide-fitness-wear.webp', width: 1200, height: 630 }],
  },
};

const MOQ_BENEFITS = [
  {
    badge: '50 Pcs / Style',
    title: 'Split Across Standard Sizes',
    description: 'You do not need 50 pieces per size. Split your 50-piece minimum across XS, S, M, L and XL (e.g. 10 S, 15 M, 15 L, 10 XL) to match your audience.',
    specs: ['XS to 2XL Size Split', 'Colorway Flexibility', 'Zero Deadstock Risk'],
  },
  {
    badge: 'Full Branding',
    title: 'Private Label Included at 50 Pcs',
    description: 'Low MOQ never means generic blanks. Every 50-piece batch includes custom woven neck labels, heat-transfer care prints, hang tags and EVA polybags.',
    specs: ['Woven Neck Labels', 'Custom Hang Tags', 'Frosted EVA Bags'],
  },
  {
    badge: '3-SKU Capsule',
    title: 'Smart Startup Launch Structure',
    description: 'Launch with 3 core high-demand styles (e.g. Squat-Proof Leggings, Sports Bra and Pump Cover Tee) instead of tying up capital in 20 unproven SKUs.',
    specs: ['Protect Cash Flow', 'Test Market Demand', '3–4 Week Reorders'],
  },
];

const MOQ_FAQS = [
  {
    question: 'What is your exact Minimum Order Quantity (MOQ) for activewear?',
    answer: 'Our standard opening MOQ is 50 pieces per style/colorway, which can be split across your chosen size curve (XS to 2XL).',
  },
  {
    question: 'Can I order a physical sample before committing to 50 pieces?',
    answer: 'Yes. We manufacture custom proto samples in 7 to 10 business days and ship worldwide via DHL Express (4–6 days) so you can verify fit and fabric first.',
  },
  {
    question: 'Are custom logos, labels and packaging available at 50 pieces?',
    answer: 'Yes. Screen printing, silicone heat transfers, 3D puff print, embroidery, custom neck labels and branded polybags are all available starting at 50 pieces.',
  },
  {
    question: 'Do custom mill-dyed fabrics or custom metal hardware have higher MOQs?',
    answer: 'Stocked mill colors and standard trims start at 50 pieces. Custom Pantone fabric dyeing or custom-molded metal hardware may carry supplier minimums, which we confirm upfront.',
  },
];

export default function LowMoqActivewearPage() {
  return (
    <div className="low-moq-page">
      {/* Hero */}
      <section className="hero" style={{ padding: '72px 0 56px' }}>
        <div className="container">
          <BreadcrumbJsonLd
            items={[
              { label: 'Home', href: '/' },
              { label: 'Low MOQ Activewear Manufacturer' },
            ]}
            style={{ marginBottom: '20px' }}
          />
          <span className="pl-kicker">STARTUP-FRIENDLY OEM &bull; 50 PIECES PER STYLE</span>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', margin: '12px 0 16px' }}>
            Low MOQ Activewear Manufacturer (From 50 Pcs)
          </h1>
          <p style={{ maxWidth: '760px', color: '#cbd5e1', fontSize: '17px', lineHeight: 1.65, margin: 0 }}>
            Launch your fitness, gymwear or streetwear label without $20,000+ inventory minimums. Bin Rasool Enterprises supports emerging brands with 50-piece opening runs, custom branding and fast DHL sampling.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '26px' }}>
            <Link href="/contact-us" className="btn btn-primary">
              Request Low MOQ Quote
            </Link>
            <Link href="/sampling-process" className="btn btn-outline" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}>
              View Sampling Process
            </Link>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="section">
        <div className="container content">
          <span className="pl-label">Built for Growing Brands</span>
          <h2>How our 50-piece Low MOQ program works</h2>
          <p className="muted" style={{ maxWidth: '820px' }}>
            Traditional factories demand 500 to 1,000 pieces per style. Our flexible production lines let you validate your designs, sell out your first drop and scale proven winners in 3–4 weeks.
          </p>

          <div className="pl-category-grid">
            {MOQ_BENEFITS.map((item, idx) => (
              <div key={idx} className="pl-category" style={{ cursor: 'default' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#9a3412', background: '#ffedd5', padding: '4px 10px', borderRadius: '999px', width: 'max-content', marginBottom: '12px' }}>
                  {item.badge}
                </span>
                <h3>{item.title}</h3>
                <p className="muted">{item.description}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: 'auto' }}>
                  {item.specs.map((spec, sIdx) => (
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

      {/* FAQs */}
      <FaqSection
        title="Low MOQ Manufacturing FAQs"
        subtitle="Answers on 50-piece minimums, size splits, custom branding and sample lead times."
        items={MOQ_FAQS}
        categoryBadge="Low MOQ Program"
      />
    </div>
  );
}
