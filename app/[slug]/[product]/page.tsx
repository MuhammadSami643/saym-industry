import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import BreadcrumbJsonLd from '../../components/BreadcrumbJsonLd';
import FaqSection from '../../components/FaqSection';
import ContactForm from '../../components/ContactForm';
import ProductDetailGallery from '../../components/ProductDetailGallery';
import { ArrowRightIcon, WhatsAppIcon } from '../../components/AdminIcons';
import {
  getProductByRoute,
  getProductRouteParams,
  getRelatedProducts,
} from '../../lib/productLookup';
import { getFaqsByPage } from '../../lib/faqsStore';

export const dynamicParams = false;

interface PageProps {
  params: Promise<{ slug: string; product: string }>;
}

export async function generateStaticParams() {
  return getProductRouteParams();
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug: category, product: productSlug } = await params;
  const product = getProductByRoute(category, productSlug);

  if (!product) {
    return {};
  }

  const canonicalPath = `/${product.categorySlug}/${product.slug}`;
  const ogImage = product.images[0]?.src || '/images/site/site-og-cover.webp';

  return {
    title: {
      absolute: product.metaTitle,
    },
    description: product.metaDescription,
    keywords: [product.primaryKeyword, ...product.secondaryKeywords],
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: product.metaTitle,
      description: product.metaDescription,
      url: canonicalPath,
      type: 'website',
      siteName: 'Bin Rasool Enterprises',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 1200,
          alt: product.images[0]?.alt || product.h1,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: product.metaTitle,
      description: product.metaDescription,
      images: [ogImage],
    },
  };
}

export default async function ProductDetailPageRoute({ params }: PageProps) {
  const { slug: category, product: productSlug } = await params;
  const product = getProductByRoute(category, productSlug);

  if (!product) {
    notFound();
  }

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://binrasoolenterprises.com';
  const canonicalUrl = `${baseUrl}/${product.categorySlug}/${product.slug}`;
  const whatsappMessage = encodeURIComponent(
    `Hi Bin Rasool Enterprises, I would like a factory quote for: ${product.name}\n\nProduct page: ${canonicalUrl}`
  );
  const whatsappUrl = `https://wa.me/923133599241?text=${whatsappMessage}`;
  const relatedProducts = getRelatedProducts(product, 4);

  let pageFaqs = product.faqs.map((f, i) => ({ id: `${product.slug}-faq-${i + 1}`, ...f }));
  try {
    const adminFaqs = await getFaqsByPage(`product:${product.slug}`);
    if (Array.isArray(adminFaqs) && adminFaqs.length > 0) {
      pageFaqs = adminFaqs.map((f, i) => ({
        id: f.id || `${product.slug}-faq-${i + 1}`,
        question: f.question,
        answer: f.answer,
      }));
    }
  } catch {
    // Fallback cleanly to built-in unique product FAQs when Supabase is unavailable at build time
  }

  const manufacturingServices = [
    {
      title: 'Private Label Manufacturing',
      description: 'Turnkey OEM branding with 50D damask neck labels, foil hang tags, custom hardware, and frosted EVA polybags.',
      href: '/private-label-manufacturing',
      badge: 'Full Branding',
    },
    {
      title: 'Low MOQ Production',
      description: 'Launch new drops safely starting from 30–50 pieces per style and colour with split XS–2XL size curves.',
      href: '/low-moq-activewear-manufacturer',
      badge: 'From 30–50 pcs',
    },
    {
      title: 'Order Physical Sample',
      description: 'Test fit, fabric hand-feel, stitching, and print clarity via custom proto samples shipped worldwide by DHL Express.',
      href: '/order-sample',
      badge: '7–10 Days',
    },
    {
      title: 'Quality Control Process',
      description: 'In-house 4-stage inspection covering fabric GSM, inline stitching, measurement tolerances, and final packing.',
      href: '/quality-control',
      badge: 'AQL 2.5 Aligned',
    },
  ];

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.metaDescription,
    image: product.images.map((img) =>
      img.src.startsWith('http') ? img.src : `${baseUrl}${img.src}`
    ),
    sku: product.slug,
    category: product.category,
    url: canonicalUrl,
    brand: {
      '@type': 'Brand',
      name: 'Bin Rasool Enterprises',
    },
    manufacturer: {
      '@type': 'Organization',
      name: 'Bin Rasool Enterprises',
      url: baseUrl,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Sialkot',
        addressRegion: 'Punjab',
        addressCountry: 'PK',
      },
    },
    material: product.specs[0]?.value,
    additionalProperty: product.specs.map((row) => ({
      '@type': 'PropertyValue',
      name: row.label,
      value: row.value,
    })),
  };

  return (
    <div className="product-detail-page" style={{ background: '#ffffff' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      {/* Breadcrumb & Hero Overview */}
      <section
        style={{
          background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)',
          padding: '28px 0 56px',
          borderBottom: '1px solid #e2e8f0',
        }}
      >
        <div className="container">
          <BreadcrumbJsonLd
            items={[
              { label: 'Home', href: '/' },
              { label: product.categoryLabel, href: `/${product.categorySlug}` },
              { label: product.name },
            ]}
            style={{ marginBottom: '24px' }}
          />

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
              gap: '44px',
              alignItems: 'start',
            }}
          >
            {/* Left: Studio Image Gallery */}
            <ProductDetailGallery images={product.images} moq={product.moq} />

            {/* Right: H1, Intro & Key Metrics */}
            <div>
              <Link
                href={`/${product.categorySlug}`}
                className="pdp-category-badge"
                style={{
                  display: 'inline-block',
                  fontSize: '12px',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.07em',
                  color: '#9a3412',
                  background: '#fef3e2',
                  border: '1px solid #fed7aa',
                  padding: '4px 12px',
                  borderRadius: '999px',
                  textDecoration: 'none',
                  marginBottom: '14px',
                }}
              >
                {product.categoryLabel}
              </Link>

              <h1
                style={{
                  fontSize: 'clamp(1.75rem, 3vw, 2.35rem)',
                  fontWeight: 900,
                  color: '#0f172a',
                  lineHeight: 1.18,
                  margin: '0 0 16px',
                  letterSpacing: '-0.02em',
                }}
              >
                {product.h1}
              </h1>

              {product.intro.map((para, idx) => (
                <p
                  key={idx}
                  style={{
                    fontSize: '15.5px',
                    lineHeight: 1.72,
                    color: idx === 0 ? '#1e293b' : '#475569',
                    margin: '0 0 14px',
                  }}
                >
                  {para}
                </p>
              ))}

              <p
                style={{
                  fontSize: '13.5px',
                  lineHeight: 1.55,
                  color: '#334155',
                  background: '#f8fafc',
                  borderLeft: '3px solid var(--brand-orange, #f3a626)',
                  padding: '10px 14px',
                  borderRadius: '0 8px 8px 0',
                  margin: '16px 0 18px',
                }}
              >
                <strong>Note on Colour:</strong> The colour shown is a sample reference only — any custom Pantone colour, dye wash, or contrast trim combination can be manufactured to order.
              </p>

              {/* Key B2B Snapshot Cards */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                  gap: '12px',
                  margin: '24px 0',
                }}
              >
                <div
                  style={{
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    padding: '12px 14px',
                  }}
                >
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Opening MOQ
                  </div>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a', marginTop: '3px' }}>
                    {product.moq}
                  </div>
                </div>
                <div
                  style={{
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    padding: '12px 14px',
                  }}
                >
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Production Lead Time
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a', marginTop: '3px' }}>
                    {product.leadTime}
                  </div>
                </div>
                <div
                  style={{
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    padding: '12px 14px',
                  }}
                >
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Factory Origin
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a', marginTop: '3px' }}>
                    Sialkot, Pakistan (DHL)
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '20px' }}>
                <a
                  href="#quote-form"
                  className="btn btn-primary"
                  style={{ padding: '12px 24px', fontSize: '14.5px', fontWeight: 800 }}
                >
                  Request Factory Quote
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pdp-wa-btn"
                  style={{
                    padding: '12px 20px',
                    fontSize: '14px',
                    fontWeight: 800,
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    boxShadow: '0 4px 12px rgba(21, 128, 61, 0.25)',
                  }}
                >
                  <WhatsAppIcon size={17} />
                  <span>WhatsApp Quote</span>
                </a>
                <Link
                  href="/order-sample"
                  className="btn btn-outline-dark"
                  style={{
                    padding: '12px 20px',
                    fontSize: '14px',
                    fontWeight: 700,
                  }}
                >
                  Order Physical Sample
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Technical Specifications Table */}
      <section style={{ padding: '56px 0', background: '#ffffff' }}>
        <div className="container" style={{ maxWidth: '1040px' }}>
          <span className="pl-label">Technical Specifications</span>
          <h2 style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2rem)', fontWeight: 800, color: '#0f172a', margin: '6px 0 20px' }}>
            {product.name} Construction Spec Sheet
          </h2>
          <div
            style={{
              border: '1px solid #e2e8f0',
              borderRadius: '14px',
              overflow: 'hidden',
              overflowX: 'auto',
              boxShadow: '0 2px 12px rgba(15, 23, 42, 0.03)',
            }}
          >
            <table style={{ width: '100%', minWidth: '480px', borderCollapse: 'collapse', fontSize: '14.5px' }}>
              <tbody>
                {product.specs.map((row, idx) => (
                  <tr
                    key={row.label}
                    style={{
                      background: idx % 2 === 0 ? '#f8fafc' : '#ffffff',
                      borderBottom: idx === product.specs.length - 1 ? 'none' : '1px solid #e2e8f0',
                    }}
                  >
                    <th
                      scope="row"
                      style={{
                        textAlign: 'left',
                        padding: '14px 20px',
                        width: '32%',
                        fontWeight: 800,
                        color: '#0f172a',
                        verticalAlign: 'top',
                      }}
                    >
                      {row.label}
                    </th>
                    <td
                      style={{
                        padding: '14px 20px',
                        color: '#334155',
                        lineHeight: 1.55,
                      }}
                    >
                      {row.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Fabric & Customization Options */}
      <section style={{ padding: '56px 0', background: '#f8fafc', borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
              gap: '32px',
            }}
          >
            {/* Fabric Options */}
            <div
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '14px',
                padding: '28px',
              }}
            >
              <span className="pl-label">Material Options</span>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#0f172a', margin: '6px 0 18px' }}>
                {product.fabricHeading}
              </h2>
              <div style={{ display: 'grid', gap: '16px' }}>
                {product.fabricOptions.map((opt) => (
                  <div
                    key={opt.name}
                    style={{
                      paddingBottom: '14px',
                      borderBottom: '1px solid #f1f5f9',
                    }}
                  >
                    <h3 style={{ fontSize: '15.5px', fontWeight: 800, color: '#0f172a', margin: '0 0 4px' }}>
                      {opt.name}
                    </h3>
                    <p style={{ fontSize: '14px', color: '#475569', lineHeight: 1.6, margin: 0 }}>
                      {opt.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Customization Options */}
            <div
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '14px',
                padding: '28px',
              }}
            >
              <span className="pl-label">Private Label Upgrades</span>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#0f172a', margin: '6px 0 18px' }}>
                {product.customizationHeading}
              </h2>
              <div style={{ display: 'grid', gap: '16px' }}>
                {product.customizationOptions.map((opt) => (
                  <div
                    key={opt.name}
                    style={{
                      paddingBottom: '14px',
                      borderBottom: '1px solid #f1f5f9',
                    }}
                  >
                    <h3 style={{ fontSize: '15.5px', fontWeight: 800, color: '#0f172a', margin: '0 0 4px' }}>
                      {opt.name}
                    </h3>
                    <p style={{ fontSize: '14px', color: '#475569', lineHeight: 1.6, margin: 0 }}>
                      {opt.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sizing & Fit Guide */}
      <section style={{ padding: '56px 0', background: '#ffffff' }}>
        <div className="container" style={{ maxWidth: '1040px' }}>
          <span className="pl-label">Grading &amp; Fit</span>
          <h2 style={{ fontSize: 'clamp(1.45rem, 2.3vw, 1.9rem)', fontWeight: 800, color: '#0f172a', margin: '6px 0 10px' }}>
            {product.sizing.heading}
          </h2>
          <p style={{ fontSize: '15px', color: '#475569', lineHeight: 1.65, margin: '0 0 22px', maxWidth: '760px' }}>
            {product.sizing.fitNotes}
          </p>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '14px',
            }}
          >
            {product.sizing.rows.map((row) => (
              <div
                key={row.size}
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '18px 20px',
                }}
              >
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>
                  {row.size}
                </div>
                <div style={{ fontSize: '13.5px', color: '#475569', lineHeight: 1.55 }}>
                  {row.details}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Manufacturing Services Block */}
      <section style={{ padding: '56px 0', background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
        <div className="container">
          <div style={{ marginBottom: '28px' }}>
            <span className="pl-label">End-to-End OEM Support</span>
            <h2 style={{ fontSize: 'clamp(1.5rem, 2.4vw, 2rem)', fontWeight: 800, color: '#0f172a', margin: '6px 0 8px' }}>
              Manufacturing Services
            </h2>
            <p style={{ fontSize: '15px', color: '#475569', margin: 0, maxWidth: '680px', lineHeight: 1.6 }}>
              Explore the core factory workflows that support your custom {product.name} order from prototype sampling to final export carton inspection.
            </p>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
              gap: '16px',
            }}
          >
            {manufacturingServices.map((svc) => (
              <Link
                key={svc.href}
                href={svc.href}
                className="pdp-service-card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '14px',
                  padding: '22px',
                  textDecoration: 'none',
                  color: 'inherit',
                  boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)',
                }}
              >
                <span
                  style={{
                    alignSelf: 'flex-start',
                    fontSize: '11px',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: '#9a3412',
                    background: '#fef3e2',
                    padding: '4px 10px',
                    borderRadius: '999px',
                    marginBottom: '12px',
                  }}
                >
                  {svc.badge}
                </span>
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a', margin: '0 0 8px' }}>
                  {svc.title}
                </h3>
                <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: 1.6, margin: '0 0 16px', flexGrow: 1 }}>
                  {svc.description}
                </p>
                <span
                  className="pdp-service-arrow"
                  style={{
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#0f172a',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <span>Learn More</span>
                  <ArrowRightIcon size={13} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Product-Specific FAQs (with FAQPage JSON-LD) */}
      <FaqSection
        categoryBadge="Product FAQs"
        title={`Frequently Asked Questions: ${product.name}`}
        subtitle={`Technical details covering fabric specs, private label branding, and MOQ for ${product.name}.`}
        items={pageFaqs}
        backgroundColor="#ffffff"
      />

      {/* Inline Quote Form (Pre-filled with this product) */}
      <section
        id="quote-form"
        style={{
          padding: '64px 0',
          background: 'linear-gradient(135deg, #0b1116 0%, #111827 65%, #1e293b 100%)',
          borderTop: '3px solid var(--brand-orange)',
        }}
      >
        <div className="container" style={{ maxWidth: '820px' }}>
          <div style={{ textAlign: 'center', marginBottom: '28px', color: '#ffffff' }}>
            <span
              style={{
                display: 'inline-block',
                fontSize: '11.5px',
                fontWeight: 800,
                color: '#fbbf24',
                background: 'rgba(245, 158, 11, 0.14)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                padding: '4px 12px',
                borderRadius: '999px',
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
                marginBottom: '10px',
              }}
            >
              Direct Factory Quote &bull; {product.moq} MOQ
            </span>
            <h2 style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.15rem)', fontWeight: 900, margin: '0 0 8px', color: '#ffffff' }}>
              Get Pricing &amp; Sample Lead Time for {product.name}
            </h2>
            <p style={{ fontSize: '14.5px', color: '#cbd5e1', margin: 0, lineHeight: 1.6 }}>
              Share your target quantity, colors, and branding brief. Our Sialkot merchandising desk replies within 24 business hours.
            </p>
          </div>

          <ContactForm
            initialCategory={product.contactCategory}
            initialProduct={product.name}
            heading={`Request OEM Quote: ${product.name}`}
            subheading="Your selected style is pre-filled below—just add your quantity, branding notes, or attach a tech pack."
          />
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section style={{ padding: '64px 0', background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
          <div className="container">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                flexWrap: 'wrap',
                gap: '16px',
                marginBottom: '28px',
              }}
            >
              <div>
                <span className="pl-label">Related Styles</span>
                <h2 style={{ fontSize: 'clamp(1.5rem, 2.4vw, 2rem)', fontWeight: 800, color: '#0f172a', margin: '6px 0 0' }}>
                  More {product.categoryLabel} Styles
                </h2>
              </div>
              <Link
                href={`/${product.categorySlug}`}
                className="pdp-view-all-link"
                style={{
                  fontSize: '14px',
                  fontWeight: 700,
                  color: '#0f172a',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <span>View Full Category</span>
                <ArrowRightIcon size={14} />
              </Link>
            </div>

            <div className="catalog-products-grid">
              {relatedProducts.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/${rel.categorySlug}/${rel.slug}`}
                  className="catalog-item-card"
                  style={{ textDecoration: 'none', color: 'inherit' }}
                >
                  <div
                    style={{
                      position: 'relative',
                      width: '100%',
                      aspectRatio: '1 / 1',
                      background: '#f1f5f9',
                      overflow: 'hidden',
                    }}
                  >
                    <img
                      src={rel.images[0]?.src}
                      alt={rel.images[0]?.alt || rel.name}
                      loading="lazy"
                      decoding="async"
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  </div>
                  <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        color: '#9a3412',
                        marginBottom: '6px',
                      }}
                    >
                      MOQ {rel.moq}
                    </span>
                    <h3
                      style={{
                        fontSize: '15px',
                        fontWeight: 800,
                        margin: '0 0 8px',
                        color: '#0f172a',
                        lineHeight: 1.35,
                      }}
                    >
                      {rel.name}
                    </h3>
                    <span
                      style={{
                        marginTop: 'auto',
                        fontSize: '13px',
                        fontWeight: 700,
                        color: '#0f172a',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <span>View Specs &amp; Quote</span>
                      <ArrowRightIcon size={12} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
