import Link from 'next/link';
import FaqSection from '../components/FaqSection';
import { getFaqsByPage } from '../lib/faqsStore';
import { getProductDetailHref } from '../lib/productLookup';

export const dynamic = 'force-dynamic';
import BreadcrumbJsonLd from '../components/BreadcrumbJsonLd';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Custom Hoodie Manufacturer in Pakistan",
  description: "Custom hoodie manufacturer in Pakistan making 400–500 GSM French terry, fleece, puff print and zip hoodies. 7–10 business days sampling and 50 pcs MOQ.",
  keywords: [
    "hoodies manufacturer",
    "custom hoodie manufacturer",
    "heavyweight hoodie manufacturer",
    "oversized hoodie manufacturer",
    "blank hoodie supplier",
    "french terry hoodie",
    "500 gsm hoodie",
    "puff print hoodie",
    "acid wash hoodie",
    "400 gsm heavyweight hoodie manufacturer Pakistan",
    "500 gsm hoodie manufacturer low MOQ",
    "450 gsm boxy fit hoodie manufacturer",
    "custom drop shoulder hoodie manufacturer",
    "heavyweight french terry hoodie manufacturer Pakistan",
    "100% combed ringspun cotton hoodie manufacturer",
    "brushed fleece hoodie manufacturer private label",
    "custom full zip hoodie manufacturer",
    "double layer hood hoodie manufacturer",
    "3D puff print hoodie manufacturer",
    "hoodie manufacturer tech pack to production",
    "small batch hoodie manufacturer"
  ],
  alternates: {
    canonical: '/hoodies-manufacturer',
  },
  openGraph: {
    title: "Custom Hoodie Manufacturer in Pakistan | Bin Rasool",
    description: "Custom hoodie manufacturer in Pakistan making 400–500 GSM French terry, fleece, puff print and zip hoodies. 7–10 business days sampling and 50 pcs MOQ.",
    url: "/hoodies-manufacturer",
    images: [{ url: "/images/categories/custom-hoodies-craftsmanship.jpg", width: 1024, height: 682 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Custom Hoodie Manufacturer in Pakistan | Bin Rasool",
    description: "Custom hoodie manufacturer in Pakistan making 400–500 GSM French terry, fleece, puff print and zip hoodies. 7–10 business days sampling and 50 pcs MOQ.",
    images: ["/images/categories/custom-hoodies-craftsmanship.jpg"],
  },
};

const HOODIES_CATEGORIES = [
  {
    title: "500 GSM Boxy Pullover Hoodie",
    description: "100% combed cotton brushed fleece with double-layer structured crossover hood, drop shoulders and seamless kangaroo pocket.",
    image: "/images/catalog/hoodies/500gsm-boxy-pullover-hoodie-flatlay.jpg",
    link: "/contact-us?category=Heavyweight%20Hoodies%20%26%20Fleece&product=500%20GSM%20Boxy%20Pullover%20Hoodie",
  },
  {
    title: "450 GSM French Terry Oversized Hoodie",
    description: "Loopback unbrushed cotton French Terry with round braided drawstrings, custom gunmetal aglets and 2x2 ribbed trims.",
    image: "/images/catalog/hoodies/450gsm-french-terry-oversized-hoodie-flatlay.jpg",
    link: "/contact-us?category=Heavyweight%20Hoodies%20%26%20Fleece&product=450%20GSM%20French%20Terry%20Oversized%20Hoodie",
  },
  {
    title: "Heavyweight Two-Way Full-Zip Hoodie",
    description: "460 GSM brushed fleece featuring heavy-duty silver 2-way YKK or equivalent metal zipper, split pouch pockets and reinforced seams.",
    image: "/images/catalog/hoodies/heavyweight-twoway-fullzip-hoodie-flatlay.jpg",
    link: "/contact-us?category=Heavyweight%20Hoodies%20%26%20Fleece&product=Heavyweight%20Two-Way%20Full-Zip%20Hoodie",
  },
  {
    title: "Vintage Acid Wash Heavyweight Hoodie",
    description: "Artisanal mineral acid-wash fade on 450 GSM fleece with high-low charcoal fading and softly distressed ribbed hems.",
    image: "/images/catalog/hoodies/vintage-acid-wash-heavyweight-hoodie-flatlay.jpg",
    link: "/contact-us?category=Heavyweight%20Hoodies%20%26%20Fleece&product=Vintage%20Acid%20Wash%20Heavyweight%20Hoodie",
  },
  {
    title: "Quarter-Zip Stand-Collar Fleece Pullover",
    description: "420 GSM brushed fleece in deep forest green with cadet stand collar, antique silver quarter-zip and concealed pockets.",
    image: "/images/catalog/hoodies/quarterzip-stand-collar-fleece-pullover-flatlay.jpg",
    link: "/contact-us?category=Heavyweight%20Hoodies%20%26%20Fleece&product=Quarter-Zip%20Stand-Collar%20Fleece%20Pullover",
  },
  {
    title: "Classic 400 GSM Heavyweight Crewneck",
    description: "Athletic navy blue brushed fleece with authentic V-stitch triangular neck insert and heavy double-needle ribbed trims.",
    image: "/images/catalog/hoodies/400gsm-heavyweight-crewneck-sweatshirt-flatlay.jpg",
    link: "/contact-us?category=Heavyweight%20Hoodies%20%26%20Fleece&product=Classic%20400%20GSM%20Heavyweight%20Crewneck",
  },
  {
    title: "Heavyweight French Terry Cuffed Joggers",
    description: "450 GSM French Terry sweatpants with extended ecru drawstrings, metal aglets, zippered pockets and snug ribbed ankle cuffs.",
    image: "/images/catalog/hoodies/heavyweight-french-terry-cuffed-joggers-flatlay.jpg",
    link: "/contact-us?category=Heavyweight%20Hoodies%20%26%20Fleece&product=Heavyweight%20French%20Terry%20Cuffed%20Joggers",
  },
  {
    title: "Open-Hem Wide-Leg Heavy Sweatpants",
    description: "420 GSM ultra-soft brushed fleece with clean un-cuffed open hems, relaxed straight-leg drape and tonal drawstrings.",
    image: "/images/catalog/hoodies/wide-leg-heavy-fleece-sweatpants-flatlay.jpg",
    link: "/contact-us?category=Heavyweight%20Hoodies%20%26%20Fleece&product=Open-Hem%20Wide-Leg%20Heavy%20Sweatpants",
  },
  {
    title: "Raw-Edge Sleeveless Heavy Gym Hoodie",
    description: "400 GSM loopback cotton pump cover with raw-cut sleeveless armholes, stay-stitch reinforcement and 3-panel crossover hood.",
    image: "/images/catalog/hoodies/raw-edge-sleeveless-french-terry-hoodie-flatlay.jpg",
    link: "/contact-us?category=Heavyweight%20Hoodies%20%26%20Fleece&product=Raw-Edge%20Sleeveless%20Heavy%20Gym%20Hoodie",
  },
  {
    title: "Thermal Waffle-Lined Winter Zip Hoodie",
    description: "Sub-zero cold-weather 480 GSM olive fleece fully lined with 220 GSM waffle-knit thermal cotton and antique brass zipper.",
    image: "/images/catalog/hoodies/thermal-waffle-lined-winter-zip-hoodie-flatlay.jpg",
    link: "/contact-us?category=Heavyweight%20Hoodies%20%26%20Fleece&product=Thermal%20Waffle-Lined%20Winter%20Zip%20Hoodie",
  },
  {
    title: "Heavyweight French Terry Sweat Shorts",
    description: "400 GSM loopback French Terry in athletic heather grey with 6-inch inseam, deep welt pockets and knotted drawstrings.",
    image: "/images/catalog/hoodies/heavyweight-french-terry-sweat-shorts-flatlay.jpg",
    link: "/contact-us?category=Heavyweight%20Hoodies%20%26%20Fleece&product=Heavyweight%20French%20Terry%20Sweat%20Shorts",
  },
  {
    title: "3D High-Density Puff-Printed Hoodie",
    description: "Tactile raised 3D matte cream silicone puff print across center chest on 450 GSM jet-black luxury combed cotton fleece.",
    image: "/images/catalog/hoodies/3d-puff-print-heavyweight-hoodie-flatlay.jpg",
    link: "/contact-us?category=Heavyweight%20Hoodies%20%26%20Fleece&product=3D%20High-Density%20Puff-Printed%20Hoodie",
  },
];

const RELATED_SERVICES = [
  { name: "Streetwear Manufacturer", href: "/streetwear-manufacturer" },
  { name: "Jeans & Denim Factory", href: "/jeans-manufacturer" },
  { name: "Private Label Activewear", href: "/private-label-manufacturing" },
  { name: "Sportswear Manufacturer", href: "/sportswear-manufacturer" },
  { name: "Fitness Wear Manufacturer", href: "/fitness-wear-manufacturer" },
  { name: "Boxing Gear Manufacturer", href: "/boxing-gear-manufacturer" },
  { name: "USA Apparel Brands", href: "/private-label-activewear-manufacturer-usa" },
  { name: "UK Clothing Labels", href: "/private-label-activewear-manufacturer-uk" },
  { name: "Product Catalog", href: "/product-catalog" },
];

export default async function HoodiesPage() {
  const faqs = await getFaqsByPage('hoodies');
  return (
    <div className="hoodies-page">
      {/* Hero Banner */}
      <section className="hero">
        <div className="container">
          <BreadcrumbJsonLd
            items={[
              { label: 'Home', href: '/' },
              { label: 'Hoodies Manufacturer' },
            ]}
            style={{ marginBottom: '20px' }}
          />

          <div className="pl-hero-grid">
            <div>
              <span className="pl-kicker">CUSTOM HEAVYWEIGHT FLEECE &bull; SIALKOT, PAKISTAN</span>
              <h1>Custom Hoodie Manufacturer in Pakistan</h1>
              <p>
                Specializing in 400–500 GSM 100% combed cotton French Terry and brushed fleece (optional CVC poly-cotton blends on request), double-layered structured hoods, custom laser-engraved metal aglets and vintage acid wash for streetwear and fitness labels.
              </p>
              <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', marginTop: '26px' }}>
                <Link href="/contact-us" className="btn btn-primary">
                  Request Hoodies Quote
                </Link>
                <Link href="/product-catalog" className="btn btn-outline" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}>
                  View Product Catalog
                </Link>
              </div>
            </div>

            <div className="pl-summary">
              <strong>400–500 GSM Heavyweight Fleece</strong>
              <p>100% combed cotton (optional CVC blends), drop-shoulder boxy cuts, 3D puff print, woven neck labels and 50 pcs MOQ with 7–10 business days sampling.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Craftsmanship Section */}
      <section className="section" style={{ background: 'var(--bg-light)', padding: '64px 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: '40px', alignItems: 'center' }}>
            <div>
              <span className="pl-label">Custom Hoodies Craftsmanship</span>
              <h2 style={{ fontSize: 'clamp(1.8rem, 2.8vw, 2.2rem)', fontWeight: 800, color: '#0f172a', margin: '6px 0 16px' }}>
                400–500 GSM Heavyweight Hoodies Manufacturer (50 Pcs Low MOQ)
              </h2>
              <p className="muted" style={{ fontSize: '15.5px', lineHeight: '1.75', marginBottom: '20px', color: '#475569' }}>
                From oversized drop-shoulder pullovers to two-way zip hoodies with YKK or equivalent metal zippers, we knit, cut, dye and sew hoodies with custom-dyed 2x2 ribbed cuffs, deep kangaroo pockets and high-density branding.
              </p>
              <ul className="list" style={{ color: 'var(--text-main)', lineHeight: '1.9', marginBottom: '26px' }}>
                <li><strong>400–500 GSM 100% Combed Cotton French Terry</strong> – Heavy drape, optional CVC poly-cotton blends on request.</li>
                <li><strong>Heavyweight Brushed-Back Fleece</strong> – Maximum interior warmth and cloud-soft hand feel.</li>
                <li><strong>Custom Laser-Engraved Metal Eyelets &amp; Aglets</strong> – Matte black, chrome and antique brass.</li>
                <li><strong>Double-Layer 3-Panel Hood</strong> – Sits erect and structured without flopping flat.</li>
                <li><strong>3D Puff Print &amp; Chenille Patches</strong> – High-density raised tactile branding.</li>
              </ul>
              <Link href="/contact-us" className="btn btn-primary">
                Inquire About Custom Hoodies
              </Link>
            </div>

            <div className="card" style={{ padding: '0', overflow: 'hidden', boxShadow: 'var(--shadow-lg)', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
              <img
                src="/images/categories/custom-hoodies-craftsmanship.jpg"
                alt="Custom Hoodies Manufacturing & Printing"
                style={{ width: '100%', height: 'auto', display: 'block', objectFit: 'cover' }}
              />
              <div style={{ padding: '24px', background: '#fff' }}>
                <span className="card-tag">Low MOQ from 50 pcs</span>
                <h3 style={{ margin: '8px 0 6px', color: '#0f172a' }}>Pre-Shrunk Luxury Fleece &amp; Custom Branding</h3>
                <p className="muted" style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>
                  Tested within +/- 3% dimensional shrinkage tolerance after machine wash and commercial drying.
                </p>
              </div>
            </div>
          </div>

          {/* Section: Core Hoodies & Fleece Showcase Grid */}
          <div style={{ marginTop: '72px', marginBottom: '36px' }}>
            <span className="pl-label">Product Showcase</span>
            <h2 style={{ fontSize: 'clamp(1.8rem, 2.8vw, 2.2rem)', fontWeight: 800, color: '#0f172a', margin: '6px 0 10px' }}>
              Core Heavyweight Hoodies &amp; Fleece Styles
            </h2>
            <p style={{ color: '#475569', fontSize: '15.5px', margin: 0 }}>
              Customizable with your brand measurements, bespoke color lab dips, luxury aglets, puff printing and private label packaging.
            </p>
          </div>

          <div className="sw-category-grid">
            {HOODIES_CATEGORIES.map((cat, idx) => {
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
                      <path fillRule="evenodd" d="M1 8a.5.5 0 0 1 .5-.5h11.793l-3.147-3.146a.5.5 0 0 1 .708-.708l4 4a.5.5 0 0 1 0 .708l-4 4a.5.5 0 0 1-.708-.708L13.293 8.5H1.5A.5.5 0 0 1 1 8z"/>
                    </svg>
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
          <div className="sw-cta-box">
            <h2>Ready to develop custom hoodies for your clothing label?</h2>
            <p>
              Send your tech pack, reference garment or vector artwork. Our merchandising team will confirm fabric weights, color lab dips and provide transparent manufacturing pricing within 24 hours.
            </p>
            <div>
              <Link href="/contact-us" className="sw-btn-primary" style={{ padding: '16px 36px', fontSize: '16px' }}>
                Request Hoodies Quote
              </Link>
            </div>
          </div>
        </div>
      </section>

      <FaqSection
        title="Custom Hoodies &amp; Sweatshirts Manufacturing FAQs"
        categoryBadge="Hoodies &amp; Fleece"
        items={faqs}
      />
    </div>
  );
}
