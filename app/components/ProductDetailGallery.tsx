"use client";

import { useState, useEffect, useCallback } from 'react';
import type { ProductImage } from '../lib/productDetailTypes';

interface ProductDetailGalleryProps {
  images: ProductImage[];
  moq: string;
}

export default function ProductDetailGallery({ images, moq }: ProductDetailGalleryProps) {
  const galleryImages = images.slice(0, 4);
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const current = galleryImages[activeIndex] || galleryImages[0];

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  }, [galleryImages.length]);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % galleryImages.length);
  }, [galleryImages.length]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft' && galleryImages.length > 1) handlePrev();
      if (e.key === 'ArrowRight' && galleryImages.length > 1) handleNext();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxOpen, galleryImages.length, handlePrev, handleNext]);

  if (!current) return null;

  return (
    <div className="pdp-gallery">
      {/* Main Image */}
      <button
        type="button"
        onClick={() => setLightboxOpen(true)}
        aria-label={`Open fullscreen preview for ${current.alt}`}
        style={{
          position: 'relative',
          display: 'block',
          width: '100%',
          aspectRatio: '1 / 1',
          padding: 0,
          borderRadius: '16px',
          overflow: 'hidden',
          background: '#f1f5f9',
          border: '1px solid #e2e8f0',
          boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)',
          cursor: 'zoom-in',
        }}
      >
        <img
          src={current.src}
          alt={current.alt}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
        <span
          style={{
            position: 'absolute',
            top: '14px',
            left: '14px',
            background: 'rgba(15, 23, 42, 0.88)',
            color: '#fbbf24',
            fontSize: '11.5px',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            padding: '6px 12px',
            borderRadius: '999px',
            border: '1px solid rgba(251, 191, 36, 0.35)',
          }}
        >
          MOQ {moq}
        </span>
        <span
          style={{
            position: 'absolute',
            bottom: '14px',
            right: '14px',
            background: 'rgba(15, 23, 42, 0.78)',
            color: '#ffffff',
            fontSize: '11.5px',
            fontWeight: 700,
            padding: '6px 11px',
            borderRadius: '999px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
          }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
            <line x1="11" y1="8" x2="11" y2="14" />
            <line x1="8" y1="11" x2="14" y2="11" />
          </svg>
          <span>Zoom</span>
        </span>
      </button>

      {current.caption && (
        <p style={{ margin: '10px 0 0', fontSize: '12.5px', color: '#64748b', textAlign: 'center' }}>
          {current.caption}
        </p>
      )}

      {/* Thumbnail Strip (supports up to 4 images) */}
      {galleryImages.length > 1 && (
        <div
          role="tablist"
          aria-label="Product gallery thumbnails"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: '10px',
            marginTop: '14px',
            maxWidth: '400px',
            marginLeft: 'auto',
            marginRight: 'auto',
          }}
        >
          {galleryImages.map((img, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={img.src}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveIndex(idx)}
                aria-label={`View image ${idx + 1}: ${img.alt}`}
                style={{
                  padding: 0,
                  borderRadius: '10px',
                  overflow: 'hidden',
                  border: isActive ? '2.5px solid var(--brand-orange, #f3a626)' : '1px solid #cbd5e1',
                  cursor: 'pointer',
                  background: '#f8fafc',
                  aspectRatio: '1 / 1',
                  opacity: isActive ? 1 : 0.7,
                  transition: 'opacity 0.15s ease, border-color 0.15s ease',
                }}
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${current.alt} fullscreen preview`}
          onClick={() => setLightboxOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(2, 6, 23, 0.92)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
          }}
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close lightbox"
            style={{
              position: 'absolute',
              top: '18px',
              right: '18px',
              width: '42px',
              height: '42px',
              borderRadius: '999px',
              border: '1px solid rgba(255,255,255,0.28)',
              background: 'rgba(15,23,42,0.75)',
              color: '#ffffff',
              fontSize: '22px',
              lineHeight: 1,
              cursor: 'pointer',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            &times;
          </button>

          {/* Counter */}
          {galleryImages.length > 1 && (
            <div
              style={{
                position: 'absolute',
                top: '24px',
                left: '24px',
                color: '#e2e8f0',
                fontSize: '13px',
                fontWeight: 700,
                background: 'rgba(15,23,42,0.75)',
                padding: '6px 12px',
                borderRadius: '999px',
                border: '1px solid rgba(255,255,255,0.18)',
              }}
            >
              {activeIndex + 1} / {galleryImages.length}
            </div>
          )}

          {/* Previous / Next Controls */}
          {galleryImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev();
                }}
                aria-label="Previous image"
                style={{
                  position: 'absolute',
                  left: '16px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '44px',
                  height: '44px',
                  borderRadius: '999px',
                  border: '1px solid rgba(255,255,255,0.25)',
                  background: 'rgba(15,23,42,0.78)',
                  color: '#ffffff',
                  fontSize: '22px',
                  cursor: 'pointer',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                &#8249;
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                aria-label="Next image"
                style={{
                  position: 'absolute',
                  right: '16px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '44px',
                  height: '44px',
                  borderRadius: '999px',
                  border: '1px solid rgba(255,255,255,0.25)',
                  background: 'rgba(15,23,42,0.78)',
                  color: '#ffffff',
                  fontSize: '22px',
                  cursor: 'pointer',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                &#8250;
              </button>
            </>
          )}

          {/* Lightbox Image */}
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: 'min(92vw, 880px)',
              maxHeight: '80vh',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <img
              src={current.src}
              alt={current.alt}
              style={{
                maxWidth: '100%',
                maxHeight: '72vh',
                borderRadius: '12px',
                objectFit: 'contain',
                background: '#ffffff',
                boxShadow: '0 24px 60px rgba(0, 0, 0, 0.5)',
              }}
            />
            {current.caption && (
              <p style={{ margin: 0, color: '#cbd5e1', fontSize: '13.5px', textAlign: 'center' }}>
                {current.caption}
              </p>
            )}
          </div>

          {/* Lightbox Thumbnails */}
          {galleryImages.length > 1 && (
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                display: 'flex',
                gap: '10px',
                marginTop: '18px',
                justifyContent: 'center',
              }}
            >
              {galleryImages.map((img, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={img.src}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Select preview ${idx + 1}`}
                    style={{
                      width: '56px',
                      height: '56px',
                      padding: 0,
                      borderRadius: '8px',
                      overflow: 'hidden',
                      border: isActive ? '2px solid #fbbf24' : '1px solid rgba(255,255,255,0.28)',
                      opacity: isActive ? 1 : 0.65,
                      cursor: 'pointer',
                      background: '#0f172a',
                    }}
                  >
                    <img
                      src={img.src}
                      alt={img.alt}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
