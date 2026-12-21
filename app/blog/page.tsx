import Link from 'next/link';
import BreadcrumbJsonLd from '../components/BreadcrumbJsonLd';
import { getPublishedBlogs } from '../lib/blogsStore';
import { ArrowRightIcon } from '../components/AdminIcons';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: "B2B Apparel Manufacturing Guides & Insights",
  description: "Expert manufacturing guides for fashion founders & gym brands: fabric GSM selection, cut & sew vs sublimation and Sialkot export logistics explained.",
  alternates: {
    canonical: '/blog',
  },
  openGraph: {
    title: "B2B Apparel Manufacturing Guides & Insights | Bin Rasool",
    description: "Expert manufacturing guides for fashion founders & gym brands: fabric GSM selection, cut & sew vs sublimation and Sialkot export logistics explained.",
    url: "/blog",
    images: [{ url: '/images/site/hero-slide-factory-craft-wide.webp', width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "B2B Apparel Manufacturing Guides & Insights | Bin Rasool",
    description: "Expert manufacturing guides for fashion founders & gym brands: fabric GSM selection, cut & sew vs sublimation and Sialkot export logistics explained.",
    images: ["/images/site/hero-slide-factory-craft-wide.webp"],
  },
};

export default async function BlogPage() {
  const publishedPosts = await getPublishedBlogs();
  return (
    <div className="blog-page">
      {/* Hero Header */}
      <section className="hero" style={{ padding: '80px 0 60px' }}>
        <div className="container">
          <BreadcrumbJsonLd
            items={[
              { label: 'Home', href: '/' },
              { label: 'Blog' },
            ]}
          />
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', margin: '16px 0 12px' }}>
            Private Label Activewear &amp; Sportswear Blog
          </h1>
          <p style={{ maxWidth: '780px', color: '#cbd5e1', fontSize: '18px', margin: 0 }}>
            Practical manufacturing guides, tech pack preparation tips, fabric selection advice and industry insights directly from our apparel workshop in Sialkot, Pakistan.
          </p>
        </div>
      </section>

      {/* Blog Articles Grid */}
      <section className="section" style={{ background: 'var(--bg-light)' }}>
        <div className="container">
          <div className="home-section-head">
            <div>
              <span className="home-kicker">Industry Insights</span>
              <h2 style={{ marginTop: '8px' }}>Manufacturing Guides for Growing Brands</h2>
              <p className="muted">
                Learn from our engineering and production specialists to build world-class fitness, fightwear and sportswear lines.
              </p>
            </div>
          </div>

          {publishedPosts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '64px 20px', background: '#ffffff', borderRadius: '12px', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: '36px', marginBottom: '12px' }}>📝</div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '8px', color: 'var(--text-main)' }}>Articles Coming Soon</h3>
              <p className="muted" style={{ maxWidth: '480px', margin: '0 auto' }}>
                We are currently preparing informative manufacturing guides, industry analysis and sourcing insights.
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))', gap: '26px' }}>
              {publishedPosts.map((post) => (
                <article key={post.slug} className="card clickable-card" style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                  <Link href={`/blog/${post.slug}`} style={{ display: 'block', width: '100%', aspectRatio: '16/9', overflow: 'hidden', background: '#e2e8f0' }}>
                    <img
                      src={post.image}
                      alt={post.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s ease' }}
                    />
                  </Link>

                  <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <span style={{ background: 'var(--brand-orange-light)', color: 'var(--brand-orange-dark)', fontWeight: 800, fontSize: '11px', padding: '4px 10px', borderRadius: '999px', textTransform: 'uppercase' }}>
                        {post.category}
                      </span>
                      <span className="muted" style={{ fontSize: '12px' }}>
                        {post.readTime}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.25rem', margin: '0 0 12px', lineHeight: 1.35 }}>
                      <Link href={`/blog/${post.slug}`} style={{ color: 'var(--text-main)' }}>
                        {post.title}
                      </Link>
                    </h3>

                    <p className="muted" style={{ fontSize: '14px', lineHeight: 1.7, flexGrow: 1, margin: '0 0 20px' }}>
                      {post.excerpt}
                    </p>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
                      <span style={{ fontSize: '12px', color: '#94a3b8' }}>{post.date}</span>
                      <Link href={`/blog/${post.slug}`} style={{ fontWeight: 800, color: 'var(--brand-orange, #f3a626)', fontSize: '13.5px', display: 'inline-flex', alignItems: 'center', gap: '6px' }} className="blog-card-link">
                        <span>Read Article</span>
                        <ArrowRightIcon size={15} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* CTA Box */}
          <div className="home-cta" style={{ marginTop: '64px' }}>
            <div>
              <span className="home-kicker">Need Custom Guidance?</span>
              <h2>Ready to talk with an experienced activewear manufacturing specialist?</h2>
              <p>
                Whether you need low MOQs, fabric recommendations or a custom sampling quote, we are here to assist.
              </p>
            </div>
            <div className="home-cta-actions">
              <Link href="/contact-us" className="btn btn-primary">
                Contact Our Production Team
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
