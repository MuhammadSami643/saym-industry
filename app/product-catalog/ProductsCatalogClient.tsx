"use client";

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import SampleOrderModal, { SampleProductInfo } from '@/app/components/SampleOrderModal';
import DownloadCatalogModal from '@/app/components/DownloadCatalogModal';
import { useCurrency } from '@/app/lib/currency';
import { getProductDetailHref } from '@/app/lib/productLookup';
import type { Product } from '@/app/actions';
import { ArrowRightIcon } from '@/app/components/AdminIcons';

interface ProductsCatalogClientProps {
  initialProducts: Product[];
}

export default function ProductsCatalogClient({ initialProducts }: ProductsCatalogClientProps) {
  const { formatPrice } = useCurrency();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Sample modal state
  const [sampleModalOpen, setSampleModalOpen] = useState(false);
  const [activeSampleProduct, setActiveSampleProduct] = useState<SampleProductInfo | null>(null);

  // Line sheet catalog modal state
  const [catalogModalOpen, setCatalogModalOpen] = useState(false);

  // Extract unique categories
  const categories = useMemo(() => {
    const cats = new Set(initialProducts.map((p) => p.category).filter(Boolean));
    return ['all', ...Array.from(cats)];
  }, [initialProducts]);

  // Category counts map
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: initialProducts.length };
    initialProducts.forEach((p) => {
      if (p.category) {
        counts[p.category] = (counts[p.category] || 0) + 1;
      }
    });
    return counts;
  }, [initialProducts]);

  // Filter products
  const filteredProducts = useMemo(() => {
    return initialProducts.filter((p) => {
      const matchCat =
        selectedCategory === 'all' ||
        p.category.toLowerCase().includes(selectedCategory.toLowerCase());
      const matchSearch =
        !searchQuery ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [initialProducts, selectedCategory, searchQuery]);

  const handleOpenSampleModal = (prod?: Product) => {
    if (prod) {
      setActiveSampleProduct({
        id: String(prod.id),
        name: prod.name,
        category: prod.category,
        image: prod.image_url,
      });
    } else {
      setActiveSampleProduct(null);
    }
    setSampleModalOpen(true);
  };

  return (
    <div>
      {/* Simple Category Tabs & Search Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '32px',
          paddingBottom: '16px',
          borderBottom: '1px solid #e2e8f0',
        }}
      >
        {/* B2B Category Filter Tabs with Counts */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', flex: '1 1 520px' }}>
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            const count = categoryCounts[cat] ?? 0;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                style={{
                  border: isSelected ? '1.5px solid #0f172a' : '1px solid #cbd5e1',
                  background: isSelected ? '#0f172a' : '#ffffff',
                  color: isSelected ? '#ffffff' : '#334155',
                  fontWeight: isSelected ? 800 : 600,
                  fontSize: '13px',
                  padding: '8px 14px',
                  borderRadius: '999px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <span>{cat === 'all' ? 'All Products' : cat}</span>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    padding: '1px 7px',
                    borderRadius: '999px',
                    background: isSelected ? 'rgba(255,255,255,0.18)' : '#f1f5f9',
                    color: isSelected ? '#ffffff' : '#475569',
                  }}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Clean Minimal Search */}
        <div style={{ position: 'relative', width: '260px' }}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search styles, fabrics..."
            style={{
              width: '100%',
              padding: '9px 12px 9px 34px',
              border: '1.5px solid #cbd5e1',
              borderRadius: '8px',
              fontSize: '13.5px',
              background: '#ffffff',
              color: '#0f172a',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#64748b"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
            }}
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </div>
      </div>

      {/* Clean Minimal Product Grid: 4 in one row */}
      {filteredProducts.length === 0 ? (
        <div
          style={{
            background: '#ffffff',
            borderRadius: '12px',
            padding: '48px 20px',
            textAlign: 'center',
            border: '1px solid #e2e8f0',
          }}
        >
          <h3 style={{ margin: '0 0 6px', color: '#0f172a', fontSize: '18px' }}>No styles found</h3>
          <p style={{ color: '#64748b', fontSize: '13.5px', margin: '0 0 16px' }}>
            Looking for something custom? We produce any style from your tech pack.
          </p>
          <button
            type="button"
            onClick={() => handleOpenSampleModal()}
            className="btn btn-primary"
            style={{ fontSize: '13px', padding: '8px 18px' }}
          >
            Request Custom Prototype
          </button>
        </div>
      ) : (
        <div className="catalog-products-grid">
          {filteredProducts.map((p) => {
            const detailHref = getProductDetailHref(p.name);
            return (
            <div
              key={p.id || p.name}
              className="catalog-item-card"
            >
              {/* Image Container: Clean 1:1 Square */}
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  aspectRatio: '1 / 1',
                  background: '#f8fafc',
                  overflow: 'hidden',
                }}
              >
                {detailHref ? (
                  <Link href={detailHref} style={{ display: 'block', width: '100%', height: '100%' }}>
                    <img
                      src={p.image_url || '/images/catalog/fitness-wear/charcoal-tapered-gym-joggers-flatlay.jpg'}
                      alt={p.name}
                      loading="lazy"
                      decoding="async"
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  </Link>
                ) : (
                  <img
                    src={p.image_url || '/images/catalog/fitness-wear/charcoal-tapered-gym-joggers-flatlay.jpg'}
                    alt={p.name}
                    loading="lazy"
                    decoding="async"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                )}
              </div>

              {/* Product Info */}
              <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: '#9a3412',
                    marginBottom: '6px',
                  }}
                >
                  {p.category}
                </span>

                <h3
                  style={{
                    fontSize: '15px',
                    fontWeight: 800,
                    margin: '0 0 8px',
                    color: '#0f172a',
                    lineHeight: 1.35,
                  }}
                >
                  {detailHref ? (
                    <Link href={detailHref} style={{ color: 'inherit', textDecoration: 'none' }}>
                      {p.name}
                    </Link>
                  ) : (
                    p.name
                  )}
                </h3>

                <p
                  style={{
                    fontSize: '12.5px',
                    color: '#475569',
                    margin: '0 0 16px',
                    lineHeight: 1.5,
                    flexGrow: 1,
                  }}
                >
                  {p.description}
                </p>

                {/* MOQ Badge above button */}
                <div style={{ marginBottom: '8px' }}>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      color: '#9a3412',
                      background: '#fef3e2',
                      padding: '4px 10px',
                      borderRadius: '999px',
                      display: 'inline-block',
                    }}
                  >
                    MOQ {/boxing|combat|mma|bjj|gloves|denim|jeans|leather|jacket/i.test(p.category) ? '30' : '50'} pcs
                  </span>
                </div>

                {/* B2B Direct Inquiry & Detail Page Actions */}
                <div style={{ display: 'grid', gap: '8px' }}>
                  {detailHref && (
                    <Link
                      href={detailHref}
                      className="pdp-catalog-btn"
                      style={{
                        width: '100%',
                        background: '#0f172a',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '9px 12px',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        textDecoration: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        boxSizing: 'border-box',
                      }}
                    >
                      <span>View Specs &amp; Quote</span>
                      <ArrowRightIcon size={12} />
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => handleOpenSampleModal(p)}
                    className={detailHref ? 'pdp-sample-btn' : 'pdp-catalog-btn'}
                    style={{
                      width: '100%',
                      background: detailHref ? '#ffffff' : '#0f172a',
                      color: detailHref ? '#0f172a' : '#ffffff',
                      border: detailHref ? '1px solid #cbd5e1' : 'none',
                      borderRadius: '6px',
                      padding: '8px 12px',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      transition: 'background 0.15s ease',
                    }}
                  >
                    <span>Order Sample</span>
                  </button>
                </div>
              </div>
            </div>
            );
          })}
        </div>
      )}

      {/* Bottom Download Banner */}
      <div
        style={{
          marginTop: '48px',
          background: 'linear-gradient(135deg, #0f172a 0%, #172235 100%)',
          borderRadius: '14px',
          padding: '28px 32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
          border: '1px solid rgba(255, 255, 255, 0.12)',
        }}
      >
        <div>
          <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#f3a626' }}>
            Official B2B Export Document
          </span>
          <h3 style={{ margin: '6px 0 4px', color: '#ffffff', fontSize: '20px', fontWeight: 800 }}>
            Download Full 2026 Product Catalog (PDF)
          </h3>
          <p style={{ margin: 0, color: '#cbd5e1', fontSize: '13.5px', maxWidth: '580px', lineHeight: 1.6 }}>
            13-page professional wholesale catalog with all 10 manufacturing divisions, tech pack guides, MOQ pricing reference and direct factory lines.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <a
            href="/bin-rasool-enterprises-product-catalog.pdf"
            download="Bin-Rasool-Enterprises-Product-Catalog-2026.pdf"
            className="btn btn-primary"
            style={{
              padding: '11px 22px',
              fontSize: '13.5px',
              fontWeight: 800,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span>📥</span>
            <span>Download Catalog PDF (0.9 MB)</span>
          </a>
          <a
            href="https://wa.me/923133599241?text=Hi%20Bin%20Rasool%20Enterprises!%20I%20have%20reviewed%20your%202026%20Product%20Catalog%20and%20would%20like%20to%20discuss%20sampling%20and%20production."
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline"
            style={{
              padding: '11px 20px',
              fontSize: '13.5px',
              fontWeight: 700,
              color: '#ffffff',
              borderColor: 'rgba(255, 255, 255, 0.3)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span>💬</span>
            <span>Discuss on WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Global Sample Order Modal */}
      <SampleOrderModal
        isOpen={sampleModalOpen}
        onClose={() => setSampleModalOpen(false)}
        product={activeSampleProduct}
      />

      {/* Global B2B Line Sheet Download Modal */}
      <DownloadCatalogModal
        isOpen={catalogModalOpen}
        onClose={() => setCatalogModalOpen(false)}
      />
    </div>
  );
}
