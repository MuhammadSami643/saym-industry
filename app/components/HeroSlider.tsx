"use client";

import { useEffect, useState, useRef, useCallback } from 'react';
import Link from 'next/link';

export interface SlideItem {
  id?: string;
  image_url: string;
  title?: string;
  subtitle?: string;
  alt?: string;
}

const DEFAULT_SLIDES: SlideItem[] = [
  {
    id: "slide-1",
    title: "Sialkot Export Factory Floor",
    subtitle: "State-of-the-art garment manufacturing facility in Sialkot, Pakistan",
    image_url: '/images/site/hero-slide-factory-craft-wide.webp',
    alt: 'Private label activewear manufacturing facility Sialkot'
  },
  {
    id: "slide-2",
    title: "Pro Boxing Gloves & Fight Gear",
    subtitle: "A-grade cowhide leather gloves, combat fight kits and championship fight equipment",
    image_url: '/images/categories/custom-boxing-gear-craftsmanship.jpg',
    alt: 'Custom boxing gear and combat fight equipment manufacturing Sialkot'
  },
  {
    id: "slide-3",
    title: "Heavyweight Hoodies & Streetwear",
    subtitle: "450–500 GSM luxury French terry, custom oversized silhouettes and streetwear drops",
    image_url: '/images/categories/custom-hoodies-craftsmanship.jpg',
    alt: 'Custom streetwear and heavyweight fleece hoodies manufacturer'
  },
  {
    id: "slide-4",
    title: "Athletic Tracksuits & Teamwear",
    subtitle: "Technical athletic tracksuits, club warmups and performance team training sets",
    image_url: '/images/categories/custom-tracksuits-craftsmanship.jpg',
    alt: 'Custom tracksuits and teamwear athletic apparel manufacturing Sialkot'
  },
  {
    id: "slide-5",
    title: "Turnkey Private Label Trims & Packaging",
    subtitle: "50D woven neck labels, 600 GSM foil hangtags, frosted EVA polybags from 50 pcs MOQ",
    image_url: '/images/categories/custom-private-label-trims-craftsmanship.jpg',
    alt: 'Private label trims, woven labels, hang tags and custom frosted polybags'
  },
  {
    id: "slide-6",
    title: "Custom Denim & Selvedge Jeans",
    subtitle: "14.5 oz raw selvedge, vintage enzyme washes, carpenter denim and custom hardware",
    image_url: '/images/categories/custom-denim-jeans-craftsmanship.jpg',
    alt: 'Custom jeans and selvedge denim manufacturing Sialkot'
  }
];

interface HeroSliderProps {
  slides?: SlideItem[];
}

export default function HeroSlider({ slides }: HeroSliderProps) {
  const activeSlides = slides && slides.length > 0 ? slides : DEFAULT_SLIDES;
  const [currentIndex, setCurrentIndex] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (activeSlides.length <= 1) return;
    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeSlides.length);
    }, 6000);
  }, [activeSlides.length]);

  useEffect(() => {
    startTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [startTimer]);

  const handleDotClick = (idx: number) => {
    setCurrentIndex(idx);
    startTimer();
  };

  return (
    <section className="home-hero" aria-label="Private label activewear manufacturing">
      {/* Background Slides with direct <img> rendering for 100% bulletproof cross-fade */}
      <div className="home-hero-slides" aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', zIndex: 1 }}>
        {activeSlides.map((slide, idx) => {
          const isActive = idx === currentIndex;
          // Only render slide 0 initially so the other 6 slides don't compete for bandwidth on LCP
          if (idx !== 0 && !isActive) return null;
          return (
            <div
              key={slide.id || slide.image_url || idx}
              style={{
                position: 'absolute',
                inset: 0,
                opacity: isActive ? 1 : 0,
                zIndex: isActive ? 1 : 0,
                transition: 'opacity 2.5s cubic-bezier(0.16, 1, 0.3, 1)',
                pointerEvents: 'none',
              }}
            >
              <img
                src={slide.image_url}
                alt={slide.alt || slide.title || "Bin Rasool Enterprises"}
                width={1920}
                height={1080}
                loading={idx === 0 ? "eager" : "lazy"}
                fetchPriority={idx === 0 ? "high" : "low"}
                decoding="async"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: '85% center',
                }}
              />
            </div>
          );
        })}
        {/* Subtle left-side gradient layer for crisp hero text readability */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 2,
            pointerEvents: 'none',
            background: 'linear-gradient(90deg, rgba(9, 13, 22, 0.25) 0%, rgba(9, 13, 22, 0.08) 22%, rgba(9, 13, 22, 0) 38%)',
          }}
        />
      </div>

      <div className="container" style={{ position: 'relative', zIndex: 3 }}>
        <div className="home-hero-content">
          <span className="home-kicker">Private label manufacturing in Sialkot, Pakistan</span>
          <h1 style={{ fontSize: 'clamp(2.75rem, 4.6vw, 4.1rem)', lineHeight: 1.12 }}>Private Label Activewear Manufacturer for Custom Fitness and Gym Wear</h1>
          <div className="home-hero-actions" style={{ marginTop: '24px' }}>
            <Link href="/contact-us" className="btn btn-primary" style={{ minHeight: '42px', padding: '10px 20px', fontSize: '14px' }}>
              Request a Manufacturing Quote
            </Link>
            <Link href="/manufacturing-process" className="btn btn-outline" style={{ minHeight: '42px', padding: '10px 20px', fontSize: '14px' }}>
              View Manufacturing Capabilities
            </Link>
          </div>
          <p className="hero-cta-microcopy">
            Get practical MOQ guidance, sampling support and a production plan matched to your first or next collection.
          </p>
          <ul
            className="home-hero-points"
            aria-label="Key manufacturing benefits"
            style={{
              fontWeight: 400,
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, max-content))',
              gap: '10px 48px',
            }}
          >
            <li>Typical MOQ from 50 pieces</li>
            <li>Samples before bulk production</li>
            <li>Custom labels and packaging</li>
            <li>Worldwide shipping support</li>
          </ul>
        </div>

        {/* Interactive Slide Indicators & Live Category Ticker */}
        {activeSlides.length > 1 && (
          <div
            className="home-hero-indicators"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              marginTop: '32px',
              paddingTop: '20px',
              }}
          >
            {/* Live Category Pill */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'rgba(15, 23, 42, 0.75)',
                backdropFilter: 'blur(8px)',
                padding: '6px 14px',
                borderRadius: '30px',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                color: '#f8fafc',
                fontSize: '13px',
                fontWeight: 600,
                letterSpacing: '0.3px',
              }}
            >
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: 'var(--brand-orange, #f3a626)',
                  boxShadow: '0 0 8px var(--brand-orange, #f3a626)',
                  display: 'inline-block',
                }}
              />
              <span>
                {activeSlides[currentIndex]?.title || `Showcase 0${currentIndex + 1}`}
              </span>
            </div>

            {/* Slide Navigation Dots */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
              role="tablist"
              aria-label="Hero showcase slides"
            >
              {activeSlides.map((slide, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleDotClick(idx)}
                  aria-label={`Go to slide ${idx + 1}: ${slide.title || 'Slide'}`}
                  aria-selected={idx === currentIndex}
                  role="tab"
                  style={{
                    width: idx === currentIndex ? '32px' : '10px',
                    height: '10px',
                    borderRadius: '5px',
                    background: idx === currentIndex ? 'var(--brand-orange, #f3a626)' : 'rgba(255, 255, 255, 0.35)',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    transition: 'all 0.35s ease',
                    outline: 'none',
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
