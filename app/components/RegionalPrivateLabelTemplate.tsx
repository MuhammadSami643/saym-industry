import Link from 'next/link';
import BreadcrumbJsonLd from './BreadcrumbJsonLd';
import FaqSection from './FaqSection';
import { ArrowRightIcon } from './AdminIcons';

export interface RegionalProductLine {
  label: string;
  href: string;
  heading: string;
  summary: string;
  ctaLabel: string;
}

export interface RegionalSpecRow {
  topic: string;
  detail: string;
  note: string;
}

export interface RegionalMarketConfig {
  slug: string;
  marketName: string;
  countryName: string;
  badge: string;
  metaTitle?: string;
  title: string;
  description: string;
  heroIntro: string;
  heroSummaryTitle: string;
  heroSummaryText: string;
  keywords?: string[];
  metrics: { val: string; lbl: string }[];
  marketFocus: {
    kicker: string;
    heading: string;
    intro: string;
    ctaLabel: string;
    points: { title: string; desc: string }[];
  };
  commercialsSection: {
    kicker: string;
    heading: string;
    headers: [string, string, string];
    tradeNotice?: string;
    rows: RegionalSpecRow[];
  };
  productLinesSection: {
    kicker: string;
    heading: string;
    lines: RegionalProductLine[];
  };
  ctaSection: {
    heading: string;
    text: string;
    buttonLabel: string;
  };
  faqSection: {
    title: string;
    subtitle: string;
    badge: string;
  };
  faqs: { question: string; answer: string }[];
}

export default function RegionalPrivateLabelTemplate({ config }: { config: RegionalMarketConfig }) {
  return (
    <div className="regional-private-label-page">
      <main style={{ minHeight: '60vh' }}>
        {/* Hero Section */}
        <section className="pl-hero">
          <div className="container">
            <BreadcrumbJsonLd
              items={[
                { label: 'Home', href: '/' },
                { label: 'Private Label', href: '/private-label-manufacturing' },
                { label: config.marketName },
              ]}
              style={{ marginBottom: '20px' }}
            />

            <div className="pl-hero-grid">
              <div>
                <span className="pl-kicker">{config.badge}</span>
                <h1>{config.title}</h1>
                <p>{config.heroIntro}</p>
              </div>

              <div className="pl-summary">
                <strong>{config.heroSummaryTitle}</strong>
                <p>{config.heroSummaryText}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Key Metrics Bar */}
        <section className="section" style={{ background: '#ffffff', borderBottom: '1px solid #e2e8f0', padding: '36px 0' }}>
          <div className="container">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
              {config.metrics.map((m, i) => (
                <div key={i} style={{ background: '#f8fafc', padding: '18px 20px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '22px', fontWeight: 900, color: 'var(--brand-orange-dark, #c57608)', lineHeight: 1.1 }}>{m.val}</div>
                  <div style={{ fontSize: '13px', color: '#64748b', marginTop: '6px', fontWeight: 600 }}>{m.lbl}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Market Focus & Requirements */}
        <section className="section">
          <div className="container content">
            <div className="pl-split">
              <div>
                <span className="pl-label">{config.marketFocus.kicker}</span>
                <h2>{config.marketFocus.heading}</h2>
                <p className="muted" style={{ lineHeight: 1.7, fontSize: '15px' }}>
                  {config.marketFocus.intro}
                </p>
                <div style={{ marginTop: '24px' }}>
                  <Link href="/contact-us" className="btn btn-primary" style={{ padding: '12px 24px' }}>
                    {config.marketFocus.ctaLabel}
                  </Link>
                </div>
              </div>

              <div style={{ display: 'grid', gap: '16px' }}>
                {config.marketFocus.points.map((pt, idx) => (
                  <div key={idx} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '20px 22px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 8px', color: '#0f172a' }}>{pt.title}</h3>
                    <p className="muted" style={{ margin: 0, fontSize: '14px', lineHeight: 1.6 }}>{pt.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Commercial Specifications Matrix */}
        <section className="section" style={{ background: 'var(--bg-light)' }}>
          <div className="container content">
            <span className="pl-label">{config.commercialsSection.kicker}</span>
            <h2>{config.commercialsSection.heading}</h2>

            {config.commercialsSection.tradeNotice && (
              <div
                style={{
                  marginTop: '16px',
                  padding: '14px 18px',
                  borderRadius: '10px',
                  background: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  fontSize: '13.5px',
                  color: '#334155',
                  lineHeight: 1.6,
                }}
              >
                {config.commercialsSection.tradeNotice}
              </div>
            )}

            <div className="pl-table-wrapper" style={{ marginTop: '24px' }}>
              <table className="pl-table">
                <thead>
                  <tr>
                    <th>{config.commercialsSection.headers[0]}</th>
                    <th>{config.commercialsSection.headers[1]}</th>
                    <th>{config.commercialsSection.headers[2]}</th>
                  </tr>
                </thead>
                <tbody>
                  {config.commercialsSection.rows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      <td><strong>{row.topic}</strong></td>
                      <td>{row.detail}</td>
                      <td>{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Full Product Lines Covered (Activewear, Hoodies & Streetwear, Teamwear, Fight Gear, Denim) */}
        <section className="section">
          <div className="container content">
            <span className="pl-label">{config.productLinesSection.kicker}</span>
            <h2>{config.productLinesSection.heading}</h2>

            <div className="pl-category-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))' }}>
              {config.productLinesSection.lines.map((line, lIdx) => (
                <Link key={lIdx} className="pl-category" href={line.href}>
                  <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--brand-orange-dark, #c2410c)', marginBottom: '6px' }}>
                    {line.label}
                  </span>
                  <h3>{line.heading}</h3>
                  <p className="muted">{line.summary}</p>
                  <span className="category-mfg-link">
                    <span>{line.ctaLabel}</span>
                    <ArrowRightIcon size={15} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section className="section">
          <div className="container">
            <div className="pl-cta">
              <div>
                <h2>{config.ctaSection.heading}</h2>
                <p>{config.ctaSection.text}</p>
              </div>
              <Link href="/contact-us" className="btn btn-primary" style={{ whiteSpace: 'nowrap', padding: '14px 28px' }}>
                {config.ctaSection.buttonLabel}
              </Link>
            </div>
          </div>
        </section>

        {/* FAQs */}
        <FaqSection
          title={config.faqSection.title}
          subtitle={config.faqSection.subtitle}
          items={config.faqs}
          categoryBadge={config.faqSection.badge}
        />

        {/* Related Markets Navigation */}
        <section className="section" style={{ background: 'var(--bg-light)', padding: '40px 0' }}>
          <div className="container content">
            <span className="pl-label">Export Regions</span>
            <nav aria-label="Export market pages" className="pl-related-pills">
              <Link href="/private-label-activewear-manufacturer-usa" className="pl-related-pill">USA</Link>
              <Link href="/private-label-activewear-manufacturer-uk" className="pl-related-pill">UK</Link>
              <Link href="/private-label-activewear-manufacturer-europe" className="pl-related-pill">Europe</Link>
              <Link href="/private-label-activewear-manufacturer-germany" className="pl-related-pill">Germany</Link>
              <Link href="/private-label-activewear-manufacturer-france" className="pl-related-pill">France</Link>
              <Link href="/private-label-activewear-manufacturer-netherlands" className="pl-related-pill">Netherlands</Link>
              <Link href="/private-label-activewear-manufacturer-italy" className="pl-related-pill">Italy</Link>
              <Link href="/private-label-activewear-manufacturer-spain" className="pl-related-pill">Spain</Link>
              <Link href="/private-label-activewear-manufacturer-australia" className="pl-related-pill">Australia</Link>
              <Link href="/private-label-activewear-manufacturer-new-zealand" className="pl-related-pill">New Zealand</Link>
              <Link href="/private-label-activewear-manufacturer-south-africa" className="pl-related-pill">South Africa</Link>
              <Link href="/activewear-manufacturer-for-startups" className="pl-related-pill">Startups</Link>
            </nav>
          </div>
        </section>
      </main>
    </div>
  );
}
