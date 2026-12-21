import Link from 'next/link';
import type { Metadata } from 'next';
import BreadcrumbJsonLd from '../components/BreadcrumbJsonLd';
import { getProductDetailHref } from '../lib/productLookup';
import FaqSection from '../components/FaqSection';
import { getFaqsByPage } from '../lib/faqsStore';

export const dynamic = 'force-dynamic';
import { ArrowRightIcon } from '../components/AdminIcons';

export const metadata: Metadata = {
  title: "Private Label Clothing Manufacturer in Pakistan",
  description: "Private label clothing manufacturer in Pakistan offering woven labels, hang tags, EVA bags and custom hardware. 7–10 day sampling and 50 pcs MOQ.",
  keywords: [
    "private label clothing manufacturer Pakistan",
    "custom clothing manufacturer",
    "woven labels manufacturer",
    "hang tags manufacturer",
    "frosted zipper polybags manufacturer",
    "custom aglets drawstrings manufacturer",
    "debossed leather patches clothing",
    "jacquard elastic waistband manufacturer",
    "apparel packaging supplier",
    "low MOQ private label clothing",
    "Sialkot private label apparel"
  ],
  alternates: {
    canonical: '/private-label-manufacturing',
  },
  openGraph: {
    title: "Private Label Clothing Manufacturer in Pakistan | Bin Rasool",
    description: "Private label clothing manufacturer in Pakistan offering woven labels, hang tags, EVA bags and custom hardware. 7–10 day sampling and 50 pcs MOQ.",
    url: "/private-label-manufacturing",
    images: [{ url: "/images/categories/custom-private-label-trims-craftsmanship.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Private Label Clothing Manufacturer in Pakistan | Bin Rasool",
    description: "Private label clothing manufacturer in Pakistan offering woven labels, hang tags, EVA bags and custom hardware. 7–10 day sampling and 50 pcs MOQ.",
    images: ["/images/categories/custom-private-label-trims-craftsmanship.jpg"],
  },
};

const TRIMS_PACKAGING_COLLECTION = [
  {
    title: "High-Density Damask Woven Neck & Hem Labels",
    description: "50D ultra-fine polyester yarn woven labels in center-fold and end-fold styles with soft ultrasonic heat-sealed edges, satin care labels and tagless heat transfers.",
    image: "/images/catalog/private-label/damask-woven-neck-labels-collection-flatlay.jpg",
    link: "/contact-us?category=Private%20Label%20Trims%20%26%20Packaging&product=High-Density%20Damask%20Woven%20Neck%20%26%20Hem%20Labels",
  },
  {
    title: "Luxury 600 GSM Foil-Stamped Hang Tags & Bullet Seals",
    description: "Heavyweight 600 GSM velvet soft-touch matte cardstock with metallic gold hot-foil stamping, blind debossing, metal eyelets, waxed cotton cord and bullet seals.",
    image: "/images/catalog/private-label/luxury-foil-stamped-hang-tags-flatlay.jpg",
    link: "/contact-us?category=Private%20Label%20Trims%20%26%20Packaging&product=Luxury%20600%20GSM%20Foil-Stamped%20Hang%20Tags%20%26%20Bullet%20Seals",
  },
  {
    title: "Custom Frosted Matte EVA Zipper Polybags",
    description: "Soft-touch translucent frosted EVA slide-zipper packaging bags with custom monochrome brand logos, circular air-vent eyelets and size markings.",
    image: "/images/catalog/private-label/custom-frosted-eva-zipper-polybags-flatlay.jpg",
    link: "/contact-us?category=Private%20Label%20Trims%20%26%20Packaging&product=Custom%20Frosted%20Matte%20EVA%20Zipper%20Polybags",
  },
  {
    title: "Custom Metal Aglets, Braided Drawcords & Hardware",
    description: "Heavy cotton braided hoodie drawcords with laser-engraved metal aglet tips (matte black, gunmetal, brass), silicone-dipped ends, shank buttons and YKK or equivalent metal zippers.",
    image: "/images/catalog/private-label/custom-metal-hardware-aglets-drawcords-flatlay.jpg",
    link: "/contact-us?category=Private%20Label%20Trims%20%26%20Packaging&product=Custom%20Metal%20Aglets%2C%20Braided%20Drawcords%20%26%20Hardware",
  },
  {
    title: "Debossed Leather & Vegan Jacron Patches",
    description: "Genuine full-grain cowhide leather patches and eco-friendly washable kraft Jacron paper patches with deep blind debossing, gold foil and sewing channels.",
    image: "/images/catalog/private-label/debossed-leather-jacron-denim-patches-flatlay.jpg",
    link: "/contact-us?category=Private%20Label%20Trims%20%26%20Packaging&product=Debossed%20Leather%20%26%20Vegan%20Jacron%20Patches",
  },
  {
    title: "Engineered Jacquard Woven Elastic Waistbands",
    description: "40mm–50mm high-tension microfiber jacquard elastic bands with custom woven typography and plush anti-chafing brushed backing for compression and gym wear.",
    image: "/images/catalog/private-label/jacquard-woven-elastic-waistbands-flatlay.jpg",
    link: "/contact-us?category=Private%20Label%20Trims%20%26%20Packaging&product=Engineered%20Jacquard%20Woven%20Elastic%20Waistbands",
  },
];

const MANUFACTURING_CATEGORIES = [
  {
    title: "Private Label Fitness & Activewear",
    description: "High-waist squat-proof leggings, seamless ribbed sets, sports bras, gym shorts, compression baselayers and performance tops.",
    image: "/images/categories/custom-fitness-wear-craftsmanship.jpg",
    link: "/fitness-wear-manufacturer",
    specs: ["75/25 Nylon Spandex", "4-Needle Flatlock", "Squat-Proof Opacity"],
    cta: "Explore Fitness Wear",
  },
  {
    title: "Private Label Sportswear & Teamwear",
    description: "Sublimated soccer jerseys, basketball uniforms, moisture-wicking training wear and club kits with zero peeling or cracking.",
    image: "/images/categories/custom-sportswear-craftsmanship.jpg",
    link: "/sportswear-manufacturer",
    specs: ["non-fade sublimation inks", "Dry-Fit Micro Mesh", "Reinforced Seams"],
    cta: "Explore Sports Wear",
  },
  {
    title: "Private Label Boxing & Fight Gear",
    description: "Pro cowhide sparring gloves, IMF foam training gloves, competition boxing trunks, BJJ rash guards and championship combat wear.",
    image: "/images/categories/custom-boxing-gear-craftsmanship.jpg",
    link: "/boxing-gear-manufacturer",
    specs: ["1.2mm Cowhide Leather", "Multi-Layer IMF Foam", "Anatomical Fit"],
    cta: "Explore Boxing Wear",
  },
  {
    title: "Heavyweight Hoodies & Fleece",
    description: "380–500 GSM luxury French terry hoodies, drop-shoulder boxy fits, custom pantone fleece and high-density 3D puff embroidery.",
    image: "/images/categories/custom-hoodies-craftsmanship.jpg",
    link: "/hoodies-manufacturer",
    specs: ["450–500 GSM French Terry", "Double-Layer Hood", "3D Puff / Screen Print"],
    cta: "Explore Hoodies & Fleece",
  },
  {
    title: "Athletic Tracksuits & Warmups",
    description: "Poly-tricot warmup sets, micro-taslan windbreakers, tapered athletic pants and custom jacquard ribbed trims for clubs and brands.",
    image: "/images/categories/custom-tracksuits-craftsmanship.jpg",
    link: "/tracksuits-manufacturer",
    specs: ["Poly-Tricot & Taslan", "YKK or equivalent metal zippers", "Custom Striping"],
    cta: "Explore Tracksuits",
  },
  {
    title: "Custom Denim & Selvedge Jeans",
    description: "12–14oz raw selvedge denim, vintage enzyme stone washes, 3D whisker distressing, custom embossed leather patches and metal rivets.",
    image: "/images/categories/custom-denim-jeans-craftsmanship.jpg",
    link: "/jeans-manufacturer",
    specs: ["12–14oz Raw Denim", "Enzyme Stone Wash", "Embossed Leather Patches"],
    cta: "Explore Denim & Jeans",
  },
];

const REGIONAL_EXPORT_MARKETS = [
  {
    title: "USA Brands",
    description: "Private label activewear for US fitness brands and DTC labels, shipped worldwide by express courier with tracking.",
    link: "/private-label-activewear-manufacturer-usa",
    cta: "View USA Page",
  },
  {
    title: "UK Brands",
    description: "Custom apparel manufacturing for UK streetwear labels, gymwear boutiques and independent fitness brands.",
    link: "/private-label-activewear-manufacturer-uk",
    cta: "View UK Page",
  },
  {
    title: "Europe Buyers",
    description: "Private label activewear for EU brands, apparel importers and multi-country wholesale distribution networks.",
    link: "/private-label-activewear-manufacturer-europe",
    cta: "View Europe Page",
  },
  {
    title: "German Brands",
    description: "Precision-engineered sportswear and technical gym apparel graded to buyer measurements with full private label trims.",
    link: "/private-label-activewear-manufacturer-germany",
    cta: "View Germany Page",
  },
  {
    title: "French Brands",
    description: "Premium athleisure, compression wear and custom cut & sew for Parisian fashion boutiques and fitness labels.",
    link: "/private-label-activewear-manufacturer-france",
    cta: "View France Page",
  },
  {
    title: "Netherlands Importers",
    description: "Custom size charts made to each buyer's own measurements for Dutch importers and Amsterdam fitness brands.",
    link: "/private-label-activewear-manufacturer-netherlands",
    cta: "View Netherlands Page",
  },
  {
    title: "Italian Brands & Boutiques",
    description: "Luxury sportswear, seamless activewear and bespoke Italian sizing for high-end boutique fitness labels.",
    link: "/private-label-activewear-manufacturer-italy",
    cta: "View Italy Page",
  },
  {
    title: "Spanish Sports Labels",
    description: "Breathable moisture-wicking sportswear and training kits for Spanish athletic clubs and gym chains.",
    link: "/private-label-activewear-manufacturer-spain",
    cta: "View Spain Page",
  },
  {
    title: "Australia Brands",
    description: "UPF 50+ sun protection activewear, moisture-wicking gym apparel for Sydney, Melbourne & Brisbane.",
    link: "/private-label-activewear-manufacturer-australia",
    cta: "View Australia Page",
  },
  {
    title: "New Zealand Brands",
    description: "Thermal all-weather athletic wear, merino blends and rugby teamwear for Auckland, Wellington & Christchurch.",
    link: "/private-label-activewear-manufacturer-new-zealand",
    cta: "View New Zealand Page",
  },
  {
    title: "South African Brands",
    description: "Rugged gymwear, rugby apparel and outdoor activewear for South African brands and fitness distributors.",
    link: "/private-label-activewear-manufacturer-south-africa",
    cta: "View South Africa Page",
  },
  {
    title: "Startup Brands",
    description: "Accessible 50-piece low MOQ manufacturing, CAD tech pack support and starter sampling for emerging creators.",
    link: "/activewear-manufacturer-for-startups",
    cta: "View Startup Page",
  },
  {
    title: "Worldwide & Custom Export",
    description: "Direct air freight & sea container shipping to Canada, UAE, Saudi Arabia and 40+ countries worldwide.",
    link: "/order-sample",
    cta: "Request Global Sample",
  },
];

export default async function PrivateLabelPage() {
  const faqs = await getFaqsByPage('private-label');

  return (
    <div className="private-label-page">
      {/* Section 1: Hero Banner */}
      <section className="pl-hero">
        <div className="container">
          <BreadcrumbJsonLd
            items={[
              { label: 'Home', href: '/' },
              { label: 'Private Label Manufacturing' },
            ]}
            style={{ marginBottom: '20px' }}
          />

          <div className="pl-hero-grid">
            <div>
              <span className="pl-kicker">FULL-PACKAGE OEM / ODM &bull; SIALKOT, PAKISTAN</span>
              <h1>Private Label Clothing Manufacturer in Pakistan</h1>
              <p>
                Bin Rasool Enterprises helps international brands, gyms, wholesalers, fightwear labels and e-commerce sellers create retail-ready apparel under their own private label. From high-density damask woven neck labels and luxury foil hang tags to custom frosted EVA zipper bags and laser-engraved metal hardware, we deliver turnkey unboxing excellence.
              </p>
              <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', marginTop: '26px' }}>
                <Link href="/contact-us" className="btn btn-primary">
                  Request Private Label Quote
                </Link>
                <a href="#trims-collection" className="btn btn-outline" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}>
                  View Trims &amp; Packaging
                </a>
              </div>
            </div>
            <div className="pl-summary">
              <strong>Your Brand. Your Trims. Your Packaging.</strong>
              <p>Turn standard bulk apparel into high-end retail collections with custom 50D woven labels, luxury 600 GSM hang tags, engraved metal aglets and frosted zipper bags from 50 pcs MOQ.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Craftsmanship & Unboxing Suite Showcase */}
      <section className="section" style={{ background: '#f8fafc', padding: '64px 0' }}>
        <div className="container">
          <div className="pl-unboxing-grid">
            <div>
              <span className="pl-label">Retail Unboxing Experience</span>
              <h2 style={{ fontSize: 'clamp(1.8rem, 2.8vw, 2.2rem)', fontWeight: 800, color: '#0f172a', margin: '6px 0 16px' }}>
                Custom Trims, Labels &amp; Packaging That Elevate Your Brand
              </h2>
              <p className="muted" style={{ fontSize: '15.5px', lineHeight: '1.75', marginBottom: '20px', color: '#475569' }}>
                In the direct-to-consumer and boutique retail world, customer perception starts at unboxing. A plain garment transforms into a $100 luxury staple through premium branding trims, tactile hangtags, custom hardware and branded packaging.
              </p>
              <ul className="list" style={{ color: 'var(--text-main)', lineHeight: '1.9', marginBottom: '26px' }}>
                <li><strong>High-Density 50D Woven Neck Labels</strong> – Ultrasonic soft heat-sealed edges that never irritate the neck.</li>
                <li><strong>600 GSM Foil-Stamped Hang Tags</strong> – Velvet soft-touch lamination with embossed bullet seal cords.</li>
                <li><strong>Custom Frosted EVA Zipper Polybags</strong> – Translucent matte soft-touch bags with printed logos and air vents.</li>
                <li><strong>Custom Metal Hardware &amp; Aglets</strong> – Laser-engraved cord tips, cast shank buttons and molded rubber pullers.</li>
                <li><strong>Care &amp; Size Labels</strong> – Printed from the text the buyer supplies, in any language, with woven neck labels and hang tags.</li>
              </ul>
              <Link href="/contact-us" className="btn btn-primary">
                Inquire About Custom Trims
              </Link>
            </div>

            <div className="card" style={{ padding: '0', overflow: 'hidden', boxShadow: 'var(--shadow-lg)', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
              <img
                src="/images/categories/custom-private-label-trims-craftsmanship.jpg"
                alt="Turnkey Private Label Trims Packaging Suite Sialkot Pakistan"
                style={{ width: '100%', height: 'auto', display: 'block', objectFit: 'cover' }}
              />
              <div style={{ padding: '24px', background: '#fff' }}>
                <span className="card-tag">Low MOQ from 50 pcs</span>
                <h3 style={{ margin: '8px 0 6px', color: '#0f172a' }}>Turnkey Retail Packaging</h3>
                <p className="muted" style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>
                  Every garment is meticulously trimmed, tagged, wrapped in branded tissue, sealed in custom frosted polybags and packed in export-grade 7-ply cartons.
                </p>
              </div>
            </div>
          </div>

          {/* Section 3: Core Trims & Packaging Showcase Grid */}
          <div id="trims-collection" style={{ marginTop: '72px', marginBottom: '36px' }}>
            <span className="pl-label">Trims &amp; Packaging Catalog</span>
            <h2 style={{ fontSize: 'clamp(1.8rem, 2.8vw, 2.2rem)', fontWeight: 800, color: '#0f172a', margin: '6px 0 10px' }}>
              Private Label Branding, Trims &amp; Packaging Specifications
            </h2>
            <p style={{ color: '#475569', fontSize: '15.5px', margin: 0 }}>
              Customizable with your vector logo artwork, target Pantone colors, foil finishes, custom dimensions and retail packaging requirements.
            </p>
          </div>

          <div className="pl-trims-grid">
            {TRIMS_PACKAGING_COLLECTION.map((item, idx) => {
              const href = getProductDetailHref(item.title) || item.link;
              return (
              <article key={idx} className="sw-category-card">
                <Link href={href} style={{ display: 'block' }}>
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                  />
                </Link>
                <div className="sw-category-card-body">
                  <h3>
                    <Link href={href} style={{ color: 'inherit', textDecoration: 'none' }}>
                      {item.title}
                    </Link>
                  </h3>
                  <p>{item.description}</p>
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
          <div className="pl-specs-card">
            <span className="pl-label">ENGINEERING SPECIFICATIONS</span>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', margin: '8px 0 20px' }}>
              Private Label Trims &amp; Custom Packaging Technical Specifications
            </h3>
            <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
              <table className="pl-specs-table">
                <thead>
                  <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#0f172a' }}>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Trims / Packaging Component</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Material &amp; Quality Specifications</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Customization &amp; Branding Capabilities</th>
                  </tr>
                </thead>
                <tbody style={{ color: '#475569' }}>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#0f172a' }}>Neck &amp; Hem Labels</td>
                    <td style={{ padding: '14px 16px' }}>50D / 75D high-density damask woven polyester yarn, soft satin, cotton twill</td>
                    <td style={{ padding: '14px 16px' }}>Center-fold, end-fold, miter-fold, ultrasonic laser cut soft edges, metallic lurex gold/silver thread</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#0f172a' }}>Tagless Heat Transfers</td>
                    <td style={{ padding: '14px 16px' }}>Eco-friendly stretch silicone or polyurethane tagless heat transfer prints</td>
                    <td style={{ padding: '14px 16px' }}>Multi-color, reflective silver, high-density puff, wash-durable up to 50+ industrial cycles</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#0f172a' }}>Retail Hang Tags</td>
                    <td style={{ padding: '14px 16px' }}>400 to 700 GSM coated art card, virgin kraft card, or translucent vellum overlay</td>
                    <td style={{ padding: '14px 16px' }}>Matte velvet soft-touch lamination, metallic hot-stamped foil, spot UV gloss, blind deboss, custom die-cut shapes</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#0f172a' }}>Hang Tag Cords &amp; Seals</td>
                    <td style={{ padding: '14px 16px' }}>Braided waxed cotton cords, hemp string, natural jute, metal eyelets / grommets</td>
                    <td style={{ padding: '14px 16px' }}>Embossed plastic bullet seal locks, mini brass safety pins, custom color matching cords</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#0f172a' }}>Primary Polybags</td>
                    <td style={{ padding: '14px 16px' }}>Frosted matte soft-touch EVA / CPE bags, clear self-adhesive OPP polybags</td>
                    <td style={{ padding: '14px 16px' }}>Black/white printed brand graphics, slider zipper locks, air-vent punch holes, multi-language warning text</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#0f172a' }}>Aglets &amp; Drawstrings</td>
                    <td style={{ padding: '14px 16px' }}>Heavyweight braided round or flat 100% cotton cords, polyester drawstrings</td>
                    <td style={{ padding: '14px 16px' }}>Laser-engraved metal aglet tips (matte black, gunmetal, brass, chrome), dipped silicone tips, bungee toggles</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#0f172a' }}>Leather &amp; Jacron Patches</td>
                    <td style={{ padding: '14px 16px' }}>Genuine full-grain cowhide leather, faux PU leather, washable kraft Jacron paper</td>
                    <td style={{ padding: '14px 16px' }}>Deep blind deboss, hot stamped gold foil, laser etching, perimeter sewing needle puncture channels</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#0f172a' }}>Jacquard Elastic Bands</td>
                    <td style={{ padding: '14px 16px' }}>High-recovery microfiber elastane knitted elastic (35mm to 55mm widths)</td>
                    <td style={{ padding: '14px 16px' }}>Custom jacquard woven brand logos, tone-on-tone textures, plush brushed anti-chafing skin-side backing</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#0f172a' }}>Master Shipping Cartons</td>
                    <td style={{ padding: '14px 16px' }}>Heavy-duty 5-ply / 7-ply double-wall corrugated export master cartons</td>
                    <td style={{ padding: '14px 16px' }}>Custom printed shipping marks, side handles, moisture-barrier inner lining, export carton packing</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Production Process */}
      <section className="section">
        <div className="container content">
          <div className="pl-split">
            <div>
              <span className="pl-label">How It Works</span>
              <h2>Private label production process from idea to bulk order</h2>
              <p className="muted">
                Our process is built to help buyers reduce confusion before production starts. The goal is to confirm the product direction, branding details, sample expectations and manufacturing plan early.
              </p>
            </div>
            <div className="pl-step-list">
              <div className="pl-step">
                <h3>Share Your Brand Direction</h3>
                <p className="muted">Send your product category, target market, quantity, logo vector files, reference images, fabric direction and any existing tech pack.</p>
              </div>
              <div className="pl-step">
                <h3>Confirm Product &amp; Branding Details</h3>
                <p className="muted">We align on product type, fabric, stitching, labels, logo placement, packaging, colors, sizing and sample requirements.</p>
              </div>
              <div className="pl-step">
                <h3>Develop Samples</h3>
                <p className="muted">A sample helps confirm fit, construction, branding, materials, measurements and finishing before moving into bulk manufacturing.</p>
              </div>
              <div className="pl-step">
                <h3>Start Bulk Manufacturing</h3>
                <p className="muted">After approval, production moves through cutting, stitching, checking, finishing, packing and export-ready preparation.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Choose Your Route */}
      <section className="section" style={{ background: 'var(--bg-light)' }}>
        <div className="container content">
          <span className="pl-label">Choose your route</span>
          <h2>White label, private label, OEM or custom activewear?</h2>
          <p className="muted" style={{ maxWidth: '850px' }}>
            All four routes produce apparel sold under your brand. The difference is how deep product development goes, how much control you need and how much time and commitment the first order carries.
          </p>

          <div className="pl-table-wrapper">
            <table className="pl-table">
              <thead>
                <tr>
                  <th>Route</th>
                  <th>Best for</th>
                  <th>Product control</th>
                  <th>Development time</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>White label</strong></td>
                  <td>Startups, gyms, creators and e-commerce sellers testing a category quickly.</td>
                  <td>Established product direction with your fabric color, logo, labels, tags and packaging.</td>
                  <td>Usually the fastest when available materials and construction suit the product.</td>
                </tr>
                <tr>
                  <td><strong>Private label</strong></td>
                  <td>Growing brands and retailers that want a stronger, coordinated own-brand collection.</td>
                  <td>More control over measurements, colors, fabrics, trims and presentation.</td>
                  <td>Moderate, depending on fit changes, materials, branding and sample revisions.</td>
                </tr>
                <tr>
                  <td><strong>OEM</strong></td>
                  <td>Brands that arrive with their own tech pack, measurement chart and construction details.</td>
                  <td>Production follows the buyer&apos;s specification; Bin Rasool Enterprises reviews it for sampling and bulk.</td>
                  <td>Depends on how complete the tech pack is and how many sample rounds it needs.</td>
                </tr>
                <tr>
                  <td><strong>Custom</strong></td>
                  <td>Established or technical brands needing proprietary fit, fabric, or construction.</td>
                  <td>Deep control over patterns, panels, seams, materials and trims.</td>
                  <td>Usually longest, because pattern work, testing and revisions take more rounds.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="muted" style={{ maxWidth: '850px', marginTop: '20px' }}>
            Many brands launch with white label or private label, learn from customer response, then move proven styles into deeper customization. MOQ: 50 pieces per style and colour; custom mill-dyed fabrics, custom metal trims, or specialty packaging carry their own supplier minimums.
          </p>
        </div>
      </section>

      {/* Section 7: Product Categories */}
      <section className="section">
        <div className="container content">
          <span className="pl-label">Product Categories</span>
          <h2>Build a private label collection in focused apparel categories</h2>
          <p className="muted" style={{ maxWidth: '850px' }}>
            Bin Rasool Enterprises focuses on performance apparel categories where custom branding, fit, fabric and durability matter for the buyer and the end customer.
          </p>

          <div className="pl-category-grid">
            {MANUFACTURING_CATEGORIES.map((cat, idx) => (
              <Link key={idx} className="pl-category" href={cat.link}>
                <div style={{ borderRadius: '10px', overflow: 'hidden', width: '100%', aspectRatio: '3 / 2', marginBottom: '18px', background: '#f1f5f9', position: 'relative' }}>
                  <img
                    src={cat.image}
                    alt={cat.title}
                    loading="lazy"
                    decoding="async"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top', display: 'block', transition: 'transform 0.4s ease' }}
                  />
                </div>
                <h3>{cat.title}</h3>
                <p className="muted">{cat.description}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', margin: '0 0 16px' }}>
                  {cat.specs.map((spec, sIdx) => (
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
                <span className="category-mfg-link" style={{ marginTop: 'auto' }}>
                  <span>{cat.cta}</span>
                  <ArrowRightIcon size={15} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Section 8: CTA Banner */}
      <section className="section">
        <div className="container">
          <div className="pl-cta">
            <div>
              <h2>Ready to build your private label apparel line?</h2>
              <p>Send your logo, product category, reference images, quantity and branding requirements. We will help you plan the right sample and production direction.</p>
            </div>
            <Link href="/contact-us" className="btn btn-primary" style={{ whiteSpace: 'nowrap', padding: '14px 28px' }}>
              Discuss Your Brand
            </Link>
          </div>
        </div>
      </section>

      {/* Section 9: Technical FAQs */}
      <FaqSection
        title="Private Label &amp; Custom Branding FAQs"
        subtitle="Detailed technical guidance on labels, custom trims, tech pack confidentiality and low MOQ production."
        items={faqs}
        categoryBadge="Private Label Program"
      />

      {/* Section 10: Private Label Activewear by Market */}
      <section className="section" style={{ background: 'var(--bg-light)' }}>
        <div className="container content">
          <span className="pl-label">Regional Apparel Markets</span>
          <h2>Private Label Manufacturing by Export Destination</h2>
          <p className="muted" style={{ maxWidth: '850px' }}>
            Explore market-focused private label apparel pages for brands comparing launch paths, buyer requirements and product direction across different regions.
          </p>

          <div className="pl-category-grid">
            {REGIONAL_EXPORT_MARKETS.map((market) => (
              <Link key={market.link} className="pl-category" href={market.link}>
                <h3>{market.title}</h3>
                <p className="muted">{market.description}</p>
                <span className="category-mfg-link">
                  <span>{market.cta}</span>
                  <ArrowRightIcon size={15} />
                </span>
              </Link>
            ))}
          </div>

          <div style={{ marginTop: '36px' }}>
            <span className="pl-label">Related Services</span>
            <div className="pl-related-pills">
              <Link href="/fitness-wear-manufacturer" className="pl-related-pill">Private Label Fitness Wear</Link>
              <Link href="/sportswear-manufacturer" className="pl-related-pill">Custom Sportswear</Link>
              <Link href="/hoodies-manufacturer" className="pl-related-pill">Heavyweight Hoodies</Link>
              <Link href="/streetwear-manufacturer" className="pl-related-pill">Custom Streetwear</Link>
              <Link href="/tracksuits-manufacturer" className="pl-related-pill">Tracksuits &amp; Warmups</Link>
              <Link href="/boxing-gear-manufacturer" className="pl-related-pill">Boxing &amp; Fight Wear</Link>
              <Link href="/jeans-manufacturer" className="pl-related-pill">Custom Denim &amp; Jeans</Link>
              <Link href="/manufacturing-process" className="pl-related-pill">Apparel Manufacturing Process</Link>
              <Link href="/product-catalog" className="pl-related-pill">Full Product Catalog</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
