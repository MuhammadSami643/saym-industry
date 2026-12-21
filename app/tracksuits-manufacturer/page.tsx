import Link from 'next/link';
import { ArrowRightIcon } from '../components/AdminIcons';
import FaqSection from '../components/FaqSection';
import { getFaqsByPage } from '../lib/faqsStore';

export const dynamic = 'force-dynamic';
import BreadcrumbJsonLd from '../components/BreadcrumbJsonLd';
import { getProductDetailHref } from '../lib/productLookup';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Custom Tracksuit Manufacturer in Pakistan",
  description: "Tracksuit manufacturer in Pakistan crafting poly-tricot, French terry, windbreaker and fleece warm-up sets. 7–10 day sampling and 50 sets MOQ.",
  keywords: [
    "tracksuits manufacturer",
    "custom tracksuits manufacturer",
    "athletic warmups manufacturer",
    "poly tricot tracksuit manufacturer",
    "fleece tracksuit manufacturer",
    "custom tracksuits Pakistan",
    "private label tracksuits",
    "retro nylon windbreaker tracksuit",
    "club training tracksuit wholesale",
    "velour tracksuit manufacturer",
    "tapered track pants manufacturer",
    "track jackets manufacturer Sialkot"
  ],
  alternates: {
    canonical: '/tracksuits-manufacturer',
  },
  openGraph: {
    title: "Custom Tracksuit Manufacturer in Pakistan | Bin Rasool",
    description: "Tracksuit manufacturer in Pakistan crafting poly-tricot, French terry, windbreaker and fleece warm-up sets. 7–10 day sampling and 50 sets MOQ.",
    url: "/tracksuits-manufacturer",
    images: [{ url: "/images/categories/custom-tracksuits-craftsmanship.jpg", width: 1024, height: 682 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Custom Tracksuit Manufacturer in Pakistan | Bin Rasool",
    description: "Tracksuit manufacturer in Pakistan crafting poly-tricot, French terry, windbreaker and fleece warm-up sets. 7–10 day sampling and 50 sets MOQ.",
    images: ["/images/categories/custom-tracksuits-craftsmanship.jpg"],
  },
};

const TRACKSUIT_CATEGORIES = [
  {
    title: "Poly-Tricot Athletic Presentation Tracksuit",
    description: "High-density poly-tricot full-zip warm-up jacket with dual white sleeve stripes, stand collar and matching tapered zippered-cuff pants.",
    image: "/images/catalog/tracksuits/poly-tricot-team-presentation-tracksuit-flatlay.jpg",
    link: "/contact-us?category=Tracksuits%20%26%20Warmups&product=Poly-Tricot%20Athletic%20Presentation%20Tracksuit",
  },
  {
    title: "Heavyweight French Terry Streetwear Tracksuit",
    description: "420 GSM 100% combed cotton loopback fleece in washed vintage charcoal black, boxy pullover hoodie paired with relaxed cuffed sweatpants.",
    image: "/images/catalog/tracksuits/heavyweight-french-terry-streetwear-tracksuit-flatlay.jpg",
    link: "/contact-us?category=Tracksuits%20%26%20Warmups&product=Heavyweight%20French%20Terry%20Streetwear%20Tracksuit",
  },
  {
    title: "Retro 90s Crinkle Nylon Windbreaker Tracksuit",
    description: "Lightweight crinkle taslan shell in color-blocked forest green, white chevron panels and black sleeves with bungee toggle ankle pants.",
    image: "/images/catalog/tracksuits/retro-crinkle-nylon-windbreaker-tracksuit-flatlay.jpg",
    link: "/contact-us?category=Tracksuits%20%26%20Warmups&product=Retro%2090s%20Crinkle%20Nylon%20Windbreaker%20Tracksuit",
  },
  {
    title: "Sublimated Club Training Drill Tracksuit",
    description: "220 GSM dry-fit poly interlock performance jacket with subtle digital geometric gradient sublimation sleeves and slim-fit training pants.",
    image: "/images/catalog/tracksuits/sublimated-club-training-drill-tracksuit-flatlay.jpg",
    link: "/contact-us?category=Tracksuits%20%26%20Warmups&product=Sublimated%20Club%20Training%20Drill%20Tracksuit",
  },
  {
    title: "Quarter-Zip Performance Warm-Up Tracksuit",
    description: "240 GSM 4-way stretch double-knit pullover top in heather charcoal grey with thumbhole cuffs and matching slim-fit tapered joggers.",
    image: "/images/catalog/tracksuits/quarterzip-performance-warmup-tracksuit-flatlay.jpg",
    link: "/contact-us?category=Tracksuits%20%26%20Warmups&product=Quarter-Zip%20Performance%20Warm-Up%20Tracksuit",
  },
  {
    title: "Luxury Velvet / Velour Casual Tracksuit",
    description: "Plush 320 GSM stretch velour full-zip jacket in rich deep burgundy wine red with gold metal zipper and relaxed straight-leg pants.",
    image: "/images/catalog/tracksuits/luxury-velvet-velour-tracksuit-flatlay.jpg",
    link: "/contact-us?category=Tracksuits%20%26%20Warmups&product=Luxury%20Velvet%20%2F%20Velour%20Casual%20Tracksuit",
  },
  {
    title: "High-Visibility Reflective Night-Runner Tracksuit",
    description: "Matte black lightweight wind-resistant shell jacket with high-visibility silver high-visibility reflective trim chevron piping and matching runner pants.",
    image: "/images/catalog/tracksuits/reflective-3m-night-runner-tracksuit-flatlay.jpg",
    link: "/contact-us?category=Tracksuits%20%26%20Warmups&product=Reflective%203M%20Night-Runner%20Tracksuit",
  },
  {
    title: "Weatherproof Micro-Ripstop Sideline Tracksuit",
    description: "Water-resistant technical diamond ripstop shell jacket in tactical steel grey with stowaway hood and waterproof taped ankle-zip pants.",
    image: "/images/catalog/tracksuits/weatherproof-micro-ripstop-sideline-tracksuit-flatlay.jpg",
    link: "/contact-us?category=Tracksuits%20%26%20Warmups&product=Weatherproof%20Micro-Ripstop%20Sideline%20Tracksuit",
  },
  {
    title: "Heavyweight Fleece Full-Zip Winter Tracksuit",
    description: "450 GSM ultra-heavy brushed-back cotton fleece full-zip hoodie in athletic heather grey with metal hardware and matching sweatpants.",
    image: "/images/catalog/tracksuits/heavyweight-fleece-fullzip-winter-tracksuit-flatlay.jpg",
    link: "/contact-us?category=Tracksuits%20%26%20Warmups&product=Heavyweight%20Fleece%20Full-Zip%20Winter%20Tracksuit",
  },
  {
    title: "Athletic Tricot Stand-Collar Track Jacket",
    description: "High-density poly-tricot stand-up collar jacket in deep racing green with dual white sleeve stripes, metal front zip and zip pockets.",
    image: "/images/catalog/tracksuits/athletic-tricot-stand-collar-track-jacket-flatlay.jpg",
    link: "/contact-us?category=Tracksuits%20%26%20Warmups&product=Athletic%20Tricot%20Stand-Collar%20Track%20Jacket",
  },
  {
    title: "Tapered Track Pants with Ankle Zippers",
    description: "Technical double-knit poly-spandex athletic track pants in jet black with dual white side stripes and concealed bottom ankle zippers.",
    image: "/images/catalog/tracksuits/tapered-track-pants-ankle-zippers-flatlay.jpg",
    link: "/contact-us?category=Tracksuits%20%26%20Warmups&product=Tapered%20Track%20Pants%20with%20Ankle%20Zippers",
  },
  {
    title: "Summer French Terry Short Tracksuit",
    description: "360 GSM combed cotton loopback boxy short-sleeve crewneck top in bone cream paired with matching 6-inch athletic cut sweat shorts.",
    image: "/images/catalog/tracksuits/summer-french-terry-short-tracksuit-flatlay.jpg",
    link: "/contact-us?category=Tracksuits%20%26%20Warmups&product=Summer%20French%20Terry%20Short%20Tracksuit",
  },
];

const RELATED_SERVICES = [
  { name: "Sportswear & Teamwear", href: "/sportswear-manufacturer" },
  { name: "Heavyweight Hoodies", href: "/hoodies-manufacturer" },
  { name: "Streetwear Manufacturer", href: "/streetwear-manufacturer" },
  { name: "Fitness & Activewear", href: "/fitness-wear-manufacturer" },
  { name: "Boxing Gear Wholesale", href: "/boxing-gear-manufacturer" },
  { name: "Private Label Packaging", href: "/private-label-manufacturing" },
  { name: "USA Apparel Importers", href: "/private-label-activewear-manufacturer-usa" },
  { name: "Full Product Catalog", href: "/product-catalog" },
];

export default async function TracksuitsManufacturerPage() {
  const faqs = await getFaqsByPage('tracksuits');
  return (
    <div className="tracksuits-page">
      {/* Hero Banner */}
      <section className="hero">
        <div className="container">
          <BreadcrumbJsonLd
            items={[
              { label: 'Home', href: '/' },
              { label: 'Tracksuits & Warmups Manufacturer' },
            ]}
            style={{ marginBottom: '20px' }}
          />
          <div className="pl-hero-grid">
            <div>
              <span className="pl-kicker">ATHLETIC WARM-UPS &amp; SWEAT SUITS &bull; SIALKOT, PAKISTAN</span>
              <h1>Tracksuit Manufacturer in Pakistan</h1>
              <p>
                Factory-direct custom tracksuits and presentation warm-up suits manufactured in Sialkot, Pakistan. From professional poly-tricot team suits and 450 GSM luxury French Terry streetwear sets to retro crinkle nylon windbreakers and football drill suits with low 50 sets MOQ.
              </p>
              <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', marginTop: '26px' }}>
                <Link href="/contact-us" className="btn btn-primary">
                  Request Tracksuit Quote
                </Link>
                <Link href="/product-catalog" className="btn btn-outline" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}>
                  Explore Product Catalog
                </Link>
              </div>
            </div>
            <div className="pl-summary">
              <strong>Team Uniforms &amp; Streetwear Sets</strong>
              <p>High-density poly-tricot, 420+ GSM French Terry, custom yarn-dye ribbing, YKK or equivalent metal zippers at ankles and 50 sets MOQ with fast DHL worldwide sampling.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Craftsmanship Section */}
      <section className="section" style={{ background: 'var(--bg-light)', padding: '64px 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: '40px', alignItems: 'center' }}>
            <div>
              <span className="pl-label">Factory Direct Engineering</span>
              <h2 style={{ fontSize: 'clamp(1.8rem, 2.8vw, 2.2rem)', fontWeight: 800, color: '#0f172a', margin: '6px 0 16px' }}>
                Custom Athletic Tracksuits &amp; Warm-Ups Manufacturer (50 Sets MOQ)
              </h2>
              <p className="muted" style={{ fontSize: '15.5px', lineHeight: '1.75', marginBottom: '20px', color: '#475569' }}>
                Whether you need sideline presentation suits for professional sports clubs or high-end oversized French Terry tracksuits for a designer streetwear label, we manufacture matching two-piece sets with custom ribbing, YKK or equivalent metal zippers and tailored fits.
              </p>
              <ul className="list" style={{ color: 'var(--text-main)', lineHeight: '1.9', marginBottom: '26px' }}>
                <li><strong>High-Density Poly-Tricot &amp; Interlock</strong> – Smooth athletic sheen, snag-resistant weave with brushed inner comfort.</li>
                <li><strong>380–450 GSM Heavy French Terry &amp; Fleece</strong> – 100% combed ringspun cotton for luxury streetwear silhouettes.</li>
                <li><strong>Concealed Ankle Zippers &amp; Reverse-Coil Pockets</strong> – Engineered for rapid sideline changes and secure storage.</li>
                <li><strong>Custom Trims, Aglets &amp; Multi-Color Piping</strong> – Laser-engraved metal aglets, jacquard elastics and high-visibility reflective trim.</li>
                <li><strong>Dye Sublimation &amp; 3D Embroidery</strong> – Sharp club badges, sponsor branding and durable silicone heat seals.</li>
              </ul>
              <Link href="/contact-us" className="btn btn-primary">
                Inquire About Tracksuit Production
              </Link>
            </div>

            <div className="card" style={{ padding: '0', overflow: 'hidden', boxShadow: 'var(--shadow-lg)', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
              <img
                src="/images/categories/custom-tracksuits-craftsmanship.jpg"
                alt="Custom Tracksuits Manufacturing Sialkot"
                style={{ width: '100%', height: 'auto', display: 'block', objectFit: 'cover' }}
              />
              <div style={{ padding: '24px', background: '#fff' }}>
                <span className="card-tag">Low MOQ from 50 sets</span>
                <h3 style={{ margin: '8px 0 6px', color: '#0f172a' }}>Direct Factory Production</h3>
                <p className="muted" style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>
                  Full private label package: branded neck tags, hangtags, frosted EVA bags and physical DHL pre-production samples.
                </p>
              </div>
            </div>
          </div>

          {/* Section: Core Tracksuits Showcase Grid */}
          <div style={{ marginTop: '72px', marginBottom: '36px' }}>
            <span className="pl-label">Product Showcase</span>
            <h2 style={{ fontSize: 'clamp(1.8rem, 2.8vw, 2.2rem)', fontWeight: 800, color: '#0f172a', margin: '6px 0 10px' }}>
              Core Tracksuits &amp; Warm-Up Styles
            </h2>
            <p style={{ color: '#475569', fontSize: '15.5px', margin: 0 }}>
              Customizable with your team colors, custom GSM weights, contrast piping, ankle zippers and private label trims.
            </p>
          </div>

          <div className="sw-category-grid">
            {TRACKSUIT_CATEGORIES.map((cat, idx) => {
              const href = getProductDetailHref(cat.title) || cat.link;
              return (
              <article key={idx} className="sw-category-card">
                <Link href={href} style={{ display: 'block' }}>
                  <img
                    src={cat.image}
                    alt={cat.title}
                    loading="lazy"
                    decoding="async"
                  />
                </Link>
                <div className="sw-category-card-body">
                  <h3>
                    <Link href={href} style={{ color: 'inherit', textDecoration: 'none' }}>
                      {cat.title}
                    </Link>
                  </h3>
                  <p>{cat.description}</p>
                  <Link href={href} className="sw-category-link">
                    <span>View Specs &amp; Quote</span>
                    <ArrowRightIcon size={15} />
                  </Link>
                </div>
              </article>
              );
            })}
          </div>

          {/* Related Collections Section */}
          <div style={{ marginTop: '64px', background: '#ffffff', padding: '36px', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
            <span style={{ color: 'var(--brand-orange, #f3a626)', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '1.5px', fontSize: '13px', display: 'block', marginBottom: '8px' }}>
              EXPLORE RELATED MANUFACTURING SERVICES
            </span>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: '0 0 16px' }}>
              Complementary Custom Apparel &amp; Export Programs
            </h3>
            <div className="pl-related-pills">
              {RELATED_SERVICES.map((s, idx) => (
                <Link key={idx} href={s.href} className="pl-related-pill">
                  {s.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Bottom CTA Box */}
          <div className="sw-cta-box" style={{ marginTop: '48px' }}>
            <h2>Ready to produce custom tracksuits for your brand or team?</h2>
            <p>
              Send your tech packs, sketches or reference sample photos. Our merchandising team will confirm fabric options, trims and deliver transparent factory pricing within 24 hours.
            </p>
            <div>
              <Link href="/contact-us" className="sw-btn-primary" style={{ padding: '16px 36px', fontSize: '16px' }}>
                Request Tracksuit Quote
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Category Specific FAQs */}
      <FaqSection
        title="Custom Tracksuits & Warmups FAQs"
        categoryBadge="Tracksuits"
        items={faqs}
      />
    </div>
  );
}
