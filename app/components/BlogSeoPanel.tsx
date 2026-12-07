"use client";

import React, { useMemo, useState } from 'react';
import BlogMediaLibraryModal from './BlogMediaLibraryModal';

export interface BlogSeoFields {
  seoTitle: string;
  metaDescription: string;
  focusKeyword: string;
  secondaryKeywordsRaw: string;
  searchIntent: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  twitterImage: string;
  robotsIndex: boolean;
  robotsFollow: boolean;
}

interface BlogSeoPanelProps {
  title: string;
  slug: string;
  excerpt: string;
  contentHtml: string;
  featuredImage: string;
  featuredImageAlt: string;
  status: 'published' | 'draft';
  existingSlugs: string[];
  seo: BlogSeoFields;
  onChange: (updated: Partial<BlogSeoFields>) => void;
  onNotify?: (msg: string, type?: 'success' | 'error') => void;
}

type CheckStatus = 'pass' | 'warn';
interface SeoCheckItem {
  group: 'Title & Metadata' | 'Content' | 'Images' | 'Links' | 'Technical';
  label: string;
  status: CheckStatus;
  detail: string;
}

const KNOWN_INTERNAL_PREFIXES = [
  '/manufacturing-process',
  '/quality-control',
  '/shipping-export',
  '/sampling-process',
  '/sportswear-manufacturer',
  '/fitness-wear-manufacturer',
  '/boxing-gear-manufacturer',
  '/boxing-wear-manufacturer',
  '/hoodies-manufacturer',
  '/streetwear-manufacturer',
  '/tracksuits-manufacturer',
  '/jeans-manufacturer',
  '/compression-wear',
  '/mma-gear',
  '/private-label-manufacturing',
  '/low-moq-activewear-manufacturer',
  '/product-catalog',
  '/contact-us',
  '/order-sample',
  '/blog',
  '/about-us',
];

export default function BlogSeoPanel({
  title,
  slug,
  excerpt,
  contentHtml,
  featuredImage,
  featuredImageAlt,
  status,
  existingSlugs,
  seo,
  onChange,
  onNotify,
}: BlogSeoPanelProps) {
  const [mediaTarget, setMediaTarget] = useState<'ogImage' | 'twitterImage' | null>(null);

  const effectiveSeoTitle = (seo.seoTitle || title || 'Untitled Article').trim();
  const effectiveMetaDesc = (seo.metaDescription || excerpt || 'Add a concise meta description for B2B buyers.').trim();
  const effectiveOgTitle = (seo.ogTitle || effectiveSeoTitle).trim();
  const effectiveOgDesc = (seo.ogDescription || effectiveMetaDesc).trim();
  const effectiveOgImage = (seo.ogImage || featuredImage).trim();
  const effectiveTwitterImage = (seo.twitterImage || seo.ogImage || featuredImage).trim();
  const effectiveSlug = (slug || 'your-blog-slug').trim();

  const checks: SeoCheckItem[] = useMemo(() => {
    const html = contentHtml || '';
    const plainText = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const wordCount = plainText ? plainText.split(' ').length : 0;
    const fk = (seo.focusKeyword || '').trim().toLowerCase();
    const secondaryList = (seo.secondaryKeywordsRaw || '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    const h2Matches = html.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi) || [];
    const h3Matches = html.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi) || [];
    const emptyHeading = /<h[1-6]\b[^>]*>\s*(<br\s*\/?>)?\s*<\/h[1-6]>/i.test(html);

    const imgTags = html.match(/<img\b[^>]*>/gi) || [];
    const imgsMissingAlt = imgTags.filter((tag) => !/\balt=["'][^"']+["']/i.test(tag)).length;

    const hrefMatches = Array.from(html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>/gi)).map((m) => m[1]);
    const internalLinks = hrefMatches.filter((h) => h.startsWith('/') || h.includes('binrasoolenterprises.com'));
    const externalLinks = hrefMatches.filter((h) => /^https?:\/\//i.test(h) && !h.includes('binrasoolenterprises.com'));
    const suspiciousInternal = internalLinks.filter((h) => {
      const pathOnly = h.replace(/^https?:\/\/[^/]+/i, '').split(/[?#]/)[0];
      return pathOnly.startsWith('/') && !KNOWN_INTERNAL_PREFIXES.some((p) => pathOnly === p || pathOnly.startsWith(`${p}/`));
    });

    const firstParagraph = (html.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1] || plainText.slice(0, 260))
      .replace(/<[^>]+>/g, ' ')
      .toLowerCase();

    const canonicalValid = !seo.canonicalUrl.trim() || /^(https?:\/\/|\/)/i.test(seo.canonicalUrl.trim());
    const duplicateSlug = Boolean(slug && existingSlugs.filter((s) => s === slug).length > 1);

    return [
      {
        group: 'Title & Metadata',
        label: 'SEO Title length',
        status: effectiveSeoTitle.length >= 45 && effectiveSeoTitle.length <= 65 ? 'pass' : 'warn',
        detail: `${effectiveSeoTitle.length} chars (recommended ~50–60 chars).`,
      },
      {
        group: 'Title & Metadata',
        label: 'Meta Description length',
        status: effectiveMetaDesc.length >= 120 && effectiveMetaDesc.length <= 165 ? 'pass' : 'warn',
        detail: `${effectiveMetaDesc.length} chars (recommended ~140–160 chars).`,
      },
      {
        group: 'Title & Metadata',
        label: 'Focus Keyword in SEO Title',
        status: fk && effectiveSeoTitle.toLowerCase().includes(fk) ? 'pass' : 'warn',
        detail: fk ? (effectiveSeoTitle.toLowerCase().includes(fk) ? 'Included naturally.' : `Consider including "${seo.focusKeyword}".`) : 'Set a Focus Keyword first.',
      },
      {
        group: 'Content',
        label: 'Heading hierarchy (H2/H3) & no empty headings',
        status: h2Matches.length >= 1 && !emptyHeading ? 'pass' : 'warn',
        detail: emptyHeading
          ? 'Remove empty heading tags.'
          : `${h2Matches.length} H2 and ${h3Matches.length} H3 headings found.`,
      },
      {
        group: 'Content',
        label: 'Focus Keyword in introduction',
        status: fk && firstParagraph.includes(fk) ? 'pass' : 'warn',
        detail: fk ? (firstParagraph.includes(fk) ? 'Present in opening paragraph.' : 'Consider mentioning focus keyword early if natural.') : 'Set a Focus Keyword.',
      },
      {
        group: 'Content',
        label: 'Secondary keywords & article depth',
        status: wordCount >= 300 && (secondaryList.length === 0 || secondaryList.some((k) => plainText.toLowerCase().includes(k))) ? 'pass' : 'warn',
        detail: `${wordCount} words. ${secondaryList.length > 0 ? `${secondaryList.filter((k) => plainText.toLowerCase().includes(k)).length}/${secondaryList.length} secondary keywords used.` : 'Add secondary keywords if helpful.'}`,
      },
      {
        group: 'Images',
        label: 'Featured Image & Alt Text',
        status: featuredImage && featuredImageAlt.trim() ? 'pass' : 'warn',
        detail: !featuredImage ? 'Add a Featured Image (1200×630 recommended).' : !featuredImageAlt.trim() ? 'Add descriptive Featured Image Alt Text.' : 'Featured image and alt text ready.',
      },
      {
        group: 'Images',
        label: 'In-article image Alt Text & OG Image',
        status: imgsMissingAlt === 0 && Boolean(effectiveOgImage) ? 'pass' : 'warn',
        detail: imgsMissingAlt > 0 ? `${imgsMissingAlt} in-article image(s) missing alt text.` : !effectiveOgImage ? 'No OG image available.' : 'All images have alt text & OG image is set.',
      },
      {
        group: 'Links',
        label: 'Internal B2B service/product links',
        status: internalLinks.length >= 1 && suspiciousInternal.length === 0 ? 'pass' : 'warn',
        detail: suspiciousInternal.length > 0
          ? `Verify internal route(s): ${suspiciousInternal.join(', ')}`
          : internalLinks.length > 0
          ? `${internalLinks.length} internal link(s) and ${externalLinks.length} external link(s).`
          : 'Add at least 1 relevant internal link (e.g. /fitness-wear-manufacturer or /contact-us).',
      },
      {
        group: 'Technical',
        label: 'Canonical URL, Unique Slug & Robots',
        status: canonicalValid && !duplicateSlug ? 'pass' : 'warn',
        detail: duplicateSlug
          ? 'Duplicate slug detected — choose a unique URL slug.'
          : !canonicalValid
          ? 'Canonical URL must start with https:// or /.'
          : status === 'draft'
          ? 'Drafts are automatically forced to noindex, nofollow.'
          : `Robots: ${seo.robotsIndex ? 'index' : 'noindex'}, ${seo.robotsFollow ? 'follow' : 'nofollow'}.`,
      },
    ];
  }, [title, slug, excerpt, contentHtml, featuredImage, featuredImageAlt, status, existingSlugs, seo, effectiveSeoTitle, effectiveMetaDesc, effectiveOgImage]);

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '9px 12px',
    borderRadius: '8px',
    border: '1px solid rgba(255,255,255,0.12)',
    background: '#090d0f',
    color: '#fff',
    fontSize: '13px',
  };

  const labelStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '11.5px',
    fontWeight: 700,
    color: '#cbd5e1',
    marginBottom: '5px',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* 1. Live Google SERP Preview */}
      <div style={{ background: '#ffffff', color: '#202124', borderRadius: '12px', padding: '16px 20px', border: '1px solid #dadce0' }}>
        <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#5f6368', marginBottom: '8px' }}>
          Google Search Preview (SERP)
        </div>
        <div style={{ fontSize: '12px', color: '#202124', marginBottom: '2px' }}>
          binrasoolenterprises.com &rsaquo; blog &rsaquo; {effectiveSlug}
        </div>
        <div style={{ fontSize: '18px', fontWeight: 500, color: '#1a0dab', lineHeight: 1.3, marginBottom: '4px' }}>
          {effectiveSeoTitle.slice(0, 68)}{effectiveSeoTitle.length > 68 ? '...' : ''}
        </div>
        <div style={{ fontSize: '13.5px', color: '#4d5156', lineHeight: 1.45 }}>
          {effectiveMetaDesc.slice(0, 165)}{effectiveMetaDesc.length > 165 ? '...' : ''}
        </div>
      </div>

      {/* 2. Core SEO Fields */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
        <div>
          <label style={labelStyle}>
            <span>SEO Title (Meta Title)</span>
            <span style={{ color: effectiveSeoTitle.length <= 60 ? '#00e599' : '#fbbf24' }}>{effectiveSeoTitle.length} / 60</span>
          </label>
          <input
            type="text"
            value={seo.seoTitle}
            onChange={(e) => onChange({ seoTitle: e.target.value })}
            placeholder={title || 'Defaults to Blog Title'}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>
            <span>Focus Keyword</span>
            <span style={{ color: '#64748b' }}>Primary B2B term</span>
          </label>
          <input
            type="text"
            value={seo.focusKeyword}
            onChange={(e) => onChange({ focusKeyword: e.target.value })}
            placeholder="e.g. private label activewear manufacturer"
            style={inputStyle}
          />
        </div>
      </div>

      <div>
        <label style={labelStyle}>
          <span>Meta Description</span>
          <span style={{ color: effectiveMetaDesc.length >= 120 && effectiveMetaDesc.length <= 160 ? '#00e599' : '#fbbf24' }}>{effectiveMetaDesc.length} / 160</span>
        </label>
        <textarea
          rows={2}
          value={seo.metaDescription}
          onChange={(e) => onChange({ metaDescription: e.target.value })}
          placeholder={excerpt || 'Defaults to Short Excerpt'}
          style={{ ...inputStyle, resize: 'vertical' }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
        <div>
          <label style={labelStyle}><span>Secondary Keywords (comma-separated)</span></label>
          <input
            type="text"
            value={seo.secondaryKeywordsRaw}
            onChange={(e) => onChange({ secondaryKeywordsRaw: e.target.value })}
            placeholder="gym leggings OEM, low MOQ activewear, Sialkot"
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}><span>Search Intent</span></label>
          <select
            value={seo.searchIntent}
            onChange={(e) => onChange({ searchIntent: e.target.value })}
            style={inputStyle}
          >
            <option value="Commercial / B2B">Commercial / B2B</option>
            <option value="Informational">Informational</option>
            <option value="Transactional">Transactional</option>
            <option value="Navigational">Navigational</option>
          </select>
        </div>
      </div>

      {/* 3. Canonical & Robots */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '14px', alignItems: 'end' }}>
        <div>
          <label style={labelStyle}><span>Canonical URL (optional override)</span></label>
          <input
            type="text"
            value={seo.canonicalUrl}
            onChange={(e) => onChange({ canonicalUrl: e.target.value })}
            placeholder={`https://binrasoolenterprises.com/blog/${effectiveSlug}`}
            style={inputStyle}
          />
        </div>
        <div style={{ display: 'flex', gap: '16px', padding: '9px 12px', background: '#090d0f', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.12)' }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: '#e2e8f0', cursor: 'pointer' }}>
            <input type="checkbox" checked={seo.robotsIndex} onChange={(e) => onChange({ robotsIndex: e.target.checked })} />
            <span>Index</span>
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: '#e2e8f0', cursor: 'pointer' }}>
            <input type="checkbox" checked={seo.robotsFollow} onChange={(e) => onChange({ robotsFollow: e.target.checked })} />
            <span>Follow</span>
          </label>
        </div>
      </div>

      {/* 4. Open Graph & Twitter Fields + Social Preview */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
        <div>
          <label style={labelStyle}><span>Open Graph Title</span></label>
          <input
            type="text"
            value={seo.ogTitle}
            onChange={(e) => onChange({ ogTitle: e.target.value })}
            placeholder={effectiveSeoTitle}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={labelStyle}><span>Open Graph Description</span></label>
          <input
            type="text"
            value={seo.ogDescription}
            onChange={(e) => onChange({ ogDescription: e.target.value })}
            placeholder={effectiveMetaDesc}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={labelStyle}><span>Open Graph Image</span></label>
          <div style={{ display: 'flex', gap: '6px' }}>
            <input
              type="text"
              value={seo.ogImage}
              onChange={(e) => onChange({ ogImage: e.target.value })}
              placeholder={featuredImage || 'Falls back to Featured Image'}
              style={inputStyle}
            />
            <button
              type="button"
              onClick={() => setMediaTarget('ogImage')}
              style={{ padding: '0 12px', borderRadius: '8px', background: 'rgba(56,189,248,0.15)', border: '1px solid rgba(56,189,248,0.35)', color: '#38bdf8', fontSize: '12px', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              Library
            </button>
          </div>
        </div>
        <div>
          <label style={labelStyle}><span>Twitter / X Card Image</span></label>
          <div style={{ display: 'flex', gap: '6px' }}>
            <input
              type="text"
              value={seo.twitterImage}
              onChange={(e) => onChange({ twitterImage: e.target.value })}
              placeholder={effectiveOgImage || 'Falls back to OG / Featured Image'}
              style={inputStyle}
            />
            <button
              type="button"
              onClick={() => setMediaTarget('twitterImage')}
              style={{ padding: '0 12px', borderRadius: '8px', background: 'rgba(56,189,248,0.15)', border: '1px solid rgba(56,189,248,0.35)', color: '#38bdf8', fontSize: '12px', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              Library
            </button>
          </div>
        </div>
      </div>

      {/* Social Preview Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
        <div style={{ background: '#0d1316', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', overflow: 'hidden' }}>
          <div style={{ padding: '8px 12px', fontSize: '11px', fontWeight: 700, color: '#94a3b8', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            Facebook / LinkedIn (Open Graph)
          </div>
          {effectiveOgImage && <img src={effectiveOgImage} alt="OG Preview" style={{ width: '100%', height: '110px', objectFit: 'cover' }} />}
          <div style={{ padding: '10px 12px' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#fff', marginBottom: '4px' }}>{effectiveOgTitle}</div>
            <div style={{ fontSize: '11.5px', color: '#94a3b8' }}>{effectiveOgDesc.slice(0, 110)}</div>
          </div>
        </div>

        <div style={{ background: '#0d1316', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', overflow: 'hidden' }}>
          <div style={{ padding: '8px 12px', fontSize: '11px', fontWeight: 700, color: '#94a3b8', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            Twitter / X Summary Large Image
          </div>
          {effectiveTwitterImage && <img src={effectiveTwitterImage} alt="Twitter Preview" style={{ width: '100%', height: '110px', objectFit: 'cover' }} />}
          <div style={{ padding: '10px 12px' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#fff', marginBottom: '4px' }}>{effectiveOgTitle}</div>
            <div style={{ fontSize: '11.5px', color: '#94a3b8' }}>{effectiveOgDesc.slice(0, 110)}</div>
          </div>
        </div>
      </div>

      {/* 5. Live SEO Content Analysis Checklist */}
      <div style={{ background: '#0d1316', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '16px' }}>
        <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#ffffff', marginBottom: '10px' }}>
          Live SEO Content Analysis ({checks.filter((c) => c.status === 'pass').length}/{checks.length} passed)
        </div>
        <div style={{ display: 'grid', gap: '8px' }}>
          {checks.map((item, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                fontSize: '12px',
                padding: '8px 10px',
                borderRadius: '8px',
                background: item.status === 'pass' ? 'rgba(0, 229, 153, 0.06)' : 'rgba(251, 191, 36, 0.06)',
                border: item.status === 'pass' ? '1px solid rgba(0, 229, 153, 0.18)' : '1px solid rgba(251, 191, 36, 0.22)',
              }}
            >
              <span style={{ fontWeight: 800, color: item.status === 'pass' ? '#00e599' : '#fbbf24' }}>
                {item.status === 'pass' ? '✓' : '⚠'}
              </span>
              <div>
                <strong style={{ color: '#f8fafc' }}>[{item.group}] {item.label}:</strong>{' '}
                <span style={{ color: '#cbd5e1' }}>{item.detail}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {mediaTarget && (
        <BlogMediaLibraryModal
          isModal
          onClose={() => setMediaTarget(null)}
          onSelect={(item) => {
            onChange({ [mediaTarget]: item.public_url });
            setMediaTarget(null);
            if (onNotify) onNotify('Social image selected from Media Library!', 'success');
          }}
          onNotify={onNotify}
        />
      )}
    </div>
  );
}
