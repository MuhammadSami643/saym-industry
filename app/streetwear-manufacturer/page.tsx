import FaqSection from '../components/FaqSection';
import { getFaqsByPage } from '../lib/faqsStore';

export const dynamic = 'force-dynamic';
import Link from 'next/link';
import { ArrowRightIcon } from '../components/AdminIcons';
import BreadcrumbJsonLd from '../components/BreadcrumbJsonLd';
import { getProductDetailHref } from '../lib/productLookup';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Custom Streetwear Manufacturer in Pakistan",
  description: "Streetwear manufacturer in Pakistan building boxy tees, cargos, varsity and puffer jackets in cut and sew runs. 7–10 day sampling and 30–50 pcs MOQ.",
  keywords: [
    "streetwear manufacturer",
    "custom streetwear",
    "cut and sew manufacturer",
    "varsity jacket manufacturer",
    "puffer jacket manufacturer",
    "cargo pants manufacturer",
    "windbreaker manufacturer",
    "streetwear manufacturer Pakistan",
    "custom streetwear manufacturer low MOQ",
    "oversized heavyweight t-shirt manufacturer",
    "280 gsm boxy t-shirt manufacturer",
    "custom heavyweight tee manufacturer",
    "baggy cargo sweatpants manufacturer",
    "wool blend varsity jacket manufacturer",
    "leather sleeve varsity jacket manufacturer",
    "custom puffer jacket manufacturer",
    "streetwear tech pack manufacturer",
    "small batch streetwear manufacturer"
  ],
  alternates: {
    canonical: '/streetwear-manufacturer',
  },
  openGraph: {
    title: "Custom Streetwear Manufacturer in Pakistan | Bin Rasool",
    description: "Streetwear manufacturer in Pakistan building boxy tees, cargos, varsity and puffer jackets in cut and sew runs. 7–10 day sampling and 30–50 pcs MOQ.",
    url: "/streetwear-manufacturer",
    images: [{ url: "/images/categories/custom-streetwear-craftsmanship.jpg", width: 1024, height: 682 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Custom Streetwear Manufacturer in Pakistan | Bin Rasool",
    description: "Streetwear manufacturer in Pakistan building boxy tees, cargos, varsity and puffer jackets in cut and sew runs. 7–10 day sampling and 30–50 pcs MOQ.",
    images: ["/images/categories/custom-streetwear-craftsmanship.jpg"],
  },
};

const STREETWEAR_CATEGORIES = [
  {
    title: "280 GSM Heavyweight Boxy T-Shirt",
    description: "280 GSM 100% combed ringspun cotton in washed vintage black with a structured boxy drop-shoulder cut, 1-inch thick neck ribbing and twin-needle hems.",
    image: "/images/catalog/streetwear/280gsm-heavyweight-boxy-tee-flatlay.jpg",
    link: "/contact-us?category=Streetwear%20%26%20Outerwear&product=280%20GSM%20Heavyweight%20Boxy%20T-Shirt",
  },
  {
    title: "Vintage Acid Wash Oversized Tee",
    description: "260 GSM artisan enzyme mineral wash with custom faded charcoal texture, distressed micro-frayed neck collar and relaxed streetwear drape.",
    image: "/images/catalog/streetwear/vintage-acid-wash-oversized-tee-flatlay.jpg",
    link: "/contact-us?category=Streetwear%20%26%20Outerwear&product=Vintage%20Acid%20Wash%20Oversized%20Tee",
  },
  {
    title: "Heavyweight Boxy Mockneck Long-Sleeve",
    description: "290 GSM compact cotton jersey featuring a structured 1.5-inch ribbed mock neck collar, snug rib-knit cuffs and clean minimal aesthetic.",
    image: "/images/catalog/streetwear/heavyweight-boxy-mockneck-longsleeve-flatlay.jpg",
    link: "/contact-us?category=Streetwear%20%26%20Outerwear&product=Heavyweight%20Boxy%20Mockneck%20Long-Sleeve",
  },
  {
    title: "Heavyweight Multi-Pocket Cargo Sweatpants",
    description: "450 GSM French Terry sweatpants with dual bellowed 3D cargo side pockets, hidden snap flaps, extended ecru drawstrings and metal hardware.",
    image: "/images/catalog/streetwear/heavyweight-multipocket-cargo-sweatpants-flatlay.jpg",
    link: "/contact-us?category=Streetwear%20%26%20Outerwear&product=Heavyweight%20Multi-Pocket%20Cargo%20Sweatpants",
  },
  {
    title: "Relaxed Ripstop Parachute Cargo Pants",
    description: "Technical military olive-drab diamond ripstop with articulated pleated knees, deep cargo utility pockets and adjustable bungee toggle cuffs.",
    image: "/images/catalog/streetwear/ripstop-parachute-cargo-pants-flatlay.jpg",
    link: "/contact-us?category=Streetwear%20%26%20Outerwear&product=Relaxed%20Ripstop%20Parachute%20Cargo%20Pants",
  },
  {
    title: "Heavy French Terry Street Cargo Shorts",
    description: "420 GSM washed faded black cotton fleece with pleated side cargo pockets, chunky flat ecru drawstrings and 7-inch streetwear knee drop.",
    image: "/images/catalog/streetwear/french-terry-street-cargo-shorts-flatlay.jpg",
    link: "/contact-us?category=Streetwear%20%26%20Outerwear&product=Heavy%20French%20Terry%20Street%20Cargo%20Shorts",
  },
  {
    title: "Melton Wool & Leather Varsity Jacket",
    description: "26 oz deep navy Melton wool body with genuine full-grain cream cowhide leather sleeves, striped varsity ribbing and quilted satin lining.",
    image: "/images/catalog/streetwear/wool-leather-varsity-jacket-flatlay.jpg",
    link: "/contact-us?category=Streetwear%20%26%20Outerwear&product=Melton%20Wool%20%26%20Leather%20Varsity%20Jacket",
  },
  {
    title: "Luxury Matte Nylon Puffer Down Jacket",
    description: "Water-resistant matte black high-density micro-ripstop shell with horizontal baffle quilting, stand insulated storm collar and concealed storm flap.",
    image: "/images/catalog/streetwear/matte-nylon-puffer-down-jacket-flatlay.jpg",
    link: "/contact-us?category=Streetwear%20%26%20Outerwear&product=Luxury%20Matte%20Nylon%20Puffer%20Down%20Jacket",
  },
  {
    title: "Technical Micro-Ripstop Windbreaker Anorak",
    description: "Two-tone charcoal & jet-black water-repellent windbreaker with waterproof quarter-zip, oversized kangaroo flap utility pocket and bungee cinch hood.",
    image: "/images/catalog/streetwear/technical-ripstop-windbreaker-anorak-flatlay.jpg",
    link: "/contact-us?category=Streetwear%20%26%20Outerwear&product=Technical%20Micro-Ripstop%20Windbreaker%20Anorak",
  },
  {
    title: "Heavy Twill Streetwear Coach Snap Jacket",
    description: "Heavyweight 100% cotton canvas twill in deep forest green featuring matte tonal snap buttons, clean fold-down collar and adjustable hem drawcord.",
    image: "/images/catalog/streetwear/heavy-twill-coach-snap-jacket-flatlay.jpg",
    link: "/contact-us?category=Streetwear%20%26%20Outerwear&product=Heavy%20Twill%20Streetwear%20Coach%20Snap%20Jacket",
  },
  {
    title: "Textured Deep-Pile Sherpa Fleece Zip Jacket",
    description: "High-loft 360 GSM cream sherpa fleece with black contrast taslan nylon chest zip pocket, high stand collar and breathable micro-mesh lining.",
    image: "/images/catalog/streetwear/deep-pile-sherpa-fleece-zip-jacket-flatlay.jpg",
    link: "/contact-us?category=Streetwear%20%26%20Outerwear&product=Textured%20Deep-Pile%20Sherpa%20Fleece%20Zip%20Jacket",
  },
  {
    title: "Vintage Distressed Waffle Thermal Long-Sleeve",
    description: "320 GSM heavyweight textured waffle-knit cotton in stone-washed slate grey with subtle micro-distressed hems, drop shoulders and ribbed cuffs.",
    image: "/images/catalog/streetwear/distressed-waffle-thermal-longsleeve-flatlay.jpg",
    link: "/contact-us?category=Streetwear%20%26%20Outerwear&product=Vintage%20Distressed%20Waffle%20Thermal%20Long-Sleeve",
  },
];

const RELATED_SERVICES = [
  { name: "Hoodies Manufacturer", href: "/hoodies-manufacturer" },
  { name: "Jeans & Denim Factory", href: "/jeans-manufacturer" },
  { name: "Private Label Activewear", href: "/private-label-manufacturing" },
  { name: "Sportswear Manufacturer", href: "/sportswear-manufacturer" },
  { name: "Fitness Wear Manufacturer", href: "/fitness-wear-manufacturer" },
  { name: "Boxing Gear Manufacturer", href: "/boxing-gear-manufacturer" },
  { name: "USA Streetwear Brands", href: "/private-label-activewear-manufacturer-usa" },
  { name: "UK Clothing Labels", href: "/private-label-activewear-manufacturer-uk" },
  { name: "Product Catalog", href: "/product-catalog" },
];

export default async function StreetwearPage() {
  const faqs = await getFaqsByPage('streetwear');
  return (
    <div className="streetwear-page">
      {/* Hero Banner */}
      <section className="hero">
        <div className="container">
          <BreadcrumbJsonLd
            items={[
              { label: 'Home', href: '/' },
              { label: 'Streetwear Manufacturer' },
            ]}
            style={{ marginBottom: '20px' }}
          />

          <div className="pl-hero-grid">
            <div>
              <span className="pl-kicker">LUXURY CUT &amp; SEW STREETWEAR &bull; SIALKOT, PAKISTAN</span>
              <h1>Streetwear Manufacturer in Pakistan</h1>
              <p>
                450+ GSM heavyweight French Terry hoodies, vintage acid wash oversized tees, baggy cargo sweatpants, wool-leather varsity jackets and luxury streetwear collections crafted with puff print, distressed hems and high-density embroidery.
              </p>
              <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', marginTop: '26px' }}>
                <Link href="/contact-us" className="btn btn-primary">
                  Request Streetwear Quote
                </Link>
                <Link href="/product-catalog" className="btn btn-outline" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}>
                  Explore Product Catalog
                </Link>
              </div>
            </div>

            <div className="pl-summary">
              <strong>Oversized Fits. Vintage Washes.</strong>
              <p>280 GSM boxy tees, 450 GSM hoodies, cargo sweatpants, wool varsity jackets and acid wash finishing with 30–50 pcs MOQ and fast DHL sampling.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Craftsmanship Section */}
      <section className="section" style={{ background: 'var(--bg-light)', padding: '64px 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: '40px', alignItems: 'center' }}>
            <div>
              <span className="pl-label">Streetwear Manufacturing</span>
              <h2 style={{ fontSize: 'clamp(1.8rem, 2.8vw, 2.2rem)', fontWeight: 800, color: '#0f172a', margin: '6px 0 16px' }}>
                Cut &amp; Sew Streetwear Manufacturer with 30–50 Pcs Low MOQ
              </h2>
              <p className="muted" style={{ fontSize: '15.5px', lineHeight: '1.75', marginBottom: '20px', color: '#475569' }}>
                We translate streetwear tech packs into retail-grade garments with proprietary boxy fits, drop-shoulder silhouettes, thick 1-inch neck collars and high-end wash treatments.
              </p>
              <ul className="list" style={{ color: 'var(--text-main)', lineHeight: '1.9', marginBottom: '26px' }}>
                <li><strong>240–280 GSM Heavyweight Combed Cotton Tees</strong> – Pre-shrunk, compact weave with thick neck ribbing.</li>
                <li><strong>Heavyweight Cargo &amp; Utility Sweatpants</strong> – 3D gusset pockets, adjustable bungee cords and metal eyelets.</li>
                <li><strong>Melton Wool &amp; Genuine Leather Varsity Jackets</strong> – Quilted diamond lining and chenille chest crests.</li>
                <li><strong>Water-Resistant Technical Windbreakers &amp; Puffers</strong> – Bonded ripstop shells with concealed storm zippers.</li>
                <li><strong>Acid Wash, Mineral Wash &amp; Enzyme Distress</strong> – Authentic vintage fade and unique artisan wash effects.</li>
              </ul>
              <Link href="/contact-us" className="btn btn-primary">
                Inquire About Streetwear Production
              </Link>
            </div>

            <div className="card" style={{ padding: '0', overflow: 'hidden', boxShadow: 'var(--shadow-lg)', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
              <img
                src="/images/categories/custom-streetwear-craftsmanship.jpg"
                alt="Heavyweight Streetwear Production"
                style={{ width: '100%', height: 'auto', display: 'block', objectFit: 'cover' }}
              />
              <div style={{ padding: '24px', background: '#fff' }}>
                <span className="card-tag">Low MOQ from 30–50 pcs</span>
                <h3 style={{ margin: '8px 0 6px', color: '#0f172a' }}>Direct Factory Production</h3>
                <p className="muted" style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>
                  Full private label package: branded neck tags, hangtags, frosted EVA bags and physical DHL samples.
                </p>
              </div>
            </div>
          </div>

          {/* Section: Core Streetwear & Outerwear Showcase Grid */}
          <div style={{ marginTop: '72px', marginBottom: '36px' }}>
            <span className="pl-label">Product Showcase</span>
            <h2 style={{ fontSize: 'clamp(1.8rem, 2.8vw, 2.2rem)', fontWeight: 800, color: '#0f172a', margin: '6px 0 10px' }}>
              Core Streetwear &amp; Outerwear Styles
            </h2>
            <p style={{ color: '#475569', fontSize: '15.5px', margin: 0 }}>
              Customizable with your brand fits, vintage wash recipes, custom hardware, puff printing, chenille patches and private label packaging.
            </p>
          </div>

          <div className="sw-category-grid">
            {STREETWEAR_CATEGORIES.map((cat, idx) => {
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
          <div className="sw-cta-box">
            <h2>Ready to launch your custom streetwear collection?</h2>
            <p>
              Send your tech packs, sketches or reference garment photos. Our merchandising team will confirm custom fabric weights, wash treatments and deliver transparent factory pricing within 24 hours.
            </p>
            <div>
              <Link href="/contact-us" className="sw-btn-primary" style={{ padding: '16px 36px', fontSize: '16px' }}>
                Request Streetwear Quote
              </Link>
            </div>
          </div>
        </div>
      </section>

      <FaqSection
        title="Custom Streetwear Manufacturing FAQs"
        categoryBadge="Streetwear"
        items={faqs}
      />
    </div>
  );
}
