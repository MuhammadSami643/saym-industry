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
    image_url: '/images/site/hero-slide-factory-craft.webp',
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
    title: "Sportswear & Sublimated Teamwear",
    subtitle: "Professional digital sublimation match kits, soccer jerseys and club uniforms",
    image_url: '/images/categories/custom-sportswear-craftsmanship.jpg',
    alt: 'Custom sublimated teamwear and soccer uniform manufacturing'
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
  const [mounted, setMounted] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (activeSlides.length <= 1) return;
    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeSlides.length);
    }, 5500);
  }, [activeSlides.length]);

  useEffect(() => {
    setMounted(true);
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
      <div className="home-hero-slides" aria-hidden="true">
        {activeSlides.map((slide, idx) => {
          // On SSR and initial paint, only load slide 0 to prevent blocking mobile bandwidth
          const shouldLoad = idx === 0 || mounted;
          const bgUrl = slide.image_url;
          return (
            <div
              key={slide.id || slide.image_url || idx}
              className={`home-hero-slide ${idx === currentIndex ? 'is-active' : ''}`}
              style={{ backgroundImage: shouldLoad ? `url('${bgUrl}')` : 'none' }}
            >
              {idx === 0 && (
                <img
                  src={bgUrl}
                  alt={slide.alt || "Private label activewear manufacturing facility Sialkot"}
                  fetchPriority="high"
                  decoding="async"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    zIndex: 0,
                    pointerEvents: 'none',
                  }}
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="container" style={{ position: 'relative', zIndex: 3 }}>
        <div className="home-hero-content">
          <span className="home-kicker">Private label manufacturing in Sialkot, Pakistan</span>
          <h1>Private Label Activewear Manufacturer for Custom Fitness and Gym Wear</h1>
          <p className="home-hero-copy">
            Build premium custom activewear with a low MOQ private label manufacturer in Sialkot, Pakistan. We help startups and growing fitness brands with sampling, custom branding, performance fabrics and worldwide shipping.
          </p>
          <div className="home-hero-actions">
            <Link href="/contact-us" className="btn btn-primary">
              Request a Manufacturing Quote
            </Link>
            <Link href="/manufacturing-process" className="btn btn-outline">
              View Manufacturing Capabilities
            </Link>
          </div>
          <p className="hero-cta-microcopy">
            Get practical MOQ guidance, sampling support and a production plan matched to your first or next collection.
          </p>
          <ul className="home-hero-points" aria-label="Key manufacturing benefits">
            <li>Typical MOQ from 50 pieces</li>
            <li>Samples before bulk production</li>
            <li>Custom labels and packaging</li>
            <li>Worldwide shipping support</li>
          </ul>
        </div>

        {/* Interactive Slide Indicators & Live Category Ticker */}
        {activeSlides.length > 1 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              marginTop: '32px',
              paddingTop: '20px',
              borderTop: '1px solid rgba(255, 255, 255, 0.12)',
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
