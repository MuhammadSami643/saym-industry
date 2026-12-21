import Link from 'next/link';
import FaqSection from '../components/FaqSection';
import { getFaqsByPage } from '../lib/faqsStore';

export const dynamic = 'force-dynamic';
import BreadcrumbJsonLd from '../components/BreadcrumbJsonLd';
import { getProductDetailHref } from '../lib/productLookup';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Custom Denim Jeans Manufacturer in Pakistan",
  description: "Denim jeans manufacturer in Pakistan crafting raw selvedge, baggy, cargo jeans and washed trucker jackets. 7–10 day sampling and 30 pcs MOQ.",
  keywords: [
    "jeans manufacturer",
    "custom jeans manufacturer",
    "denim manufacturer",
    "selvedge denim manufacturer",
    "private label jeans",
    "denim jacket manufacturer",
    "jeans manufacturer Pakistan",
    "custom jeans manufacturer low MOQ",
    "selvedge denim manufacturer Pakistan",
    "14 oz raw selvedge denim manufacturer",
    "custom denim jacket manufacturer",
    "acid wash jeans manufacturer",
    "stone wash jeans manufacturer",
    "carpenter jeans manufacturer",
    "custom leather patch jeans manufacturer",
    "custom metal buttons jeans manufacturer",
    "Sialkot jeans manufacturer"
  ],
  alternates: {
    canonical: '/jeans-manufacturer',
  },
  openGraph: {
    title: "Custom Denim Jeans Manufacturer in Pakistan | Bin Rasool",
    description: "Denim jeans manufacturer in Pakistan crafting raw selvedge, baggy, cargo jeans and washed trucker jackets. 7–10 day sampling and 30 pcs MOQ.",
    url: "/jeans-manufacturer",
    images: [{ url: "/images/categories/custom-denim-jeans-craftsmanship.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Custom Denim Jeans Manufacturer in Pakistan | Bin Rasool",
    description: "Denim jeans manufacturer in Pakistan crafting raw selvedge, baggy, cargo jeans and washed trucker jackets. 7–10 day sampling and 30 pcs MOQ.",
    images: ["/images/categories/custom-denim-jeans-craftsmanship.jpg"],
  },
};

const JEANS_CATEGORIES = [
  {
    title: "Raw Indigo Redline Selvedge Denim Jeans",
    description: "14.5 oz authentic shuttle-loom raw selvedge denim featuring crisp redline ID outseam, copper rivets, donut shank buttons and chainstitched hem.",
    image: "/images/catalog/denim-jeans/raw-indigo-redline-selvedge-jeans-flatlay.jpg",
    link: "/contact-us?category=Custom%20Denim%20%26%20Jeans&product=Raw%20Indigo%20Redline%20Selvedge%20Denim%20Jeans",
  },
  {
    title: "Vintage 90s Baggy Skater Jeans",
    description: "13.5 oz heavy enzyme stone-washed cotton denim in relaxed 90s skater baggy silhouette with wide leg opening and embossed leather back patch.",
    image: "/images/catalog/denim-jeans/vintage-90s-baggy-skater-jeans-flatlay.jpg",
    link: "/contact-us?category=Custom%20Denim%20%26%20Jeans&product=Vintage%2090s%20Baggy%20Skater%20Jeans",
  },
  {
    title: "Acid-Wash Distressed Streetwear Denim",
    description: "High-contrast acid marble stone wash denim with intentional knee distress shredding, horizontal whisker fading and reinforced pocket bags.",
    image: "/images/catalog/denim-jeans/acid-wash-distressed-streetwear-jeans-flatlay.jpg",
    link: "/contact-us?category=Custom%20Denim%20%26%20Jeans&product=Acid-Wash%20Distressed%20Streetwear%20Denim",
  },
  {
    title: "Heavyweight Carpenter Utility Denim Workwear",
    description: "14 oz medium vintage-washed durable carpenter jeans featuring reinforced double-knee utility panels, hammer loop and tool pockets.",
    image: "/images/catalog/denim-jeans/heavyweight-carpenter-utility-denim-flatlay.jpg",
    link: "/contact-us?category=Custom%20Denim%20%26%20Jeans&product=Heavyweight%20Carpenter%20Utility%20Denim%20Workwear",
  },
  {
    title: "Classic Raw Indigo Denim Trucker Jacket",
    description: "Rigid 15 oz raw denim trucker jacket featuring dual pointed chest flap pockets, antique brass shank hardware, waist tabs and welt pockets.",
    image: "/images/catalog/denim-jeans/classic-raw-denim-trucker-jacket-flatlay.jpg",
    link: "/contact-us?category=Custom%20Denim%20%26%20Jeans&product=Classic%20Raw%20Indigo%20Denim%20Trucker%20Jacket",
  },
  {
    title: "Black Overdyed Stacked Streetwear Jeans",
    description: "Jet black sulfur overdyed 12.5 oz stretch denim engineered with extended 36\" inseam for clean ankle stacking and matte black branded hardware.",
    image: "/images/catalog/denim-jeans/black-overdyed-stacked-streetwear-jeans-flatlay.jpg",
    link: "/contact-us?category=Custom%20Denim%20%26%20Jeans&product=Black%20Overdyed%20Stacked%20Streetwear%20Jeans",
  },
  {
    title: "Vintage Enzyme Washed Denim Jorts",
    description: "90s baggy knee-length denim shorts featuring raw frayed hems, subtle whisker abrasions, YKK or equivalent metal zippers and 5-pocket styling.",
    image: "/images/catalog/denim-jeans/vintage-washed-denim-jorts-flatlay.jpg",
    link: "/contact-us?category=Custom%20Denim%20%26%20Jeans&product=Vintage%20Enzyme%20Washed%20Denim%20Jorts",
  },
  {
    title: "Sherpa-Lined Winter Denim Trucker Jacket",
    description: "Heavy vintage medium-wash denim jacket insulated with ultra-warm faux sherpa fleece lining, fleece collar and quilted sleeve interior.",
    image: "/images/catalog/denim-jeans/sherpa-lined-winter-denim-jacket-flatlay.jpg",
    link: "/contact-us?category=Custom%20Denim%20%26%20Jeans&product=Sherpa-Lined%20Winter%20Denim%20Trucker%20Jacket",
  },
  {
    title: "Tactical Multi-Pocket Cargo Denim Pants",
    description: "Washed charcoal-black denim pants featuring 3D gusseted bellows cargo pockets, knee articulation darting and toggle bungee cord cuffs.",
    image: "/images/catalog/denim-jeans/tactical-multi-pocket-cargo-denim-flatlay.jpg",
    link: "/contact-us?category=Custom%20Denim%20%26%20Jeans&product=Tactical%20Multi-Pocket%20Cargo%20Denim%20Pants",
  },
  {
    title: "Bleach-Splattered Raw-Edge Skater Jeans",
    description: "Mid-wash skate denim custom finished with randomized artisanal bleach splash droplets, subtle whisker fading and raw distressed cuffs.",
    image: "/images/catalog/denim-jeans/bleach-splattered-raw-edge-skater-jeans-flatlay.jpg",
    link: "/contact-us?category=Custom%20Denim%20%26%20Jeans&product=Bleach-Splattered%20Raw-Edge%20Skater%20Jeans",
  },
  {
    title: "Women's High-Waisted Wide-Leg Denim",
    description: "High-waisted relaxed wide-leg denim in vintage enzyme wash with contour waist shaping, 5-pocket layout and leather back patch.",
    image: "/images/catalog/denim-jeans/womens-high-waisted-wide-leg-jeans-flatlay.jpg",
    link: "/contact-us?category=Custom%20Denim%20%26%20Jeans&product=Women%E2%80%99s%20High-Waisted%20Wide-Leg%20Denim",
  },
  {
    title: "2-Piece Cross-Hatch Selvedge Denim Suit Set",
    description: "15 oz matching raw selvedge trucker jacket and selvedge jeans 2-piece set with turned-up redline selvedge cuffs and brass shank buttons.",
    image: "/images/catalog/denim-jeans/cross-hatch-selvedge-denim-jacket-jeans-set-flatlay.jpg",
    link: "/contact-us?category=Custom%20Denim%20%26%20Jeans&product=2-Piece%20Cross-Hatch%20Selvedge%20Denim%20Suit%20Set",
  },
];

const RELATED_SERVICES = [
  { name: "Streetwear Manufacturer", href: "/streetwear-manufacturer" },
  { name: "Hoodies & Heavyweight Fleece", href: "/hoodies-manufacturer" },
  { name: "Custom Tracksuits & Warmups", href: "/tracksuits-manufacturer" },
  { name: "Sportswear & Teamwear", href: "/sportswear-manufacturer" },
  { name: "Fitness & Activewear", href: "/fitness-wear-manufacturer" },
  { name: "Boxing Gear & Fightwear", href: "/boxing-gear-manufacturer" },
  { name: "Private Label Manufacturing", href: "/private-label-manufacturing" },
  { name: "USA Clothing Brands", href: "/private-label-activewear-manufacturer-usa" },
  { name: "Full Product Catalog", href: "/product-catalog" },
];

export default async function JeansPage() {
  const faqs = await getFaqsByPage('jeans');

  return (
    <div className="jeans-page">
      {/* Section 1: Hero Banner */}
      <section className="hero">
        <div className="container">
          <BreadcrumbJsonLd
            items={[
              { label: 'Home', href: '/' },
              { label: 'Jeans & Denim Manufacturer' },
            ]}
            style={{ marginBottom: '20px' }}
          />

          <div className="pl-hero-grid">
            <div>
              <span className="pl-kicker">OEM DENIM APPAREL FACTORY &bull; SIALKOT, PAKISTAN</span>
              <h1>Denim Jeans Manufacturer in Pakistan</h1>
              <p>
                OEM private label jeans manufacturer in Sialkot, Pakistan. We specialize in 14.5 oz raw selvedge denim, stretch slim jeans, baggy 90s streetwear cuts, cargo and carpenter utility denim, sherpa trucker jackets, enzyme stone washes, laser whiskering and custom embossed leather patches with low MOQs.
              </p>
              <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', marginTop: '26px' }}>
                <Link href="/contact-us" className="btn btn-primary">
                  Request Denim Tech Pack Quote
                </Link>
                <a href="#collection" className="btn btn-outline" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}>
                  View Denim Catalog
                </a>
              </div>
            </div>

            <div className="pl-summary">
              <strong>Raw Selvedge &amp; Industrial Washes</strong>
              <p>12 oz to 16 oz rigid and stretch denim, baggy skater cuts, cargo denim, custom leather back patches and cast metal shanks with 30 pcs MOQ.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Technical Overview & Craftsmanship */}
      <section className="section" style={{ background: '#f8fafc', padding: '64px 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: '40px', alignItems: 'center' }}>
            <div>
              <span className="pl-label">Denim Craftsmanship</span>
              <h2 style={{ fontSize: 'clamp(1.8rem, 2.8vw, 2.2rem)', fontWeight: 800, color: '#0f172a', margin: '6px 0 16px' }}>
                12–14oz Raw Selvedge &amp; Custom Denim Jeans Manufacturer
              </h2>
              <p className="muted" style={{ fontSize: '15.5px', lineHeight: '1.75', marginBottom: '20px', color: '#475569' }}>
                From Japanese-style shuttle-loom selvedge outseams to heavy garment enzyme stone washes, our denim master craftsmen engineer authentic jeans that stand the test of time. Every pair is cut with precision, sewn using heavy-gauge contrast threads and finished with custom cast trims.
              </p>
              <ul className="list" style={{ color: 'var(--text-main)', lineHeight: '1.9', marginBottom: '26px' }}>
                <li><strong>12 oz to 16 oz Rigid &amp; Stretch Denim</strong> – 100% cotton ring-spun yarn or 98/2 elastane flexible comfort denim.</li>
                <li><strong>Classic Redline &amp; Custom Colored Selvedge ID</strong> – Authentic shuttle-loom woven outseams with clean selvage edges.</li>
                <li><strong>Industrial Laundry Washes</strong> – Acid wash, stone wash, enzyme wash, bleach splatters and silicone softener baths.</li>
                <li><strong>Custom Cast Metal Hardware</strong> – Embossed donut shank buttons, pocket rivets and heavy-duty YKK or equivalent metal zippers.</li>
                <li><strong>Genuine Leather &amp; Jacron Back Patches</strong> – Hot stamped, debossed, foiled, or laser-etched custom brand patches.</li>
              </ul>
              <Link href="/contact-us" className="btn btn-primary">
                Inquire About Custom Jeans
              </Link>
            </div>

            <div className="card" style={{ padding: '0', overflow: 'hidden', boxShadow: 'var(--shadow-lg)', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
              <img
                src="/images/categories/custom-denim-jeans-craftsmanship.jpg"
                alt="Custom Jeans Manufacturing & Denim Craftsmanship Sialkot"
                style={{ width: '100%', height: 'auto', display: 'block', objectFit: 'cover' }}
              />
              <div style={{ padding: '24px', background: '#fff' }}>
                <span className="card-tag">Low MOQ from 30 pcs</span>
                <h3 style={{ margin: '8px 0 6px', color: '#0f172a' }}>Pre-Shrunk &amp; Seam Reinforced</h3>
                <p className="muted" style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>
                  Every denim production lot undergoes rigorous wash shrinkage testing, seam tensile strength verification and crocking colorfastness validation.
                </p>
              </div>
            </div>
          </div>

          {/* Section 3: Core Denim Showcase Grid */}
          <div id="collection" style={{ marginTop: '72px', marginBottom: '36px' }}>
            <span className="pl-label">Product Showcase</span>
            <h2 style={{ fontSize: 'clamp(1.8rem, 2.8vw, 2.2rem)', fontWeight: 800, color: '#0f172a', margin: '6px 0 10px' }}>
              Custom Denim &amp; Jeans Flatlay Catalog
            </h2>
            <p style={{ color: '#475569', fontSize: '15.5px', margin: 0 }}>
              Customizable with your target denim weights (12–16 oz), custom wash recipes, brand-embossed shanks and bespoke private label packaging.
            </p>
          </div>

          <div className="sw-category-grid">
            {JEANS_CATEGORIES.map((cat, idx) => {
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
                    <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                      <path fillRule="evenodd" d="M1 8a.5.5 0 0 1 .5-.5h11.793l-3.147-3.146a.5.5 0 0 1 .708-.708l4 4a.5.5 0 0 1 0 .708l-4 4a.5.5 0 0 1-.708-.708L13.293 8.5H1.5A.5.5 0 0 1 1 8z" />
                    </svg>
                  </Link>
                </div>
              </article>
              );
            })}
          </div>

          {/* Section 4: Technical Specifications Table */}
          <div style={{ marginTop: '64px', background: '#ffffff', padding: '32px', borderRadius: '14px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
            <span className="pl-label">ENGINEERING SPECIFICATIONS</span>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', margin: '8px 0 20px' }}>
              Custom Jeans &amp; Selvedge Denim Technical Specifications
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14.5px', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#0f172a' }}>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Component / Process</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Factory Capability &amp; Options</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Available Customizations</th>
                  </tr>
                </thead>
                <tbody style={{ color: '#475569' }}>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#0f172a' }}>Denim Fabric Weights</td>
                    <td style={{ padding: '14px 16px' }}>10 oz light chambray, 12–14 oz standard twill, 15–16 oz heavy selvedge, 98/2 stretch</td>
                    <td style={{ padding: '14px 16px' }}>100% ring-spun cotton, slub yarn, cross-hatch texture, raw unwashed or pre-shrunk</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#0f172a' }}>Weave &amp; Selvedge</td>
                    <td style={{ padding: '14px 16px' }}>Right-hand 3x1 twill, left-hand twill, broken twill, shuttle-loom woven selvedge ID</td>
                    <td style={{ padding: '14px 16px' }}>Classic redline, greenline, blue/white ticker, plain clean finished outseams</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#0f172a' }}>Laundry &amp; Wash Treatments</td>
                    <td style={{ padding: '14px 16px' }}>Raw rigid dry denim, enzyme stone wash, acid marble wash, bleach dip &amp; splatter, ozone wash</td>
                    <td style={{ padding: '14px 16px' }}>Custom wash recipes to match reference pantone or vintage denim garment swatch</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#0f172a' }}>Distress &amp; Finishing</td>
                    <td style={{ padding: '14px 16px' }}>Laser whiskering, hand sanding abrasion, 3D honeycomb creases, knee shreds, raw hem fraying</td>
                    <td style={{ padding: '14px 16px' }}>Subtle vintage wash wear or heavy aggressive streetwear distress and rips</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#0f172a' }}>Hardware &amp; Trims</td>
                    <td style={{ padding: '14px 16px' }}>Cast zinc donut shank buttons, pocket burr rivets, heavy-duty YKK or equivalent metal zippers (#5 brass fly)</td>
                    <td style={{ padding: '14px 16px' }}>Custom logo debossing in antique brass, gunmetal, matte black, or polished silver</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#0f172a' }}>Branding &amp; Patches</td>
                    <td style={{ padding: '14px 16px' }}>Genuine cowhide leather back patches, vegan Jacron paper, woven waist labels, embroidery</td>
                    <td style={{ padding: '14px 16px' }}>Hot stamped, blind debossed, gold/silver foil, printed pocket bag lining graphics</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#0f172a' }}>Fit &amp; Sizing</td>
                    <td style={{ padding: '14px 16px' }}>Baggy 90s skater, relaxed tapered, straight leg, slim stretch, stacked flare, carpenter cargo</td>
                    <td style={{ padding: '14px 16px' }}>Full US/EU graded size specs from Waist 28&quot; to 44&quot; and custom inseam lengths</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 5: Related Collections Section */}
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

          {/* Section 6: Bottom CTA Box */}
          <div className="sw-cta-box">
            <h2>Ready to manufacture custom jeans or denim jackets?</h2>
            <p>
              Send your tech packs, fit specifications or reference samples. Our denim merchandising team will review fabric ounce weights, wash effects and provide transparent factory pricing within 24 hours.
            </p>
            <div>
              <Link href="/contact-us" className="sw-btn-primary" style={{ padding: '16px 36px', fontSize: '16px' }}>
                Request Denim Quote
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 7: FAQs */}
      <FaqSection
        title="Custom Jeans &amp; Denim Manufacturing FAQs"
        categoryBadge="Denim &amp; Jeans"
        items={faqs}
      />
    </div>
  );
}
