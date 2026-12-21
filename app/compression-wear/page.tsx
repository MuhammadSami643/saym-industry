import Link from 'next/link';
import FaqSection from '../components/FaqSection';
import { getFaqsByPage } from '../lib/faqsStore';

export const dynamic = 'force-dynamic';
import BreadcrumbJsonLd from '../components/BreadcrumbJsonLd';
import { getProductDetailHref } from '../lib/productLookup';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Compression Wear Manufacturer in Pakistan",
  description: "Compression wear manufacturer in Pakistan sewing 4-way stretch tights, thermal baselayers and padded shirts. 7–10 day sampling and 50 pcs MOQ.",
  keywords: [
    "compression wear manufacturer",
    "baselayer manufacturer",
    "compression tights manufacturer",
    "thermal baselayer manufacturer",
    "compression shirt manufacturer",
    "arm sleeves manufacturer",
    "compression wear manufacturer Pakistan",
    "custom compression wear manufacturer",
    "private label compression wear",
    "muscle recovery compression tights manufacturer",
    "graduated compression leggings manufacturer",
    "thermal long sleeve baselayer manufacturer",
    "anti chafing compression shorts manufacturer",
    "athletic baselayer manufacturer Europe",
    "men’s compression tights manufacturer",
    "women’s compression wear manufacturer",
    "running compression wear manufacturer",
    "compression arm sleeves manufacturer wholesale",
    "padded compression shirt manufacturer",
    "football padded compression wear manufacturer",
    "4 needle flatlock compression wear",
    "custom printed compression tights",
    "compression gear manufacturer for brands",
    "high performance baselayer factory",
    "compression shorts with cup pocket manufacturer"
  ],
  alternates: {
    canonical: '/compression-wear',
  },
  openGraph: {
    title: "Compression Wear Manufacturer in Pakistan | Bin Rasool",
    description: "Compression wear manufacturer in Pakistan sewing 4-way stretch tights, thermal baselayers and padded shirts. 7–10 day sampling and 50 pcs MOQ.",
    url: "/compression-wear",
    images: [{ url: "/images/categories/custom-compression-wear-craftsmanship.jpg", width: 1024, height: 682 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Compression Wear Manufacturer in Pakistan | Bin Rasool",
    description: "Compression wear manufacturer in Pakistan sewing 4-way stretch tights, thermal baselayers and padded shirts. 7–10 day sampling and 50 pcs MOQ.",
    images: ["/images/categories/custom-compression-wear-craftsmanship.jpg"],
  },
};

const COMPRESSION_CATEGORIES = [
  {
    title: "Men’s Graduated Recovery Compression Tights",
    description: "280 GSM high-stretch nylon-spandex graduated compression tights with ergonomic 4-needle 6-thread flatlock contour mapping for quads and calves.",
    image: "/images/catalog/compression/mens-graduated-compression-tights-flatlay.jpg",
    link: "/contact-us?category=Compression%20Wear%20%26%20Baselayers&product=Men%E2%80%99s%20Graduated%20Recovery%20Compression%20Tights",
  },
  {
    title: "Thermal Brushed-Fleece Long-Sleeve Baselayer",
    description: "Cold-weather 220 GSM poly-spandex thermal compression top with soft brushed micro-fleece lining, low mock-neck and thumbhole cuffs.",
    image: "/images/catalog/compression/thermal-fleece-lined-longsleeve-baselayer-flatlay.jpg",
    link: "/contact-us?category=Compression%20Wear%20%26%20Baselayers&product=Thermal%20Brushed-Fleece%20Long-Sleeve%20Baselayer",
  },
  {
    title: "Anti-Chafing 7\" Compression Shorts with Phone Pocket",
    description: "250 GSM multi-panel athletic compression shorts with integrated outer-thigh phone pocket, aerated mesh crotch gusset and flatlock seams.",
    image: "/images/catalog/compression/mens-athletic-compression-shorts-flatlay.jpg",
    link: "/contact-us?category=Compression%20Wear%20%26%20Baselayers&product=Anti-Chafing%207%22%20Compression%20Shorts%20with%20Phone%20Pocket",
  },
  {
    title: "Padded Football / Rugby Protective Compression Shirt",
    description: "Sleeveless contact sports compression vest with 9mm molded high-density EVA foam hexagonal protective pads over ribs, sternum and shoulders.",
    image: "/images/catalog/compression/protective-padded-football-compression-shirt-flatlay.jpg",
    link: "/contact-us?category=Compression%20Wear%20%26%20Baselayers&product=Padded%20Football%20%2F%20Rugby%20Protective%20Compression%20Shirt",
  },
  {
    title: "Graduated Compression Arm Sleeves (Pair)",
    description: "240 GSM circular-knit high-elasticity arm sleeves with anatomical elbow articulation zone and non-slip internal silicone wave grip tape.",
    image: "/images/catalog/compression/compression-arm-sleeves-pair-flatlay.jpg",
    link: "/contact-us?category=Compression%20Wear%20%26%20Baselayers&product=Graduated%20Compression%20Arm%20Sleeves%20(Pair)",
  },
  {
    title: "Sublimated Tactical Camo Compression Spats",
    description: "260 GSM full-length grappling compression spats featuring an all-over stealth geometric tactical camo print with reinforced flatlock stitching.",
    image: "/images/catalog/compression/sublimated-camo-compression-spats-flatlay.jpg",
    link: "/contact-us?category=Compression%20Wear%20%26%20Baselayers&product=Sublimated%20Tactical%20Camo%20Compression%20Spats",
  },
  {
    title: "Short-Sleeve Raglan Muscle-Fit Compression Top",
    description: "220 GSM high-recovery athletic compression shirt with laser-cut micro-ventilation underarm panels and ergonomic chest contour seams.",
    image: "/images/catalog/compression/short-sleeve-muscle-fit-compression-shirt-flatlay.jpg",
    link: "/contact-us?category=Compression%20Wear%20%26%20Baselayers&product=Short-Sleeve%20Raglan%20Muscle-Fit%20Compression%20Top",
  },
  {
    title: "Women’s High-Waisted Compressive Sculpting Tights",
    description: "270 GSM supportive interlock tights with double-layered high-rise waistband, booty-sculpting seams and silver high-visibility reflective trim calf chevrons.",
    image: "/images/catalog/compression/womens-high-waisted-compression-running-tights-flatlay.jpg",
    link: "/contact-us?category=Compression%20Wear%20%26%20Baselayers&product=Women%E2%80%99s%20High-Waisted%20Compressive%20Sculpting%20Tights",
  },
  {
    title: "Graduated Runner Calf Compression Sleeves (Pair)",
    description: "260 GSM high-elasticity circular-knit calf sleeves with targeted Achilles tendon diamond-weave support and non-slip ribbed cuffs.",
    image: "/images/catalog/compression/compression-calf-sleeves-pair-flatlay.jpg",
    link: "/contact-us?category=Compression%20Wear%20%26%20Baselayers&product=Graduated%20Runner%20Calf%20Compression%20Sleeves%20(Pair)",
  },
  {
    title: "Padded Impact Compression Sliding Shorts",
    description: "240 GSM poly-spandex sliding shorts with 8mm molded EVA foam thigh and hip impact protection pads and protective groin cup pocket.",
    image: "/images/catalog/compression/padded-compression-sliding-shorts-flatlay.jpg",
    link: "/contact-us?category=Compression%20Wear%20%26%20Baselayers&product=Padded%20Impact%20Compression%20Sliding%20Shorts",
  },
  {
    title: "Women’s Performance Compression Crop Baselayer",
    description: "250 GSM circular-knit long-sleeve crop top with wide supportive ribbed underband, thumbholes and breathable micro-mesh contouring.",
    image: "/images/catalog/compression/women-compression-sports-baselayer-crop-flatlay.jpg",
    link: "/contact-us?category=Compression%20Wear%20%26%20Baselayers&product=Women%E2%80%99s%20Performance%20Compression%20Crop%20Baselayer",
  },
  {
    title: "High-Pressure Full Recovery Compression Suit Set",
    description: "2-piece 280 GSM calibrated high-pressure athletic recovery set (long-sleeve crewneck top + full-length tights) with silver flatlock seams.",
    image: "/images/catalog/compression/recovery-compression-full-suit-set-flatlay.jpg",
    link: "/contact-us?category=Compression%20Wear%20%26%20Baselayers&product=High-Pressure%20Full%20Recovery%20Compression%20Suit%20Set",
  },
];

const RELATED_SERVICES = [
  { name: "Fitness & Activewear", href: "/fitness-wear-manufacturer" },
  { name: "Custom Tracksuits", href: "/tracksuits-manufacturer" },
  { name: "MMA & Combat Gear", href: "/mma-gear" },
  { name: "Sportswear & Teamwear", href: "/sportswear-manufacturer" },
  { name: "Boxing Gear Wholesale", href: "/boxing-gear-manufacturer" },
  { name: "Private Label Packaging", href: "/private-label-manufacturing" },
  { name: "USA Apparel Importers", href: "/private-label-activewear-manufacturer-usa" },
  { name: "Full Product Catalog", href: "/product-catalog" },
];

export default async function CompressionWearPage() {
  const faqs = await getFaqsByPage('compression-wear');

  return (
    <div className="compression-page">
      {/* Section 1: Hero Banner */}
      <section className="pl-hero">
        <div className="container">
          <BreadcrumbJsonLd
            items={[
              { label: 'Home', href: '/' },
              { label: 'Compression Wear & Baselayers' },
            ]}
            style={{ marginBottom: '20px' }}
          />
          <div className="pl-hero-grid">
            <div>
              <span className="pl-kicker">HIGH-PERFORMANCE BASELAYERS &bull; SIALKOT, PAKISTAN</span>
              <h1>Compression Wear Manufacturer in Pakistan</h1>
              <p>
                OEM compression wear manufacturer in Sialkot, Pakistan. We specialize in high-performance muscle recovery compression tights, thermal long sleeve baselayers, 4-needle flatlock compression shorts, football padded compression gear and wholesale custom arm sleeves.
              </p>
              <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', marginTop: '26px' }}>
                <Link href="/contact-us" className="btn btn-primary">
                  Request Baselayer Quote
                </Link>
                <a href="#collection" className="btn btn-outline" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}>
                  Explore Compression Catalog
                </a>
              </div>
            </div>
            <div className="pl-summary">
              <strong>Graduated Compression &amp; Recovery</strong>
              <p>4-needle flatlock anti-chafing seams, thermal brushed fleece linings, UV50+ sun protection and sublimated custom graphics with 50 pcs MOQ.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Technical Overview & Craftsmanship */}
      <section className="section" style={{ background: '#f8fafc', padding: '64px 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: '40px', alignItems: 'center' }}>
            <div>
              <span className="home-kicker">High-Performance Compression</span>
              <h2 style={{ margin: '8px 0 16px' }}>Custom Compression Wear &amp; Thermal Baselayer Manufacturer (Low MOQ)</h2>
              <p className="muted" style={{ fontSize: '16px', lineHeight: '1.7', marginBottom: '20px' }}>
                As an export compression wear manufacturer, Bin Rasool Enterprises uses true multi-directional circular knit poly-spandex and nylon-elastane blends. Our calibrated pressure zones enhance venous return, stabilize muscle oscillation and accelerate recovery. Every garment is constructed with anti-chafing 4-needle 6-thread flatlock seams for zero friction against the skin.
              </p>

              <h3 style={{ fontSize: '1.15rem', marginBottom: '12px' }}>Compression Wear Product Capabilities</h3>
              <ul className="list" style={{ color: 'var(--text-main)', lineHeight: '1.9', marginBottom: '26px' }}>
                <li><strong>Muscle Recovery Compression Tights</strong> – 250–280 GSM nylon-spandex graduated pressure leggings with targeted calf and quad support.</li>
                <li><strong>Thermal Long Sleeve Baselayers</strong> – Brushed micro-fleece interior with breathable exterior for winter running, skiing and outdoor sports.</li>
                <li><strong>Anti-Chafing Compression Shorts</strong> – Ergonomic multi-panel construction with optional protective cup pocket or phone pocket.</li>
                <li><strong>Padded Football &amp; Rugby Compression Shirts</strong> – High-density EVA protective pads laminated over ribs, shoulders and chest zones.</li>
                <li><strong>Compression Arm Sleeves &amp; Calf Sleeves</strong> – Seamless circular knit or flatlock-stitched sleeves with silicone non-slip upper bands.</li>
                <li><strong>Custom Printed Compression Tights</strong> – Vibrant digital sublimation or matte silicone logo transfers that stretch without cracking.</li>
              </ul>

              <Link href="/contact-us" className="btn btn-primary">
                Inquire About Compression Production
              </Link>
            </div>

            <div className="card" style={{ padding: '0', overflow: 'hidden', boxShadow: 'var(--shadow-lg)', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
              <img
                src="/images/categories/custom-compression-wear-craftsmanship.jpg"
                alt="Compression wear manufacturer Pakistan baselayer tights"
                style={{ width: '100%', height: 'auto', display: 'block', objectFit: 'cover' }}
              />
              <div style={{ padding: '24px', background: '#fff' }}>
                <span className="card-tag">Low MOQ from 50 pcs</span>
                <h3 style={{ margin: '8px 0 6px', color: '#0f172a' }}>Direct Factory Production</h3>
                <p className="muted" style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>
                  Custom jacquard elastic waistbands, reflective safety prints, internal care tags and branded zip polybags delivered via fast DHL Express.
                </p>
              </div>
            </div>
          </div>

          {/* Section 3: Core Compression Showcase Grid */}
          <div id="collection" style={{ marginTop: '72px', marginBottom: '36px' }}>
            <span className="pl-label">Product Showcase</span>
            <h2 style={{ fontSize: 'clamp(1.8rem, 2.8vw, 2.2rem)', fontWeight: 800, color: '#0f172a', margin: '6px 0 10px' }}>
              High-Performance Compression &amp; Baselayer Styles
            </h2>
            <p style={{ color: '#475569', fontSize: '15.5px', margin: 0 }}>
              Customizable with your target mmHg compression rating, custom GSM weights, flatlock contrast stitching and private label trims.
            </p>
          </div>

          <div className="sw-category-grid">
            {COMPRESSION_CATEGORIES.map((cat, idx) => {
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
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', marginBottom: '20px' }}>Compression Technical Specifications</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '15px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                    <th style={{ padding: '12px' }}>Garment Type</th>
                    <th style={{ padding: '12px' }}>Fabric Blend &amp; GSM</th>
                    <th style={{ padding: '12px' }}>Compression Level</th>
                    <th style={{ padding: '12px' }}>Seam &amp; Construction</th>
                  </tr>
                </thead>
                <tbody style={{ color: '#0f172a' }}>
                  <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '14px 12px', fontWeight: '600' }}>Graduated Recovery Tights</td>
                    <td style={{ padding: '14px 12px' }}>75% Nylon / 25% Spandex (260–280 GSM)</td>
                    <td style={{ padding: '14px 12px' }}>20–25 mmHg (Medium-High)</td>
                    <td style={{ padding: '14px 12px' }}>4-needle 6-thread flatlock, ergonomic quad mapping</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '14px 12px', fontWeight: '600' }}>Thermal Winter Baselayer</td>
                    <td style={{ padding: '14px 12px' }}>88% Polyester / 12% Spandex Brushed Fleece (220 GSM)</td>
                    <td style={{ padding: '14px 12px' }}>15–20 mmHg (Light-Medium)</td>
                    <td style={{ padding: '14px 12px' }}>Flatlock anti-chafe seams, mock-neck with thumbhole cuffs</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '14px 12px', fontWeight: '600' }}>Padded Football / Rugby Shirt</td>
                    <td style={{ padding: '14px 12px' }}>84% Poly / 16% Spandex Mesh Panels (200 GSM)</td>
                    <td style={{ padding: '14px 12px' }}>Snug athletic impact fit</td>
                    <td style={{ padding: '14px 12px' }}>9mm–10mm molded EVA foam pads heat-sealed into key impact zones</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '14px 12px', fontWeight: '600' }}>Athletic Arm &amp; Calf Sleeves</td>
                    <td style={{ padding: '14px 12px' }}>80% Nylon / 20% Elastane (240–260 GSM)</td>
                    <td style={{ padding: '14px 12px' }}>18–22 mmHg</td>
                    <td style={{ padding: '14px 12px' }}>Anatomical curve, silicone upper gripper tape, Achilles weave</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 5: High-Converting CTA Box */}
          <div className="sw-cta-box" style={{ marginTop: '56px' }}>
            <h2>Send your baselayer tech pack or target sample specs</h2>
            <p>
              Include your target compression level (mmHg), fabric preference, size chart, waistband artwork and projected quantities. Our technical garment engineers will review your tech pack and deliver a comprehensive factory quotation within 24 hours.
            </p>
            <div>
              <Link href="/contact-us" className="sw-btn-primary" style={{ padding: '16px 36px', fontSize: '16px' }}>
                Request Wholesale Compression Quote
              </Link>
            </div>
          </div>

          {/* Section 6: Related Collections Section */}
          <div style={{ marginTop: '56px', background: '#ffffff', padding: '36px', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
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
        </div>
      </section>

      {/* Section 7: FAQs Section */}
      <FaqSection
        title="Compression Wear &amp; Baselayer FAQs"
        categoryBadge="Compression Wear"
        items={faqs}
      />
    </div>
  );
}
