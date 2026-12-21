import FaqSection from '../components/FaqSection';
import { getFaqsByPage } from '../lib/faqsStore';

export const dynamic = 'force-dynamic';
import Link from 'next/link';
import { ArrowRightIcon } from '../components/AdminIcons';
import BreadcrumbJsonLd from '../components/BreadcrumbJsonLd';
import { getProductDetailHref } from '../lib/productLookup';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Boxing Gloves Manufacturer in Pakistan",
  description: "Boxing gloves manufacturer in Pakistan making leather sparring and fight gloves, trunks, mitts and robes. 7–10 day sampling and 30 pairs MOQ.",
  keywords: [
    "boxing gloves manufacturer",
    "boxing equipment manufacturer",
    "custom boxing gloves",
    "boxing trunks manufacturer",
    "fight gear manufacturer",
    "sparring gloves manufacturer",
    "hand wraps manufacturer",
    "shin guards manufacturer",
    "boxing gloves manufacturer Pakistan",
    "custom boxing gloves manufacturer low MOQ",
    "private label boxing gloves manufacturer",
    "genuine cowhide leather boxing gloves manufacturer",
    "pro sparring boxing gloves 16 oz manufacturer",
    "10 oz boxing gloves manufacturer wholesale",
    "boxing gloves manufacturer with custom logo",
    "OEM boxing gloves factory Pakistan",
    "boxing gloves manufacturer for gyms",
    "boxing gloves wholesale Pakistan Sialkot",
    "custom boxing gloves manufacturer USA brands",
    "boxing gloves manufacturer Europe",
    "satin boxing trunks manufacturer",
    "custom boxing shorts manufacturer",
    "ring walk robe manufacturer",
    "custom boxing robe manufacturer",
    "corner jacket manufacturer boxing",
    "custom hand wraps manufacturer",
    "shin guards manufacturer Pakistan",
    "custom fightwear manufacturer",
    "fightwear brand manufacturer",
    "MMA promotion custom gear supplier",
    "boxing gym equipment wholesale supplier",
    "custom boxing apparel manufacturer",
    "boxing gear manufacturer for brands",
    "boxing gloves multi layer foam manufacturer",
    "Sialkot boxing gloves manufacturer"
  ],
  alternates: {
    canonical: '/boxing-gear-manufacturer',
  },
  openGraph: {
    title: "Boxing Gloves Manufacturer in Pakistan | Bin Rasool",
    description: "Boxing gloves manufacturer in Pakistan making leather sparring and fight gloves, trunks, mitts and robes. 7–10 day sampling and 30 pairs MOQ.",
    url: "/boxing-gear-manufacturer",
    images: [{ url: "/images/categories/custom-boxing-gear-craftsmanship.jpg", width: 1024, height: 682 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Boxing Gloves Manufacturer in Pakistan | Bin Rasool",
    description: "Boxing gloves manufacturer in Pakistan making leather sparring and fight gloves, trunks, mitts and robes. 7–10 day sampling and 30 pairs MOQ.",
    images: ["/images/categories/custom-boxing-gear-craftsmanship.jpg"],
  },
};

const BOXING_CATEGORIES = [
  {
    title: "Pro Sparring Boxing Gloves (16 oz)",
    description: "Handcrafted A-grade cowhide leather with multi-layer IMF shock-absorbing foam, breathable palm vents and wide Velcro support.",
    image: "/images/catalog/boxing-gear/pro-cowhide-sparring-boxing-gloves-flatlay.jpg",
    link: "/contact-us?category=Boxing%20Gloves%20%26%20Fight%20Gear&product=Pro%20Sparring%20Boxing%20Gloves%20(16%20oz)",
  },
  {
    title: "Pro Competition Lace-Up Fight Gloves (10 oz)",
    description: "Championship 10 oz fight gloves in rich crimson leather with authentic white lace-up closure and streamlined latex-horsehair padding.",
    image: "/images/catalog/boxing-gear/pro-competition-lace-up-fight-gloves-flatlay.jpg",
    link: "/contact-us?category=Boxing%20Gloves%20%26%20Fight%20Gear&product=Pro%20Competition%20Lace-Up%20Fight%20Gloves%20(10%20oz)",
  },
  {
    title: "Custom Satin Boxing Trunks",
    description: "Heavyweight 220 GSM poly-satin trunks with wide 4-inch multi-channel elastic waistbands, gold side panels and curved mobility slits.",
    image: "/images/catalog/boxing-gear/custom-satin-boxing-trunks-flatlay.jpg",
    link: "/contact-us?category=Boxing%20Gloves%20%26%20Fight%20Gear&product=Custom%20Satin%20Boxing%20Trunks",
  },
  {
    title: "Pro Fighter Walkout Hooded Robe",
    description: "Full-length championship hooded walkout robes in heavyweight black silk-satin with contrast white shawl lapels and matching tie sash.",
    image: "/images/catalog/boxing-gear/pro-fighter-walkout-hooded-robe-flatlay.jpg",
    link: "/contact-us?category=Boxing%20Gloves%20%26%20Fight%20Gear&product=Pro%20Fighter%20Walkout%20Hooded%20Robe",
  },
  {
    title: "Sublimated BJJ & MMA Rash Guard",
    description: "Heavyweight 250 GSM 4-way stretch compression rash guards with 4-needle flatlock seams and inner silicone anti-ride hem.",
    image: "/images/catalog/boxing-gear/sublimated-bjj-mma-rash-guard-flatlay.jpg",
    link: "/contact-us?category=MMA%2C%20BJJ%20Gis%20%26%20Rashguards&product=Sublimated%20BJJ%20%26%20MMA%20Rash%20Guard",
  },
  {
    title: "Pro MMA Cage Fight Shorts",
    description: "Tear-resistant microfiber combat shorts with integrated 4-way lycra crotch flex gussets, reinforced side slits and dual Velcro fly.",
    image: "/images/catalog/boxing-gear/pro-mma-fight-shorts-flatlay.jpg",
    link: "/contact-us?category=MMA%2C%20BJJ%20Gis%20%26%20Rashguards&product=Pro%20MMA%20Cage%20Fight%20Shorts",
  },
  {
    title: "Traditional Muay Thai Shorts",
    description: "Authentic emerald green poly-satin kickboxing shorts with 8-strip ruched elastic waistbands, gold accents and high curved side cuts.",
    image: "/images/catalog/boxing-gear/traditional-muay-thai-shorts-flatlay.jpg",
    link: "/contact-us?category=Boxing%20Gloves%20%26%20Fight%20Gear&product=Traditional%20Muay%20Thai%20Shorts",
  },
  {
    title: "Cornerman Coach Button-Up Jacket",
    description: "Tailored ringside corner jackets in silky white poly-satin with contrast black collar, snap buttons, dual chest pockets and piping.",
    image: "/images/catalog/boxing-gear/cornerman-coach-button-jacket-flatlay.jpg",
    link: "/contact-us?category=Boxing%20Gloves%20%26%20Fight%20Gear&product=Cornerman%20Coach%20Button-Up%20Jacket",
  },
  {
    title: "Full-Protection Leather Headguard",
    description: "A-grade genuine cowhide leather sparring headgear with sculpted cheek protectors, padded ear crossbars and top crown lace adjustment.",
    image: "/images/catalog/boxing-gear/leather-sparring-headguard-flatlay.jpg",
    link: "/contact-us?category=Boxing%20Gloves%20%26%20Fight%20Gear&product=Full-Protection%20Leather%20Headguard",
  },
  {
    title: "Curved Leather Focus Punch Mitts",
    description: "Ergonomic curved punch pads with multi-layer high-density shock foam, target center circle, coach palm ball and wrist wedge.",
    image: "/images/catalog/boxing-gear/curved-leather-focus-punch-mitts-flatlay.jpg",
    link: "/contact-us?category=Boxing%20Gloves%20%26%20Fight%20Gear&product=Curved%20Leather%20Focus%20Punch%20Mitts",
  },
  {
    title: "Heavy-Duty Leather Instep Shin Guards",
    description: "Double-padded shin and instep guards in genuine cowhide leather with dual wide hook-and-loop calf straps and elastic foot stirrups.",
    image: "/images/catalog/boxing-gear/leather-instep-shin-guards-flatlay.jpg",
    link: "/contact-us?category=Boxing%20Gloves%20%26%20Fight%20Gear&product=Heavy-Duty%20Leather%20Instep%20Shin%20Guards",
  },
  {
    title: "Heavy Cotton Corner Towels & Handwrap Set",
    description: "100% ring-spun plush terry cotton corner towels paired with 180-inch semi-elastic Mexican handwraps and breathable gear pouches.",
    image: "/images/catalog/boxing-gear/corner-towels-handwrap-set-flatlay.jpg",
    link: "/contact-us?category=Boxing%20Gloves%20%26%20Fight%20Gear&product=Heavy%20Cotton%20Corner%20Towels%20%26%20Handwrap%20Set",
  },
];

const RELATED_SERVICES = [
  { name: "Boxing Wear Workshop", href: "/boxing-gear-manufacturer" },
  { name: "Private Label Activewear", href: "/private-label-manufacturing" },
  { name: "Sportswear Manufacturer", href: "/sportswear-manufacturer" },
  { name: "Fitness Wear Manufacturer", href: "/fitness-wear-manufacturer" },
  { name: "Custom Hoodies & Streetwear", href: "/hoodies-manufacturer" },
  { name: "Streetwear Manufacturer", href: "/streetwear-manufacturer" },
  { name: "USA Combat Brands", href: "/private-label-activewear-manufacturer-usa" },
  { name: "UK Sports Brands", href: "/private-label-activewear-manufacturer-uk" },
  { name: "Full Product Catalog", href: "/product-catalog" },
];

export default async function BoxingGearPage() {
  const faqs = await getFaqsByPage('boxing-gear');
  return (
    <div className="boxing-gear-page">
      {/* Hero Banner */}
      <section className="hero">
        <div className="container">
          <BreadcrumbJsonLd
            items={[
              { label: 'Home', href: '/' },
              { label: 'Boxing Gloves & Fight Gear Wholesale' },
            ]}
            style={{ marginBottom: '20px' }}
          />
          <div className="pl-hero-grid">
            <div>
              <span className="pl-kicker">FACTORY DIRECT COMBAT GEAR &bull; SIALKOT, PAKISTAN</span>
              <h1>Boxing Gloves Manufacturer in Pakistan</h1>
              <p>
                Precision-engineered combat sports equipment for international fight promotions, combat brands and commercial gyms. Handcrafted genuine A-grade cowhide leather gloves, IMF shock-absorbing foam and wholesale training gear with custom private labeling.
              </p>
              <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', marginTop: '26px' }}>
                <Link href="/contact-us" className="btn btn-primary">
                  Request Fight Equipment Quote
                </Link>
                <Link href="/product-catalog" className="btn btn-outline" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}>
                  Explore Product Catalog
                </Link>
              </div>
            </div>
            <div className="pl-summary">
              <strong>Pro Sparring &amp; Title Fight Gear</strong>
              <p>A-grade genuine cowhide leather gloves, multi-layer IMF padding, hook-and-loop &amp; lace-up closures with 30 pairs/pcs low MOQ and fast DHL export.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Craftsmanship Section */}
      <section className="section" style={{ background: 'var(--bg-light)', padding: '64px 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: '40px', alignItems: 'center' }}>
            <div>
              <span className="pl-label">OEM Combat Sports Production</span>
              <h2 style={{ fontSize: 'clamp(1.8rem, 2.8vw, 2.2rem)', fontWeight: 800, color: '#0f172a', margin: '6px 0 16px' }}>
                Custom Boxing Gloves Manufacturer Sialkot for Fight Gyms &amp; Brands
              </h2>
              <p className="muted" style={{ fontSize: '15.5px', lineHeight: '1.75', marginBottom: '20px', color: '#475569' }}>
                As a leading Sialkot boxing gloves manufacturer and custom fightwear manufacturer, Bin Rasool Enterprises supplies combat sports promotions, gyms and fight gear brands worldwide. We engineer boxing gloves with multi-layer foam padding (EVA, latex, horsehair blends), premium cowhide or microfibre leather, reinforced wrist enclosures and triple-stitched seams.
              </p>
              <ul className="list" style={{ color: 'var(--text-main)', lineHeight: '1.9', marginBottom: '26px' }}>
                <li><strong>Pro Sparring Gloves 14 oz / 16 oz &amp; 10 oz Fight Gloves</strong> – Multi-layer foam padding, hook-and-loop or lace-up.</li>
                <li><strong>Satin Boxing Trunks &amp; Custom Boxing Shorts</strong> – Deep waistband, side split seams, custom embroidery.</li>
                <li><strong>Ring Walk Robes &amp; Corner Jackets</strong> – Heavyweight satin or velour with tackle twill embroidery.</li>
                <li><strong>Custom Hand Wraps &amp; Shin Guards</strong> – Elastic cotton-spandex wraps with rubber logo patches.</li>
                <li><strong>Combat Gym Equipment &amp; MMA Promotion Gear</strong> – Focus mitts, kick shields, heavy bags &amp; gym apparel.</li>
              </ul>
              <Link href="/contact-us" className="btn btn-primary">
                Inquire About Boxing Gear Production
              </Link>
            </div>

            <div className="card" style={{ padding: '0', overflow: 'hidden', boxShadow: 'var(--shadow-lg)', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
              <img
                src="/images/categories/custom-boxing-gear-craftsmanship.jpg"
                alt="Bulk Boxing Gear & Fightwear Manufacturer"
                style={{ width: '100%', height: 'auto', display: 'block', objectFit: 'cover' }}
              />
              <div style={{ padding: '24px', background: '#fff' }}>
                <span className="card-tag">Low MOQ from 30 pcs/pairs</span>
                <h3 style={{ margin: '8px 0 6px', color: '#0f172a' }}>Factory Direct Sialkot</h3>
                <p className="muted" style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>
                  Complete private labeling: custom debossed logos, woven wrist labels, silicone patches and custom gear boxing.
                </p>
              </div>
            </div>
          </div>

          {/* Section: Core Boxing & Fight Gear Showcase Grid */}
          <div style={{ marginTop: '72px', marginBottom: '36px' }}>
            <span className="pl-label">Product Showcase</span>
            <h2 style={{ fontSize: 'clamp(1.8rem, 2.8vw, 2.2rem)', fontWeight: 800, color: '#0f172a', margin: '6px 0 10px' }}>
              Core Boxing Gloves &amp; Fight Equipment Line
            </h2>
            <p style={{ color: '#475569', fontSize: '15.5px', margin: 0 }}>
              Customizable with your gym or promotion logo, A-grade cowhide leather, custom oz weight, IMF foam densities and private label packaging.
            </p>
          </div>

          <div className="sw-category-grid">
            {BOXING_CATEGORIES.map((cat, idx) => {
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
              EXPLORE RELATED COMBAT &amp; APPAREL SERVICES
            </span>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: '0 0 16px' }}>
              Complementary Custom Gear &amp; Export Programs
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
          <div className="sw-cta-box">
            <h2>Ready to produce custom Boxing Gloves &amp; Fight Equipment?</h2>
            <p>
              Send your tech packs, logo artwork or reference gear specifications. Our combat equipment team will provide material options, foam padding samples and transparent factory pricing within 24 hours.
            </p>
            <div>
              <Link href="/contact-us" className="sw-btn-primary" style={{ padding: '16px 36px', fontSize: '16px' }}>
                Request Combat Gear Quote
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Category Specific FAQs */}
      <FaqSection
        title="Boxing Gloves & Fight Equipment Wholesale FAQs"
        categoryBadge="Combat Equipment"
        items={faqs}
      />
    </div>
  );
}
