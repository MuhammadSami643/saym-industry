import Link from 'next/link';
import { ArrowRightIcon } from '../components/AdminIcons';
import FaqSection from '../components/FaqSection';
import { getFaqsByPage } from '../lib/faqsStore';

export const dynamic = 'force-dynamic';
import BreadcrumbJsonLd from '../components/BreadcrumbJsonLd';
import { getProductDetailHref } from '../lib/productLookup';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "BJJ Gi and MMA Gear Manufacturer in Pakistan",
  description: "BJJ gi and MMA gear manufacturer in Pakistan supplying pearl and gold weave gis, rash guards and fight shorts. 7–10 day sampling and 30–50 pcs MOQ.",
  keywords: [
    "MMA gear manufacturer",
    "BJJ gi manufacturer",
    "rashguard manufacturer",
    "MMA shorts manufacturer",
    "combat sports apparel",
    "grappling gear manufacturer",
    "fight shorts manufacturer",
    "MMA gear manufacturer Pakistan",
    "custom MMA shorts manufacturer",
    "MMA board shorts manufacturer with flex crotch",
    "triple lock stitching MMA shorts",
    "custom BJJ gi manufacturer",
    "BJJ gi manufacturer Pakistan low MOQ",
    "private label BJJ gi manufacturer",
    "pearl weave BJJ gi manufacturer",
    "gold weave gi manufacturer",
    "custom sublimated rashguard manufacturer",
    "long sleeve rashguard manufacturer wholesale",
    "short sleeve compression rashguard manufacturer",
    "all over sublimation rashguard manufacturer",
    "custom fight shorts sublimation",
    "crack resistant sublimation printing manufacturer",
    "non-fade sublimation ink manufacturer",
    "MMA apparel manufacturer for brands",
    "custom grappling spats manufacturer",
    "BJJ rashguard private label",
    "jiu jitsu gear manufacturer",
    "custom martial arts uniform manufacturer",
    "karate gi manufacturer Pakistan",
    "judo gi manufacturer wholesale",
    "Muay Thai shorts manufacturer",
    "custom Muay Thai shorts manufacturer Pakistan",
    "MMA gym uniform supplier",
    "fight team apparel manufacturer"
  ],
  alternates: {
    canonical: '/mma-gear',
  },
  openGraph: {
    title: "BJJ Gi and MMA Gear Manufacturer in Pakistan | Bin Rasool",
    description: "BJJ gi and MMA gear manufacturer in Pakistan supplying pearl and gold weave gis, rash guards and fight shorts. 7–10 day sampling and 30–50 pcs MOQ.",
    url: "/mma-gear",
    images: [{ url: "/images/categories/custom-mma-gear-craftsmanship.jpg", width: 1024, height: 682 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "BJJ Gi and MMA Gear Manufacturer in Pakistan | Bin Rasool",
    description: "BJJ gi and MMA gear manufacturer in Pakistan supplying pearl and gold weave gis, rash guards and fight shorts. 7–10 day sampling and 30–50 pcs MOQ.",
    images: ["/images/categories/custom-mma-gear-craftsmanship.jpg"],
  },
};

const MMA_CATEGORIES = [
  {
    title: "Pro IBJJF Pearl Weave BJJ Gi",
    description: "450 GSM pre-shrunk pearl weave kimono jacket with vulcanized EVA rubber lapel, paired with 10 oz ripstop cotton pants and reinforced knee padding.",
    image: "/images/catalog/mma-bjj/ibjjf-pearl-weave-bjj-gi-flatlay.jpg",
    link: "/contact-us?category=MMA%2C%20BJJ%20Gis%20%26%20Rashguards&product=Pro%20IBJJF%20Pearl%20Weave%20BJJ%20Gi",
  },
  {
    title: "Competition Gold Weave Heavyweight BJJ Gi",
    description: "Championship 550 GSM gold weave kimono in deep jet black with rich gold contrast stitching, heavy ripstop pants and gold tubular rope drawstring.",
    image: "/images/catalog/mma-bjj/competition-gold-weave-bjj-gi-flatlay.jpg",
    link: "/contact-us?category=MMA%2C%20BJJ%20Gis%20%26%20Rashguards&product=Competition%20Gold%20Weave%20Heavyweight%20BJJ%20Gi",
  },
  {
    title: "Long-Sleeve Sublimated BJJ Compression Rashguard",
    description: "250 GSM 4-way stretch poly-spandex with non-fade sublimation inks (all-over digital), 4-needle 6-thread flatlock seams and silicone hem grip.",
    image: "/images/catalog/mma-bjj/sublimated-bjj-mma-rash-guard-flatlay.jpg",
    link: "/contact-us?category=MMA%2C%20BJJ%20Gis%20%26%20Rashguards&product=Long-Sleeve%20Sublimated%20BJJ%20Compression%20Rashguard",
  },
  {
    title: "Short-Sleeve No-Gi Grappling Rashguard",
    description: "240 GSM raglan sleeve compression top in deep navy with dark charcoal sleeves, breathable underarm cooling mesh panels and anti-chafing seams.",
    image: "/images/catalog/mma-bjj/short-sleeve-nogi-rashguard-flatlay.jpg",
    link: "/contact-us?category=MMA%2C%20BJJ%20Gis%20%26%20Rashguards&product=Short-Sleeve%20No-Gi%20Grappling%20Rashguard",
  },
  {
    title: "Full-Length Grappling Spats / Compression Tights",
    description: "250 GSM non-sheer multi-panel compression spats in matte black with articulated knee reinforcement zones and wide jacquard elastic waistband.",
    image: "/images/catalog/mma-bjj/grappling-spats-compression-tights-flatlay.jpg",
    link: "/contact-us?category=MMA%2C%20BJJ%20Gis%20%26%20Rashguards&product=Full-Length%20Grappling%20Spats%20%2F%20Compression%20Tights",
  },
  {
    title: "Pro MMA Board Fight Shorts (Flex-Crotch)",
    description: "Tear-resistant 4-way stretch microfibre in jet black with 4-way Lycra stretch crotch flex gusset, 6-inch side mobility splits and dual Velcro fly.",
    image: "/images/catalog/mma-bjj/pro-mma-board-fight-shorts-flatlay.jpg",
    link: "/contact-us?category=MMA%2C%20BJJ%20Gis%20%26%20Rashguards&product=Pro%20MMA%20Board%20Fight%20Shorts%20(Flex-Crotch)",
  },
  {
    title: "Vale Tudo Compression Fight Shorts",
    description: "280 GSM heavyweight double-layer poly-spandex compression shorts with ergonomic contour seams, cup pocket and anti-ride silicone leg grippers.",
    image: "/images/catalog/mma-bjj/vale-tudo-compression-fight-shorts-flatlay.jpg",
    link: "/contact-us?category=MMA%2C%20BJJ%20Gis%20%26%20Rashguards&product=Vale%20Tudo%20Compression%20Fight%20Shorts",
  },
  {
    title: "Traditional Muay Thai Kickboxing Shorts",
    description: "Heavyweight poly-satin in deep Royal Blue with metallic gold trim, authentic 8-strip ruched elastic waistband and high curved side mobility cuts.",
    image: "/images/catalog/mma-bjj/traditional-muay-thai-shorts-flatlay.jpg",
    link: "/contact-us?category=MMA%2C%20BJJ%20Gis%20%26%20Rashguards&product=Traditional%20Muay%20Thai%20Kickboxing%20Shorts",
  },
  {
    title: "MMA Hybrid Training Shorts (Elastic Waist)",
    description: "Lightweight 4-way stretch micro-ripstop in tactical olive drab with flexible inner-leg gusset, comfortable elastic drawstring waist and side slits.",
    image: "/images/catalog/mma-bjj/mma-hybrid-training-shorts-flatlay.jpg",
    link: "/contact-us?category=MMA%2C%20BJJ%20Gis%20%26%20Rashguards&product=MMA%20Hybrid%20Training%20Shorts%20(Elastic%20Waist)",
  },
  {
    title: "Pro MMA Grappling & Sparring Gloves (7 oz)",
    description: "Handcrafted matte black cowhide leather with segmented thick dual-layer foam knuckle protection, open-palm design and double-wrap wrist lock.",
    image: "/images/catalog/mma-bjj/pro-mma-sparring-grappling-gloves-flatlay.jpg",
    link: "/contact-us?category=MMA%2C%20BJJ%20Gis%20%26%20Rashguards&product=Pro%20MMA%20Grappling%20%26%20Sparring%20Gloves%20(7%20oz)",
  },
  {
    title: "Pro MMA Competition Fight Gloves (4 oz)",
    description: "Competition-weight 4 oz fight gloves in rich crimson red leather with open-palm design, individual finger loops and contoured knuckle padding.",
    image: "/images/catalog/mma-bjj/pro-mma-competition-fight-gloves-flatlay.jpg",
    link: "/contact-us?category=MMA%2C%20BJJ%20Gis%20%26%20Rashguards&product=Pro%20MMA%20Competition%20Fight%20Gloves%20(4%20oz)",
  },
  {
    title: "BJJ Cotton Rank Belts & Heavy Gi Gear Duffle Bag",
    description: "100% thick cotton 8-stitch BJJ rank belts (White, Blue, Black with sleeve) paired with a heavy-duty matte black canvas Gi duffle training bag.",
    image: "/images/catalog/mma-bjj/bjj-rank-belts-gi-duffle-bag-flatlay.jpg",
    link: "/contact-us?category=MMA%2C%20BJJ%20Gis%20%26%20Rashguards&product=BJJ%20Cotton%20Rank%20Belts%20%26%20Heavy%20Gi%20Gear%20Duffle%20Bag",
  },
];

const RELATED_SERVICES = [
  { name: "Boxing Gloves & Fight Gear", href: "/boxing-gear-manufacturer" },
  { name: "Boxing Wear Workshop", href: "/boxing-gear-manufacturer" },
  { name: "Private Label Activewear", href: "/private-label-manufacturing" },
  { name: "Fitness Wear Manufacturer", href: "/fitness-wear-manufacturer" },
  { name: "Sportswear Manufacturer", href: "/sportswear-manufacturer" },
  { name: "Custom Hoodies & Streetwear", href: "/hoodies-manufacturer" },
  { name: "Streetwear Manufacturer", href: "/streetwear-manufacturer" },
  { name: "USA Combat Brands", href: "/private-label-activewear-manufacturer-usa" },
  { name: "Full Product Catalog", href: "/product-catalog" },
];

export default async function MmaGearPage() {
  const faqs = await getFaqsByPage('mma-gear');
  return (
    <div className="mma-gear-page">
      {/* Hero Banner */}
      <section className="hero">
        <div className="container">
          <BreadcrumbJsonLd
            items={[
              { label: 'Home', href: '/' },
              { label: 'MMA Gear & BJJ Gis' },
            ]}
            style={{ marginBottom: '20px' }}
          />
          <div className="pl-hero-grid">
            <div>
              <span className="pl-kicker">BJJ &amp; COMBAT APPAREL FACTORY &bull; SIALKOT, PAKISTAN</span>
              <h1>BJJ Gi and MMA Gear Manufacturer in Pakistan</h1>
              <p>
                Custom MMA gear manufacturer and grappling apparel exporter in Sialkot, Pakistan. We specialize in pearl weave and gold weave BJJ Gis, crack-resistant rashguards printed with non-fade sublimation inks, flex-crotch MMA shorts with triple lock stitching, grappling spats and custom Muay Thai fight shorts with low MOQs.
              </p>
              <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', marginTop: '26px' }}>
                <Link href="/contact-us" className="btn btn-primary">
                  Request Combat Gear Quote
                </Link>
                <Link href="/product-catalog" className="btn btn-outline" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}>
                  Explore Combat Catalog
                </Link>
              </div>
            </div>
            <div className="pl-summary">
              <strong>Cut to IBJJF Uniform Guidelines</strong>
              <p>450 GSM pearl weave kimonos, ripstop pants, anti-microbial sublimated rash guards and reinforced flex-crotch fight shorts with 30–50 pcs/sets MOQ.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Product Overview Section */}
      <section className="section" style={{ background: 'var(--bg-light)', padding: '64px 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: '40px', alignItems: 'center' }}>
            <div>
              <span className="pl-label">Professional Combat Specs</span>
              <h2 style={{ fontSize: 'clamp(1.8rem, 2.8vw, 2.2rem)', fontWeight: 800, color: '#0f172a', margin: '6px 0 16px' }}>
                Custom MMA Gear, BJJ Gis &amp; Rashguards Manufacturer (30–50 Pcs/Sets MOQ)
              </h2>
              <p className="muted" style={{ fontSize: '15.5px', lineHeight: '1.75', marginBottom: '20px', color: '#475569' }}>
                Combat athletes put gear through extreme friction and stress. As an OEM MMA gear manufacturer, we utilize heavy-duty 4-way stretch crotch gussets, reinforced waistband closures and indestructible triple-needle lock stitching. For rashguards, our high-density non-fade sublimation inks ink guarantees zero cracking or fading even after hundreds of wash and roll sessions.
              </p>
              <ul className="list" style={{ color: 'var(--text-main)', lineHeight: '1.9', marginBottom: '26px' }}>
                <li><strong>Custom BJJ Gis (Pearl &amp; Gold Weave)</strong> – 350–550 GSM preshrunk cotton jackets with ripstop pants, EVA foam collar and custom brand patches.</li>
                <li><strong>Sublimated Compression Rashguards</strong> – 220–250 GSM poly-spandex with anti-microbial finish, flatlock stitching and all-over sublimated graphics.</li>
                <li><strong>MMA Board Shorts &amp; Fight Shorts</strong> – 4-way stretch microfibre with high side slits, Lycra flex crotch panel and secure double Velcro fly.</li>
                <li><strong>Grappling Spats &amp; Vale Tudo Shorts</strong> – Multi-panel construction with reinforced knee zones and non-slip silicone inner waistband.</li>
                <li><strong>Muay Thai Shorts &amp; MMA Gloves</strong> – Traditional satin kick shorts, 7 oz sparring gloves and competition-weight 4 oz fight gloves.</li>
              </ul>
              <Link href="/contact-us" className="btn btn-primary">
                Start Private Label Combat Order
              </Link>
            </div>

            <div className="card" style={{ padding: '0', overflow: 'hidden', boxShadow: 'var(--shadow-lg)', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
              <img
                src="/images/categories/custom-mma-gear-craftsmanship.jpg"
                alt="MMA gear manufacturer Pakistan BJJ gi and sublimated rashguards"
                style={{ width: '100%', height: 'auto', display: 'block', objectFit: 'cover' }}
              />
              <div style={{ padding: '24px', background: '#fff' }}>
                <span className="card-tag">Low MOQ from 30–50 pcs</span>
                <h3 style={{ margin: '8px 0 6px', color: '#0f172a' }}>Private Label BJJ &amp; MMA Uniforms</h3>
                <p className="muted" style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>
                  Custom woven patches, silicone interior waistbands, custom embroidery and individual branded frosted zipper polybag packaging.
                </p>
              </div>
            </div>
          </div>

          {/* Section: Core MMA, BJJ Gis & Rashguards Showcase Grid */}
          <div style={{ marginTop: '72px', marginBottom: '36px' }}>
            <span className="pl-label">Product Showcase</span>
            <h2 style={{ fontSize: 'clamp(1.8rem, 2.8vw, 2.2rem)', fontWeight: 800, color: '#0f172a', margin: '6px 0 10px' }}>
              Core MMA Gear, BJJ Gis &amp; Grappling Line
            </h2>
            <p style={{ color: '#475569', fontSize: '15.5px', margin: 0 }}>
              Customizable with your fight academy crest, cut to IBJJF uniform guidelines, sublimation printing, reinforced flex crotch and custom private labeling.
            </p>
          </div>

          <div className="sw-category-grid">
            {MMA_CATEGORIES.map((cat, idx) => {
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

          {/* Technical Specifications Table */}
          <div style={{ marginTop: '32px', marginBottom: '64px', background: '#ffffff', padding: '36px', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
            <span style={{ color: 'var(--brand-orange, #f3a626)', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '1.5px', fontSize: '13px', display: 'block', marginBottom: '8px' }}>
              TECHNICAL SPECIFICATIONS
            </span>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', margin: '0 0 20px' }}>
              Combat Sports &amp; BJJ Technical Matrix
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '15px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                    <th style={{ padding: '12px' }}>Garment Category</th>
                    <th style={{ padding: '12px' }}>Available Fabrics</th>
                    <th style={{ padding: '12px' }}>Stitching &amp; Reinforcement</th>
                    <th style={{ padding: '12px' }}>Custom Branding Options</th>
                  </tr>
                </thead>
                <tbody style={{ color: '#334155' }}>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '14px 12px', fontWeight: '700', color: '#0f172a' }}>BJJ Brazilian Jiu Jitsu Gi</td>
                    <td style={{ padding: '14px 12px' }}>350–550 GSM Pearl Weave, Gold Weave, Ripstop Pants</td>
                    <td style={{ padding: '14px 12px' }}>Triple reinforced armpits, vulcanized rubber lapel, tape cuffs</td>
                    <td style={{ padding: '14px 12px' }}>Direct high-density embroidery, woven lapel patches, inner jacket sublimation</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '14px 12px', fontWeight: '700', color: '#0f172a' }}>Compression Rashguard</td>
                    <td style={{ padding: '14px 12px' }}>220–260 GSM Polyester/Spandex or Nylon/Spandex</td>
                    <td style={{ padding: '14px 12px' }}>4-needle 6-thread flatlock anti-chafing seams</td>
                    <td style={{ padding: '14px 12px' }}>All-over digital sublimation (non-fade sublimation inks, zero cracking), silicone hem grip</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '14px 12px', fontWeight: '700', color: '#0f172a' }}>MMA Fight Shorts</td>
                    <td style={{ padding: '14px 12px' }}>150–180 GSM 4-Way Stretch Micro Poly + Spandex Flex Crotch</td>
                    <td style={{ padding: '14px 12px' }}>Triple lock reinforced side splits and crotch seams</td>
                    <td style={{ padding: '14px 12px' }}>Full sublimation, rubberized Velcro tab, internal branded drawstring</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '14px 12px', fontWeight: '700', color: '#0f172a' }}>Grappling Spats</td>
                    <td style={{ padding: '14px 12px' }}>240 GSM Non-sheer 4-way stretch poly-elastane</td>
                    <td style={{ padding: '14px 12px' }}>Flatlock compression stitch, reinforced gusset</td>
                    <td style={{ padding: '14px 12px' }}>Fade-resistant sublimation, jacquard elastic waistband with custom logo</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Related Collections Section */}
          <div style={{ marginTop: '32px', background: '#ffffff', padding: '36px', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
            <span style={{ color: 'var(--brand-orange, #f3a626)', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '1.5px', fontSize: '13px', display: 'block', marginBottom: '8px' }}>
              EXPLORE RELATED MANUFACTURING SERVICES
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
          <div className="sw-cta-box" style={{ marginTop: '48px' }}>
            <h2>Ready to produce custom MMA gear or BJJ Gis for your brand?</h2>
            <p>
              Send your tech pack, gym vector logo or sample request. Our combat apparel production line provides physical proto samples in 7–10 days with worldwide DHL export.
            </p>
            <div>
              <Link href="/contact-us" className="sw-btn-primary" style={{ padding: '16px 36px', fontSize: '16px' }}>
                Contact Combat Production Team
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Category Specific FAQs */}
      <FaqSection
        title="MMA Gear & BJJ Gi Manufacturing FAQs"
        categoryBadge="Combat Sports"
        items={faqs}
      />
    </div>
  );
}
