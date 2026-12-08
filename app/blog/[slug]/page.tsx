import { notFound, permanentRedirect } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import BreadcrumbJsonLd from '../../components/BreadcrumbJsonLd';
import FaqSection from '../../components/FaqSection';
import { getBlogBySlug, getPublishedBlogs, getRedirectTargetSlug } from '../../lib/blogsStore';
import { getFaqsByPage } from '../../lib/faqsStore';
import { sanitizeBlogHtml } from '../../lib/sanitizeBlogHtml';
import { ArrowRightIcon } from '../../components/AdminIcons';

export const dynamic = 'force-dynamic';
export const dynamicParams = true;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogBySlug(slug);

  if (!post) {
    return {
      title: 'Post Not Found | Bin Rasool Enterprises',
      robots: { index: false, follow: false },
    };
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://binrasoolenterprises.com').replace(/\/+$/, '');
  const title = (post.seoTitle || post.title).trim();
  const description = (post.metaDescription || post.excerpt).trim();
  const canonical = (post.canonicalUrl || `${siteUrl}/blog/${post.slug}`).trim();
  const ogTitle = (post.ogTitle || title).trim();
  const ogDescription = (post.ogDescription || description).trim();
  const ogImage = (post.ogImage || post.image).trim();
  const twitterImage = (post.twitterImage || ogImage).trim();
  const isPublished = post.status === 'published';

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    robots: isPublished
      ? {
          index: post.robotsIndex !== false,
          follow: post.robotsFollow !== false,
        }
      : {
          index: false,
          follow: false,
        },
    openGraph: {
      type: 'article',
      url: canonical,
      title: ogTitle,
      description: ogDescription,
      images: ogImage ? [{ url: ogImage, alt: post.featuredImageAlt || ogTitle }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description: ogDescription,
      images: twitterImage ? [twitterImage] : [],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getBlogBySlug(slug);

  if (!post) {
    const redirectSlug = await getRedirectTargetSlug(slug);
    if (redirectSlug) {
      permanentRedirect(`/blog/${redirectSlug}`);
    }
    notFound();
  }

  const [allPublished, homeFaqs] = await Promise.all([
    getPublishedBlogs(),
    getFaqsByPage('home'),
  ]);

  const otherPublished = allPublished.filter((p) => p.slug !== post.slug);
  const preferredRelated = Array.isArray(post.relatedSlugs) && post.relatedSlugs.length > 0
    ? otherPublished.filter((p) => post.relatedSlugs!.includes(p.slug))
    : [];
  const remainingRelated = otherPublished.filter((p) => !preferredRelated.some((r) => r.slug === p.slug));
  const relatedPosts = [...preferredRelated, ...remainingRelated].slice(0, 2);

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://binrasoolenterprises.com').replace(/\/+$/, '');
  const articleUrl = `${siteUrl}/blog/${post.slug}`;
  const blogPostingSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.seoTitle || post.title,
    description: post.metaDescription || post.excerpt,
    image: post.ogImage || post.image ? [post.ogImage || post.image] : [],
    datePublished: post.created_at || post.date,
    dateModified: post.updated_at || post.created_at || post.date,
    author: {
      '@type': 'Organization',
      name: post.author || 'Bin Rasool Enterprises',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Bin Rasool Enterprises',
      url: siteUrl,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
  };

  const sanitizedHtml = post.contentHtml ? sanitizeBlogHtml(post.contentHtml) : '';
  const tocItems: Array<{ id: string; text: string }> = [];
  const htmlWithTocIds = sanitizedHtml.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (_m, attrs, inner) => {
    const text = String(inner).replace(/<[^>]+>/g, '').trim();
    const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `section-${tocItems.length + 1}`;
    if (text) tocItems.push({ id, text });
    if (/id=["']/i.test(attrs)) return `<h2${attrs}>${inner}</h2>`;
    return `<h2${attrs} id="${id}">${inner}</h2>`;
  });

  const articleFaqs = Array.isArray(post.faqs) && post.faqs.length > 0 ? post.faqs : homeFaqs;

  return (
    <article className="blog-post-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingSchema) }}
      />
      {/* Article Header */}
      <section className="hero" style={{ padding: '80px 0 50px' }}>
        <div className="container">
          <BreadcrumbJsonLd
            items={[
              { label: 'Home', href: '/' },
              { label: 'Blog', href: '/blog' },
              { label: post.category },
            ]}
          />

          <div style={{ marginTop: '16px', marginBottom: '14px' }}>
            <span
              style={{
                background: 'var(--brand-orange-light)',
                color: 'var(--brand-orange-dark)',
                fontWeight: 800,
                fontSize: '11px',
                padding: '4px 10px',
                borderRadius: '999px',
                textTransform: 'uppercase',
                letterSpacing: '0.06em'
              }}
            >
              {post.category}
            </span>
          </div>

          <h1 style={{ fontSize: 'clamp(2rem, 3.8vw, 3.1rem)', margin: '0 0 16px', lineHeight: 1.15 }}>
            {post.title}
          </h1>

          <div style={{ display: 'flex', gap: '20px', alignItems: 'center', color: '#cbd5e1', fontSize: '14px', flexWrap: 'wrap' }}>
            <span>By <strong>{post.author}</strong></span>
            <span>&bull;</span>
            <span>Published {post.date}</span>
            <span>&bull;</span>
            <span>⏱️ {post.readTime}</span>
          </div>
        </div>
      </section>

      {/* Main Content Body */}
      <section className="section" style={{ background: '#ffffff', padding: '48px 0 0' }}>
        <div className="container">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'flex-start' }}>
            {/* Left Sidebar: Compact Table of Contents */}
            {tocItems.length >= 2 && (
              <aside
                style={{
                  flex: '0 0 225px',
                  position: 'sticky',
                  top: '96px',
                  maxHeight: 'calc(100vh - 120px)',
                  overflowY: 'auto',
                }}
              >
                <nav
                  aria-label="Table of Contents"
                  style={{
                    padding: '14px 16px',
                    borderRadius: '12px',
                    background: 'var(--bg-light)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div style={{ fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '8px' }}>
                    Table of Contents
                  </div>
                  <ol style={{ margin: 0, paddingLeft: '16px', display: 'grid', gap: '5px', fontSize: '13.5px', lineHeight: 1.45 }}>
                    {tocItems.map((item) => {
                      const clean = item.text.replace(/^\d+\.\s*/, '');
                      const words = clean.split(/\s+/);
                      const shortText = words.length > 3 ? `${words.slice(0, 3).join(' ')}...` : clean;
                      return (
                        <li key={item.id}>
                          <a href={`#${item.id}`} title={clean} style={{ color: 'var(--text-main)', fontWeight: 600, textDecoration: 'none' }}>
                            {shortText}
                          </a>
                        </li>
                      );
                    })}
                  </ol>
                </nav>
              </aside>
            )}

            <div style={{ flex: '1 1 560px', minWidth: 0 }}>
          
          {/* Featured Image */}
          <div style={{ width: '100%', aspectRatio: '16/9', overflow: 'hidden', borderRadius: '14px', marginBottom: '40px', boxShadow: 'var(--shadow)' }}>
            <img
              src={post.image}
              alt={post.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>

          {/* Excerpt Lead */}
          <div
            style={{
              padding: '24px 28px',
              borderLeft: '4px solid var(--brand-orange)',
              background: 'var(--bg-light)',
              borderRadius: '0 10px 10px 0',
              fontSize: '18px',
              lineHeight: 1.7,
              fontWeight: 500,
              color: 'var(--text-main)',
              marginBottom: '40px'
            }}
          >
            {post.excerpt}
          </div>

          {/* Article Paragraphs */}
          <style>{`
            .blog-rich-content h1, .blog-rich-content h2 { font-size: 1.65rem; font-weight: 800; color: var(--text-main); margin: 28px 0 10px; line-height: 1.3; scroll-margin-top: 96px; }
            .blog-rich-content h3 { font-size: 1.28rem; font-weight: 700; color: var(--text-main); margin: 20px 0 8px; line-height: 1.35; scroll-margin-top: 96px; }
            .blog-rich-content p { margin: 0 0 8px; }
            .blog-rich-content ul, .blog-rich-content ol { padding-left: 20px; margin: 0 0 8px; display: grid; gap: 2px; }
            .blog-rich-content li { margin: 0; line-height: 1.5; }
            .blog-rich-content li p { margin: 0; }
            .blog-rich-content blockquote { border-left: 4px solid var(--brand-orange); padding: 12px 18px; margin: 24px 0; background: var(--bg-light); color: var(--text-main); font-style: italic; border-radius: 0 8px 8px 0; }
            .blog-rich-content hr { border: none; border-top: 1px solid var(--border); margin: 32px 0; }
            .blog-rich-content a { color: var(--brand-orange-dark, #b45309); font-weight: 600; text-decoration: underline; }
            .blog-rich-content img { max-width: 100%; height: auto; border-radius: 12px; margin: 20px auto; display: block; }
            .blog-rich-content img[data-align="left"] { margin-left: 0; margin-right: auto; }
            .blog-rich-content img[data-align="right"] { margin-left: auto; margin-right: 0; }
            .blog-rich-content table { width: 100%; border-collapse: collapse; margin: 24px 0; display: block; overflow-x: auto; }
            .blog-rich-content th, .blog-rich-content td { border: 1px solid var(--border); padding: 10px 14px; text-align: left; font-size: 14px; }
            .blog-rich-content th { background: var(--bg-light); font-weight: 700; color: var(--text-main); }
            .blog-rich-content iframe { width: 100%; aspect-ratio: 16 / 9; height: auto; border-radius: 12px; margin: 24px 0; border: none; }
          `}</style>
          <div className="blog-rich-content" style={{ fontSize: '16px', lineHeight: 1.55, color: '#334155' }}>
            {htmlWithTocIds ? (
              <div dangerouslySetInnerHTML={{ __html: htmlWithTocIds }} />
            ) : post.content.some((p) => /<[a-z][\s\S]*>/i.test(p)) ? (
              <div dangerouslySetInnerHTML={{ __html: sanitizeBlogHtml(post.content.join('\n\n')) }} />
            ) : (
              post.content.map((paragraph, idx) => {
              if (paragraph.startsWith('## ')) {
                const [heading, ...rest] = paragraph.replace('## ', '').split('\n');
                const sanitizedHtml = post.contentHtml ? sanitizeBlogHtml(post.contentHtml) : '';
  const tocItems: Array<{ id: string; text: string }> = [];
  const htmlWithTocIds = sanitizedHtml.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (_m, attrs, inner) => {
    const text = String(inner).replace(/<[^>]+>/g, '').trim();
    const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `section-${tocItems.length + 1}`;
    if (text) tocItems.push({ id, text });
    if (/id=["']/i.test(attrs)) return `<h2${attrs}>${inner}</h2>`;
    return `<h2${attrs} id="${id}">${inner}</h2>`;
  });

  const articleFaqs = Array.isArray(post.faqs) && post.faqs.length > 0 ? post.faqs : homeFaqs;

  return (
                  <div key={idx} style={{ marginTop: '42px', marginBottom: '18px' }}>
                    <h2 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 12px', lineHeight: 1.3 }}>
                      {heading}
                    </h2>
                    {rest.length > 0 && <p style={{ margin: 0, color: '#334155' }}>{rest.join('\n')}</p>}
                  </div>
                );
              }

              if (paragraph.startsWith('### ')) {
                const [heading, ...rest] = paragraph.replace('### ', '').split('\n');
                const sanitizedHtml = post.contentHtml ? sanitizeBlogHtml(post.contentHtml) : '';
  const tocItems: Array<{ id: string; text: string }> = [];
  const htmlWithTocIds = sanitizedHtml.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (_m, attrs, inner) => {
    const text = String(inner).replace(/<[^>]+>/g, '').trim();
    const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `section-${tocItems.length + 1}`;
    if (text) tocItems.push({ id, text });
    if (/id=["']/i.test(attrs)) return `<h2${attrs}>${inner}</h2>`;
    return `<h2${attrs} id="${id}">${inner}</h2>`;
  });

  const articleFaqs = Array.isArray(post.faqs) && post.faqs.length > 0 ? post.faqs : homeFaqs;

  return (
                  <div key={idx} style={{ marginTop: '30px', marginBottom: '14px' }}>
                    <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-main)', margin: '0 0 10px', lineHeight: 1.35 }}>
                      {heading}
                    </h3>
                    {rest.length > 0 && <p style={{ margin: 0, color: '#334155' }}>{rest.join('\n')}</p>}
                  </div>
                );
              }

              if (paragraph.includes('* **') || paragraph.startsWith('* ')) {
                const lines = paragraph.split('\n').filter(Boolean);
                const sanitizedHtml = post.contentHtml ? sanitizeBlogHtml(post.contentHtml) : '';
  const tocItems: Array<{ id: string; text: string }> = [];
  const htmlWithTocIds = sanitizedHtml.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (_m, attrs, inner) => {
    const text = String(inner).replace(/<[^>]+>/g, '').trim();
    const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `section-${tocItems.length + 1}`;
    if (text) tocItems.push({ id, text });
    if (/id=["']/i.test(attrs)) return `<h2${attrs}>${inner}</h2>`;
    return `<h2${attrs} id="${id}">${inner}</h2>`;
  });

  const articleFaqs = Array.isArray(post.faqs) && post.faqs.length > 0 ? post.faqs : homeFaqs;

  return (
                  <div key={idx} style={{ margin: '24px 0' }}>
                    <ul style={{ paddingLeft: '22px', display: 'grid', gap: '10px' }}>
                      {lines.map((line, lIdx) => {
                        const clean = line.replace(/^\*\s*/, '');
                        const sanitizedHtml = post.contentHtml ? sanitizeBlogHtml(post.contentHtml) : '';
  const tocItems: Array<{ id: string; text: string }> = [];
  const htmlWithTocIds = sanitizedHtml.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (_m, attrs, inner) => {
    const text = String(inner).replace(/<[^>]+>/g, '').trim();
    const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `section-${tocItems.length + 1}`;
    if (text) tocItems.push({ id, text });
    if (/id=["']/i.test(attrs)) return `<h2${attrs}>${inner}</h2>`;
    return `<h2${attrs} id="${id}">${inner}</h2>`;
  });

  const articleFaqs = Array.isArray(post.faqs) && post.faqs.length > 0 ? post.faqs : homeFaqs;

  return (
                          <li key={lIdx} style={{ color: '#1e293b' }}>
                            <span dangerouslySetInnerHTML={{ __html: clean.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              }

              const sanitizedHtml = post.contentHtml ? sanitizeBlogHtml(post.contentHtml) : '';
  const tocItems: Array<{ id: string; text: string }> = [];
  const htmlWithTocIds = sanitizedHtml.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (_m, attrs, inner) => {
    const text = String(inner).replace(/<[^>]+>/g, '').trim();
    const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `section-${tocItems.length + 1}`;
    if (text) tocItems.push({ id, text });
    if (/id=["']/i.test(attrs)) return `<h2${attrs}>${inner}</h2>`;
    return `<h2${attrs} id="${id}">${inner}</h2>`;
  });

  const articleFaqs = Array.isArray(post.faqs) && post.faqs.length > 0 ? post.faqs : homeFaqs;

  return (
                <p key={idx} style={{ marginBottom: '22px' }}>
                  {paragraph}
                </p>
              );
            })
            )}
          </div>

          {/* Tags */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '40px', paddingTop: '24px', borderTop: '1px solid var(--border)' }}>
            <span style={{ fontWeight: 700, fontSize: '13px', color: 'var(--text-muted)', alignSelf: 'center' }}>
              Topics:
            </span>
            {post.tags.map((tag) => (
              <span
                key={tag}
                style={{
                  background: 'var(--bg-soft)',
                  color: 'var(--text-main)',
                  padding: '5px 12px',
                  borderRadius: '999px',
                  fontSize: '12px',
                  fontWeight: 600
                }}
              >
                #{tag}
              </span>
            ))}
          </div>

          {/* Author Card */}
          <div
            style={{
              marginTop: '40px',
              padding: '24px',
              borderRadius: '12px',
              background: 'var(--bg-light)',
              border: '1px solid var(--border)',
              display: 'flex',
              gap: '20px',
              alignItems: 'center'
            }}
          >
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'var(--brand-orange)', color: '#000', display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: '20px', flexShrink: 0 }}>
              BRE
            </div>
            <div>
              <h4 style={{ margin: '0 0 4px', fontSize: '15px', fontWeight: 800 }}>
                Bin Rasool Enterprises Technical Merchandising
              </h4>
              <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                Direct manufacturing team located in Sialkot, Pakistan. We guide startup activewear brands and established international labels through low MOQ production, fabric sourcing and export delivery.
              </p>
            </div>
          </div>
            </div>

            <aside style={{ flex: '0 0 245px', width: '100%' }}>
              <div
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '14px',
                  padding: '24px',
                }}
              >
                <h3 style={{ margin: '0 0 8px', fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
                  Related Links
                </h3>
                <p style={{ margin: '0 0 16px', fontSize: '14px', color: '#64748b', lineHeight: 1.6 }}>
                  Explore useful Bin Rasool Enterprises pages for apparel sourcing and manufacturing support.
                </p>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '10px', fontSize: '12.5px', fontWeight: 600, lineHeight: 1.4 }}>
                  {[
                    { href: '/hoodies-manufacturer', label: 'Custom Heavyweight Hoodies' },
                    { href: '/fitness-wear-manufacturer', label: 'Gym & Activewear Manufacturing' },
                    { href: '/sportswear-manufacturer', label: 'Sublimated Sportswear & Teamwear' },
                    { href: '/boxing-gear-manufacturer', label: 'Boxing & Combat Gear' },
                    { href: '/manufacturing-process', label: 'Factory Production Process' },
                    { href: '/contact-us', label: 'Request a Factory Quote' },
                  ].map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        style={{
                          color: '#0284c7',
                          textDecoration: 'none',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '8px',
                        }}
                      >
                        <span>{item.label}</span>
                        <span aria-hidden="true" style={{ flexShrink: 0 }}>→</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>

          {/* Bottom Callout Banner */}
          <div className="home-cta" style={{ marginTop: '36px', padding: '24px 32px' }}>
            <div>
              <span className="home-kicker">Start Production</span>
              <h2>Ready to build your activewear collection?</h2>
              <p>
                Get direct factory pricing, low MOQ advice and a custom sample development plan matched to your target delivery date.
              </p>
            </div>
            <div className="home-cta-actions" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Link href="/contact-us" className="btn btn-primary">
                Get a quote
              </Link>
              <a
                href="https://wa.me/923133599241"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline"
                style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.25)' }}
              >
                WhatsApp
              </a>
            </div>
          </div>

          <div style={{ marginTop: '48px' }}>
            <FaqSection
              title={`${post.title} FAQs`}
              items={articleFaqs}
            />
          </div>



        </div>
      </section>
    </article>
  );
}

