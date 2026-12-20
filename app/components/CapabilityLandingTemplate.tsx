import Link from 'next/link';
import BreadcrumbJsonLd from './BreadcrumbJsonLd';
import FaqSection from './FaqSection';
import ContactForm from './ContactForm';
import { ArrowRightIcon } from './AdminIcons';

export interface CapabilityStep {
  title: string;
  body: string;
}

export interface CapabilityProductLink {
  href: string;
  name: string;
  categoryLabel: string;
  note: string;
}

export interface CapabilityLimitRow {
  factor: string;
  specification: string;
  guidance: string;
}

export interface CapabilityPageConfig {
  slug: string;
  breadcrumbGroup: string;
  breadcrumbGroupHref: string;
  breadcrumbLabel: string;
  badge: string;
  metaTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  h1: string;
  heroImage: string;
  heroImageAlt: string;
  intro: string[];
  overviewHeading: string;
  overviewParagraphs: string[];
  processKicker: string;
  processHeading: string;
  processSteps: CapabilityStep[];
  productsKicker: string;
  productsHeading: string;
  productsIntro: string;
  products: CapabilityProductLink[];
  limitsKicker: string;
  limitsHeading: string;
  limitsHeaders: [string, string, string];
  limitsRows: CapabilityLimitRow[];
  limitsFootnotes: string[];
  formCategory: string;
  formProduct: string;
  formHeading: string;
  formSubheading: string;
  faqTitle: string;
  faqSubtitle: string;
  faqBadge: string;
  faqs: { question: string; answer: string }[];
  relatedLinks: { href: string; label: string }[];
}

export default function CapabilityLandingTemplate({ config }: { config: CapabilityPageConfig }) {
  return (
    <div className="capability-landing-page">
      <main>
        {/* Hero */}
        <section className="hero" style={{ padding: '72px 0 56px' }}>
          <div className="container">
            <BreadcrumbJsonLd
              items={[
                { label: 'Home', href: '/' },
                { label: config.breadcrumbGroup, href: config.breadcrumbGroupHref },
                { label: config.breadcrumbLabel },
              ]}
              style={{ marginBottom: '20px' }}
            />

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
                gap: '32px',
                alignItems: 'center',
              }}
            >
              <div>
                <span className="pl-kicker">{config.badge}</span>
                <h1 style={{ fontSize: 'clamp(1.9rem, 3.6vw, 2.9rem)', margin: '12px 0 16px', lineHeight: 1.15 }}>
                  {config.h1}
                </h1>
                {config.intro.map((para, i) => (
                  <p
                    key={i}
                    style={{
                      color: '#cbd5e1',
                      fontSize: i === 0 ? '16.5px' : '15px',
                      lineHeight: 1.65,
                      margin: i === 0 ? '0 0 14px' : '0 0 22px',
                    }}
                  >
                    {para}
                  </p>
                ))}
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <a href="#quote-form" className="btn btn-primary">
                    Request Quote
                  </a>
                  <a
                    href={`https://wa.me/923133599241?text=${encodeURIComponent(
                      `Hi Bin Rasool, I am inquiring about ${config.h1} (https://binrasoolenterprises.com/${config.slug}).`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline"
                    style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}
                  >
                    WhatsApp Factory
                  </a>
                </div>
              </div>

              <div
                style={{
                  borderRadius: '14px',
                  overflow: 'hidden',
                  border: '1px solid rgba(255,255,255,0.12)',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.35)',
                  aspectRatio: '16 / 10',
                  background: '#0f172a',
                }}
              >
                <img
                  src={config.heroImage}
                  alt={config.heroImageAlt}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Technical Overview */}
        <section className="section" style={{ background: '#ffffff' }}>
          <div className="container content" style={{ maxWidth: '960px' }}>
            <h2>{config.overviewHeading}</h2>
            {config.overviewParagraphs.map((p, idx) => (
              <p key={idx} style={{ color: '#334155', fontSize: '15.5px', lineHeight: 1.75, marginBottom: '16px' }}>
                {p}
              </p>
            ))}
          </div>
        </section>

        {/* Process Steps */}
        <section className="section" style={{ background: 'var(--bg-light)' }}>
          <div className="container content">
            <span className="pl-label">{config.processKicker}</span>
            <h2>{config.processHeading}</h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
                gap: '20px',
                marginTop: '24px',
              }}
            >
              {config.processSteps.map((step, idx) => (
                <div
                  key={idx}
                  style={{
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    padding: '22px',
                  }}
                >
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '30px',
                      height: '30px',
                      borderRadius: '8px',
                      background: '#ffedd5',
                      color: '#9a3412',
                      fontWeight: 800,
                      fontSize: '13px',
                      marginBottom: '12px',
                    }}
                  >
                    {idx + 1}
                  </div>
                  <h3 style={{ fontSize: '1.08rem', fontWeight: 800, margin: '0 0 8px', color: '#0f172a' }}>
                    {step.title}
                  </h3>
                  <p className="muted" style={{ margin: 0, fontSize: '14.2px', lineHeight: 1.65 }}>
                    {step.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Best-Fit Products */}
        <section className="section" style={{ background: '#ffffff' }}>
          <div className="container content">
            <span className="pl-label">{config.productsKicker}</span>
            <h2>{config.productsHeading}</h2>
            <p className="muted" style={{ maxWidth: '780px', fontSize: '15px', lineHeight: 1.65 }}>
              {config.productsIntro}
            </p>
            <div
              className="pl-category-grid"
              style={{
                marginTop: '24px',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 270px), 1fr))',
              }}
            >
              {config.products.map((item) => (
                <Link key={item.href} href={item.href} className="pl-category">
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      color: 'var(--brand-orange-dark, #c2410c)',
                      marginBottom: '6px',
                    }}
                  >
                    {item.categoryLabel}
                  </span>
                  <h3 style={{ fontSize: '1.05rem', margin: '0 0 8px' }}>{item.name}</h3>
                  <p className="muted" style={{ fontSize: '13.8px', lineHeight: 1.6 }}>
                    {item.note}
                  </p>
                  <span className="category-mfg-link">
                    <span>View product specs</span>
                    <ArrowRightIcon size={14} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Limits & Minimums */}
        <section className="section" style={{ background: 'var(--bg-light)' }}>
          <div className="container content">
            <span className="pl-label">{config.limitsKicker}</span>
            <h2>{config.limitsHeading}</h2>
            <div className="pl-table-wrapper" style={{ marginTop: '20px' }}>
              <table className="pl-table">
                <thead>
                  <tr>
                    <th>{config.limitsHeaders[0]}</th>
                    <th>{config.limitsHeaders[1]}</th>
                    <th>{config.limitsHeaders[2]}</th>
                  </tr>
                </thead>
                <tbody>
                  {config.limitsRows.map((row, idx) => (
                    <tr key={idx}>
                      <td><strong>{row.factor}</strong></td>
                      <td>{row.specification}</td>
                      <td>{row.guidance}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {config.limitsFootnotes.length > 0 && (
              <div style={{ marginTop: '18px', display: 'grid', gap: '8px', maxWidth: '860px' }}>
                {config.limitsFootnotes.map((note, idx) => (
                  <p key={idx} style={{ margin: 0, fontSize: '14px', color: '#475569', lineHeight: 1.6 }}>
                    {note}
                  </p>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* FAQs */}
        <FaqSection
          title={config.faqTitle}
          subtitle={config.faqSubtitle}
          items={config.faqs}
          categoryBadge={config.faqBadge}
        />

        {/* Inline Quote Form */}
        <section id="quote-form" className="section" style={{ background: 'var(--bg-light)', scrollMarginTop: '80px' }}>
          <div className="container" style={{ maxWidth: '860px' }}>
            <ContactForm
              initialCategory={config.formCategory}
              initialProduct={config.formProduct}
              heading={config.formHeading}
              subheading={config.formSubheading}
            />
          </div>
        </section>

        {/* Related Links */}
        <section className="section" style={{ background: '#ffffff', padding: '36px 0' }}>
          <div className="container content">
            <span className="pl-label">Explore Related Pages</span>
            <nav aria-label="Related capabilities" className="pl-related-pills">
              {config.relatedLinks.map((lnk) => (
                <Link key={lnk.href} href={lnk.href} className="pl-related-pill">
                  {lnk.label}
                </Link>
              ))}
            </nav>
          </div>
        </section>
      </main>
    </div>
  );
}
