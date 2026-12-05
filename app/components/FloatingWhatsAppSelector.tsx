"use client";

import React, { useState, useEffect, useRef } from 'react';
import { WhatsAppIcon, ArrowRightIcon } from './AdminIcons';

interface CategoryOption {
  id: string;
  label: string;
  icon: string;
  spec: string;
}

const CATEGORIES: CategoryOption[] = [
  { id: 'hoodies', label: 'Heavyweight Hoodies', icon: 'ðŸ§¥', spec: '450â€“500 GSM French Terry' },
  { id: 'activewear', label: 'Gym & Activewear', icon: 'ðŸƒ', spec: '4-Way Stretch Interlock' },
  { id: 'boxing', label: 'Boxing & Fight Gear', icon: 'ðŸ¥Š', spec: 'Cowhide Leather & IMF Foam' },
  { id: 'tracksuits', label: 'Custom Tracksuits', icon: 'ðŸ¥‹', spec: 'Poly-Tricot & Micro-Taslan' },
  { id: 'denim', label: 'Custom Denim & Jeans', icon: 'ðŸ‘–', spec: '12â€“14oz Raw Selvedge' },
  { id: 'other', label: 'Custom Tech Pack / Other', icon: 'ðŸ“‹', spec: 'Full Cut & Sew OEM' },
];

const ORDER_TIERS = [
  { id: 'sample', label: 'Prototype Sample', range: '1â€“5 pcs', desc: 'Pre-production tech review', leadTime: 'âš¡ 7â€“10 Days Sample' },
  { id: 'starter', label: 'Brand Starter Run', range: '50â€“100 pcs', desc: 'Low MOQ private label', leadTime: 'âš¡ 14â€“18 Days Batch' },
  { id: 'bulk', label: 'Bulk Commercial', range: '200â€“500+ pcs', desc: 'Best FOB factory rate', leadTime: 'âš¡ 20â€“25 Days Bulk' },
];

const CUSTOMIZATIONS = [
  '3D Puff Screen Print',
  'Damask Woven Neck Labels',
  'Frosted EVA Polybags',
  '3D Silicone Transfer',
  'Chenille / Embroidery',
  'Custom Metal Aglets',
];

const COUNTRIES = [
  { code: 'US', name: 'United States' },
  { code: 'UK', name: 'United Kingdom' },
  { code: 'CA', name: 'Canada' },
  { code: 'AU', name: 'Australia' },
  { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'IT', name: 'Italy' },
  { code: 'ES', name: 'Spain' },
  { code: 'ZA', name: 'South Africa' },
  { code: 'AE', name: 'United Arab Emirates' },
  { code: 'SA', name: 'Saudi Arabia' },
  { code: 'NZ', name: 'New Zealand' },
  { code: 'SE', name: 'Sweden' },
  { code: 'OTHER', name: 'Worldwide / Other' },
];

function CountryFlag({ code }: { code: string }) {
  switch (code) {
    case 'US':
      return (
        <svg width="18" height="12" viewBox="0 0 18 12" style={{ borderRadius: '2px', flexShrink: 0, boxShadow: '0 0 2px rgba(0,0,0,0.5)' }}>
          <rect width="18" height="12" fill="#B22234" />
          <rect y="1.2" width="18" height="1" fill="#fff" />
          <rect y="3.4" width="18" height="1" fill="#fff" />
          <rect y="5.6" width="18" height="1" fill="#fff" />
          <rect y="7.8" width="18" height="1" fill="#fff" />
          <rect y="10" width="18" height="1" fill="#fff" />
          <rect width="8" height="6.6" fill="#3C3B6E" />
        </svg>
      );
    case 'UK':
      return (
        <svg width="18" height="12" viewBox="0 0 18 12" style={{ borderRadius: '2px', flexShrink: 0, boxShadow: '0 0 2px rgba(0,0,0,0.5)' }}>
          <rect width="18" height="12" fill="#012169" />
          <path d="M0,0 L18,12 M18,0 L0,12" stroke="#fff" strokeWidth="2.4" />
          <path d="M0,0 L18,12 M18,0 L0,12" stroke="#C8102E" strokeWidth="1.2" />
          <path d="M9,0 V12 M0,6 H18" stroke="#fff" strokeWidth="3.2" />
          <path d="M9,0 V12 M0,6 H18" stroke="#C8102E" strokeWidth="1.8" />
        </svg>
      );
    case 'CA':
      return (
        <svg width="18" height="12" viewBox="0 0 18 12" style={{ borderRadius: '2px', flexShrink: 0, boxShadow: '0 0 2px rgba(0,0,0,0.5)' }}>
          <rect width="18" height="12" fill="#D80621" />
          <rect x="4.5" width="9" height="12" fill="#ffffff" />
          <path d="M9 3 L9.8 5.2 L11 4.8 L10.5 6.2 L12 6.5 L10.2 7.5 L10.8 9 L9 8 L7.2 9 L7.8 7.5 L6 6.5 L7.5 6.2 L7 4.8 L8.2 5.2 Z" fill="#D80621" />
        </svg>
      );
    case 'AU':
      return (
        <svg width="18" height="12" viewBox="0 0 18 12" style={{ borderRadius: '2px', flexShrink: 0, boxShadow: '0 0 2px rgba(0,0,0,0.5)' }}>
          <rect width="18" height="12" fill="#00008B" />
          <path d="M0,0 L9,6 M9,0 L0,6" stroke="#fff" strokeWidth="1.2" />
          <path d="M0,0 L9,6 M9,0 L0,6" stroke="#CC0000" strokeWidth="0.6" />
          <path d="M4.5,0 V6 M0,3 H9" stroke="#fff" strokeWidth="1.6" />
          <path d="M4.5,0 V6 M0,3 H9" stroke="#CC0000" strokeWidth="0.9" />
          <circle cx="13.5" cy="3.5" r="0.7" fill="#fff" />
          <circle cx="15.5" cy="7" r="0.7" fill="#fff" />
          <circle cx="12" cy="7.5" r="0.7" fill="#fff" />
          <circle cx="14" cy="9.5" r="0.7" fill="#fff" />
        </svg>
      );
    case 'DE':
      return (
        <svg width="18" height="12" viewBox="0 0 18 12" style={{ borderRadius: '2px', flexShrink: 0, boxShadow: '0 0 2px rgba(0,0,0,0.5)' }}>
          <rect width="18" height="4" fill="#000000" />
          <rect y="4" width="18" height="4" fill="#DD0000" />
          <rect y="8" width="18" height="4" fill="#FFCE00" />
        </svg>
      );
    case 'FR':
      return (
        <svg width="18" height="12" viewBox="0 0 18 12" style={{ borderRadius: '2px', flexShrink: 0, boxShadow: '0 0 2px rgba(0,0,0,0.5)' }}>
          <rect width="6" height="12" fill="#002395" />
          <rect x="6" width="6" height="12" fill="#ffffff" />
          <rect x="12" width="6" height="12" fill="#ED2939" />
        </svg>
      );
    case 'NL':
      return (
        <svg width="18" height="12" viewBox="0 0 18 12" style={{ borderRadius: '2px', flexShrink: 0, boxShadow: '0 0 2px rgba(0,0,0,0.5)' }}>
          <rect width="18" height="4" fill="#AE1C28" />
          <rect y="4" width="18" height="4" fill="#ffffff" />
          <rect y="8" width="18" height="4" fill="#21468B" />
        </svg>
      );
    case 'IT':
      return (
        <svg width="18" height="12" viewBox="0 0 18 12" style={{ borderRadius: '2px', flexShrink: 0, boxShadow: '0 0 2px rgba(0,0,0,0.5)' }}>
          <rect width="6" height="12" fill="#009246" />
          <rect x="6" width="6" height="12" fill="#ffffff" />
          <rect x="12" width="6" height="12" fill="#CE2B37" />
        </svg>
      );
    case 'ES':
      return (
        <svg width="18" height="12" viewBox="0 0 18 12" style={{ borderRadius: '2px', flexShrink: 0, boxShadow: '0 0 2px rgba(0,0,0,0.5)' }}>
          <rect width="18" height="3" fill="#AA151B" />
          <rect y="3" width="18" height="6" fill="#F1BF00" />
          <rect y="9" width="18" height="3" fill="#AA151B" />
          <rect x="3.5" y="4.5" width="2" height="3" fill="#AA151B" rx="0.5" />
        </svg>
      );
    case 'ZA':
      return (
        <svg width="18" height="12" viewBox="0 0 18 12" style={{ borderRadius: '2px', flexShrink: 0, boxShadow: '0 0 2px rgba(0,0,0,0.5)' }}>
          <rect width="18" height="6" fill="#E03C31" />
          <rect y="6" width="18" height="6" fill="#001489" />
          <path d="M0,0 L9,6 L0,12 Z" fill="#000000" />
          <path d="M0,0 L9,6 L18,6 M0,12 L9,6" stroke="#007749" strokeWidth="2.5" fill="none" />
          <path d="M0,0 L7.5,6 L0,12" stroke="#FFB81C" strokeWidth="1" fill="none" />
          <path d="M9,5 H18 M9,7 H18" stroke="#ffffff" strokeWidth="0.8" />
        </svg>
      );
    case 'AE':
      return (
        <svg width="18" height="12" viewBox="0 0 18 12" style={{ borderRadius: '2px', flexShrink: 0, boxShadow: '0 0 2px rgba(0,0,0,0.5)' }}>
          <rect x="4.5" width="13.5" height="4" fill="#00732F" />
          <rect x="4.5" y="4" width="13.5" height="4" fill="#ffffff" />
          <rect x="4.5" y="8" width="13.5" height="4" fill="#000000" />
          <rect width="4.5" height="12" fill="#FF0000" />
        </svg>
      );
    case 'SA':
      return (
        <svg width="18" height="12" viewBox="0 0 18 12" style={{ borderRadius: '2px', flexShrink: 0, boxShadow: '0 0 2px rgba(0,0,0,0.5)' }}>
          <rect width="18" height="12" fill="#006C35" />
          <path d="M4 6.5 H14 M7 5 L11 5" stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round" />
        </svg>
      );
    case 'NZ':
      return (
        <svg width="18" height="12" viewBox="0 0 18 12" style={{ borderRadius: '2px', flexShrink: 0, boxShadow: '0 0 2px rgba(0,0,0,0.5)' }}>
          <rect width="18" height="12" fill="#00247D" />
          <path d="M0,0 L9,6 M9,0 L0,6" stroke="#fff" strokeWidth="1.2" />
          <path d="M0,0 L9,6 M9,0 L0,6" stroke="#CC0000" strokeWidth="0.6" />
          <path d="M4.5,0 V6 M0,3 H9" stroke="#fff" strokeWidth="1.6" />
          <path d="M4.5,0 V6 M0,3 H9" stroke="#CC0000" strokeWidth="0.9" />
          <circle cx="14" cy="3.5" r="0.75" fill="#CC0000" stroke="#fff" strokeWidth="0.3" />
          <circle cx="16" cy="7" r="0.75" fill="#CC0000" stroke="#fff" strokeWidth="0.3" />
          <circle cx="12" cy="7.5" r="0.75" fill="#CC0000" stroke="#fff" strokeWidth="0.3" />
          <circle cx="14" cy="9.5" r="0.75" fill="#CC0000" stroke="#fff" strokeWidth="0.3" />
        </svg>
      );
    case 'SE':
      return (
        <svg width="18" height="12" viewBox="0 0 18 12" style={{ borderRadius: '2px', flexShrink: 0, boxShadow: '0 0 2px rgba(0,0,0,0.5)' }}>
          <rect width="18" height="12" fill="#006AA7" />
          <rect x="5" width="2.4" height="12" fill="#FECC00" />
          <rect y="4.8" width="18" height="2.4" fill="#FECC00" />
        </svg>
      );
    default:
      return (
        <svg width="18" height="12" viewBox="0 0 18 12" style={{ borderRadius: '2px', flexShrink: 0, boxShadow: '0 0 2px rgba(0,0,0,0.5)' }}>
          <rect width="18" height="12" fill="#0f172a" />
          <circle cx="9" cy="6" r="4.5" fill="#0284c7" />
          <path d="M5.5 6 C6.5 5, 7.5 4, 9 4 C10 4, 11 5, 12.5 5 C11.5 7, 10 8, 9 8 C7.5 8, 6.5 7, 5.5 6 Z" fill="#22c55e" />
        </svg>
      );
  }
}

export default function FloatingWhatsAppSelector() {
  const [isOpen, setIsOpen] = useState(false);
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[0]);
  const [selectedTier, setSelectedTier] = useState(ORDER_TIERS[1]);
  const [selectedCustoms, setSelectedCustoms] = useState<string[]>([
    '3D Puff Screen Print',
    'Damask Woven Neck Labels',
  ]);
  const [selectedCountry, setSelectedCountry] = useState(COUNTRIES[0]);
  const [techPackNote, setTechPackNote] = useState('');

  const drawerRef = useRef<HTMLDivElement>(null);
  const countryRef = useRef<HTMLDivElement>(null);
  const initialScrollYRef = useRef<number>(0);

  useEffect(() => {
    if (!isOpen) return;

    initialScrollYRef.current = window.scrollY;

    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      // Close country dropdown if clicked outside of it
      if (countryRef.current && !countryRef.current.contains(target)) {
        setIsCountryOpen(false);
      }
      // Close the entire drawer if clicked outside of drawer
      if (drawerRef.current && !drawerRef.current.contains(target)) {
        setIsOpen(false);
        setIsCountryOpen(false);
      }
    };

    const handleWindowScroll = () => {
      // If user scrolls page outside by 200px or more, dismiss modal
      if (Math.abs(window.scrollY - initialScrollYRef.current) >= 200) {
        setIsOpen(false);
        setIsCountryOpen(false);
      }
    };

    // Small delay ensures the button click opening the modal doesn't immediately trigger close
    const timer = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside, { passive: true });
    }, 10);

    window.addEventListener('scroll', handleWindowScroll, { passive: true });

    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      window.removeEventListener('scroll', handleWindowScroll);
    };
  }, [isOpen]);

  const toggleCustomization = (custom: string) => {
    if (selectedCustoms.includes(custom)) {
      setSelectedCustoms(selectedCustoms.filter((c) => c !== custom));
    } else {
      setSelectedCustoms([...selectedCustoms, custom]);
    }
  };

  const handleLaunchWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();

    const customString =
      selectedCustoms.length > 0 ? selectedCustoms.join(', ') : 'Standard Finishing';

    const message = [
      `DIRECT FACTORY RFQ â€¢ BIN RASOOL ENTERPRISES`,
      ``,
      `Hello Production Desk, I would like an official factory quotation for custom manufacturing:`,
      ``,
      `â€¢ Product Silhouette: ${selectedCategory.label} (${selectedCategory.spec})`,
      `â€¢ Order Volume: ${selectedTier.label} [${selectedTier.range}]`,
      `â€¢ Custom Branding: ${customString}`,
      `â€¢ Destination Country: ${selectedCountry.name}`,
      techPackNote.trim() ? `â€¢ Specific Fabric / Fit Notes: ${techPackNote.trim()}` : null,
      ``,
      `Please provide bulk FOB/DDP export pricing, fabric availability and current sample lead time.`,
    ]
      .filter(Boolean)
      .join('\n');

    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/923133599241?text=${encoded}`, '_blank', 'noopener,noreferrer');
    setIsOpen(false);
  };

  return (
    <div className="wa-floating-container">
      {/* 1. Floating Action Pill Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Request Instant WhatsApp Factory Quote"
          className="wa-floating-btn"
        >
          {/* Circular WhatsApp Icon Badge with pulsing live online indicator */}
          <span className="wa-btn-badge">
            <WhatsAppIcon size={18} style={{ color: '#ffffff' }} />

            {/* Radar Pulse Live Dot on badge corner */}
            <span
              style={{
                position: 'absolute',
                top: '-2px',
                right: '-2px',
                width: '10px',
                height: '10px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: '50%',
                  background: '#00e599',
                  animation: 'waPulseRing 2s cubic-bezier(0, 0, 0.2, 1) infinite',
                }}
              />
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: '#00e599',
                  border: '1.5px solid #091216',
                  position: 'relative',
                  display: 'block',
                  boxShadow: '0 0 6px #00e599',
                }}
              />
            </span>
          </span>

          {/* Text Labels Stack */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              textAlign: 'left',
              gap: '1px',
            }}
          >
            <span className="wa-btn-kicker">
              Direct OEM Desk
            </span>
            <span className="wa-btn-title">
              24h Factory Quote
            </span>
          </div>

          {/* Micro arrow icon */}
          <span className="wa-btn-arrow">
            <ArrowRightIcon size={11} />
          </span>
        </button>
      )}

      {/* 2. Interactive Quick-Select WhatsApp Drawer Modal */}
      {isOpen && (
        <div
          ref={drawerRef}
          className="wa-floating-drawer"
          style={{
            background: 'rgba(11, 18, 22, 0.96)',
            borderRadius: '20px',
            width: 'min(410px, calc(100vw - 28px))',
            maxWidth: 'calc(100vw - 28px)',
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.75), 0 0 30px rgba(0, 229, 153, 0.15)',
            border: '1px solid rgba(0, 229, 153, 0.35)',
            overflow: 'hidden',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            color: '#ffffff',
            animation: 'fadeInUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
            zIndex: 10000,
          }}
        >
          {/* Header */}
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(37, 211, 102, 0.16) 0%, rgba(11, 18, 22, 0.9) 100%)',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              padding: '16px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 12px rgba(37, 211, 102, 0.4)',
                  flexShrink: 0,
                }}
              >
                <WhatsAppIcon size={20} style={{ color: '#fff' }} />
              </div>
              <div>
                <div style={{ fontSize: '14.5px', fontWeight: 600, color: '#ffffff', letterSpacing: '-0.01em' }}>
                  Bin Rasool Enterprises
                </div>
                <div style={{ fontSize: '11px', color: '#00e599', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 500 }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#00e599', boxShadow: '0 0 8px #00e599' }} />
                  Direct Production Desk &bull; Sialkot
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close Modal"
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#94a3b8',
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.color = '#ffffff';
                (e.currentTarget as HTMLElement).style.background = 'rgba(255, 255, 255, 0.15)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.color = '#94a3b8';
                (e.currentTarget as HTMLElement).style.background = 'rgba(255, 255, 255, 0.08)';
              }}
            >
              âœ•
            </button>
          </div>

          {/* Modal Body / Multi-Step Form */}
          <form
            onSubmit={handleLaunchWhatsApp}
            style={{
              padding: '18px 20px',
              maxHeight: 'min(520px, calc(82vh - 120px))',
              overflowY: 'auto',
              overflowX: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            {/* Step 1: Category Selector */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8' }}>
                  1. Select Garment Silhouette
                </span>
                <span style={{ fontSize: '10.5px', color: '#00e599', fontWeight: 500 }}>
                  {selectedCategory.spec}
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px' }}>
                {CATEGORIES.map((cat) => {
                  const isSelected = selectedCategory.id === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      style={{
                        background: isSelected ? 'rgba(0, 229, 153, 0.14)' : 'rgba(255, 255, 255, 0.03)',
                        border: isSelected ? '1px solid #00e599' : '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '10px',
                        padding: '8px 10px',
                        textAlign: 'left',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <span style={{ fontSize: '16px' }}>{cat.icon}</span>
                      <span
                        style={{
                          fontSize: '12px',
                          fontWeight: 500,
                          color: isSelected ? '#ffffff' : '#cbd5e1',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {cat.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Order Tier (MOQ Selector) */}
            <div>
              <div style={{ marginBottom: '8px' }}>
                <span style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8' }}>
                  2. Order Quantity Tier
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                {ORDER_TIERS.map((tier) => {
                  const isSelected = selectedTier.id === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setSelectedTier(tier)}
                      style={{
                        background: isSelected ? 'rgba(0, 229, 153, 0.14)' : 'rgba(255, 255, 255, 0.03)',
                        border: isSelected ? '1px solid #00e599' : '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '10px',
                        padding: '8px 6px',
                        textAlign: 'center',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div style={{ fontSize: '12px', fontWeight: 600, color: isSelected ? '#00e599' : '#ffffff' }}>
                        {tier.range}
                      </div>
                      <div style={{ fontSize: '9.5px', color: '#94a3b8', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {tier.label}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Customization Multi-Select Chips */}
            <div>
              <div style={{ marginBottom: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8' }}>
                  3. Required Customizations
                </span>
                <span style={{ fontSize: '10px', color: '#64748b' }}>Multi-select</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {CUSTOMIZATIONS.map((custom) => {
                  const isChecked = selectedCustoms.includes(custom);
                  return (
                    <button
                      key={custom}
                      type="button"
                      onClick={() => toggleCustomization(custom)}
                      style={{
                        background: isChecked ? 'rgba(0, 229, 153, 0.16)' : 'rgba(255, 255, 255, 0.03)',
                        border: isChecked ? '1px solid rgba(0, 229, 153, 0.45)' : '1px solid rgba(255, 255, 255, 0.08)',
                        color: isChecked ? '#00e599' : '#94a3b8',
                        fontSize: '11px',
                        fontWeight: 500,
                        padding: '5px 10px',
                        borderRadius: '9999px',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                      }}
                    >
                      <span>{isChecked ? 'âœ“' : '+'}</span>
                      <span>{custom}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 4: Destination Country & Specific Fit Note */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8', marginBottom: '6px' }}>
                  Destination Country
                </label>
                <div ref={countryRef} style={{ position: 'relative', width: '100%' }}>
                  <button
                    type="button"
                    onClick={() => setIsCountryOpen(!isCountryOpen)}
                    style={{
                      width: '100%',
                      height: '38px',
                      padding: '0 10px',
                      fontSize: '12px',
                      borderRadius: '8px',
                      border: isCountryOpen ? '1px solid #00e599' : '1px solid rgba(255, 255, 255, 0.12)',
                      background: '#091014',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      cursor: 'pointer',
                      boxSizing: 'border-box',
                      transition: 'border-color 0.15s ease',
                      outline: 'none',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                      <CountryFlag code={selectedCountry.code} />
                      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: 500, fontSize: '12px' }}>
                        {selectedCountry.name}
                      </span>
                    </div>
                    <svg
                      width="10"
                      height="6"
                      viewBox="0 0 10 6"
                      fill="none"
                      stroke="#94a3b8"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{
                        flexShrink: 0,
                        transform: isCountryOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease',
                      }}
                    >
                      <path d="M1 1L5 5L9 1" />
                    </svg>
                  </button>

                  {/* Custom Flag Dropdown Popover */}
                  {isCountryOpen && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 'calc(100% + 4px)',
                        left: 0,
                        right: 0,
                        background: '#0b1419',
                        border: '1px solid rgba(0, 229, 153, 0.35)',
                        borderRadius: '10px',
                        boxShadow: '0 12px 32px rgba(0, 0, 0, 0.85), 0 0 16px rgba(0, 229, 153, 0.15)',
                        maxHeight: '210px',
                        overflowY: 'auto',
                        zIndex: 70,
                        padding: '4px',
                      }}
                    >
                      {COUNTRIES.map((c) => {
                        const isSelected = selectedCountry.code === c.code;
                        return (
                          <button
                            key={c.code}
                            type="button"
                            onClick={() => {
                              setSelectedCountry(c);
                              setIsCountryOpen(false);
                            }}
                            style={{
                              width: '100%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '7px 10px',
                              borderRadius: '6px',
                              background: isSelected ? 'rgba(0, 229, 153, 0.12)' : 'transparent',
                              border: 'none',
                              color: isSelected ? '#00e599' : '#e2e8f0',
                              fontSize: '11.5px',
                              fontWeight: isSelected ? 600 : 450,
                              cursor: 'pointer',
                              textAlign: 'left',
                              transition: 'background 0.12s ease',
                            }}
                            onMouseEnter={(e) => {
                              if (!isSelected) {
                                (e.currentTarget as HTMLElement).style.background = 'rgba(255, 255, 255, 0.05)';
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (!isSelected) {
                                (e.currentTarget as HTMLElement).style.background = 'transparent';
                              }
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <CountryFlag code={c.code} />
                              <span>{c.name}</span>
                            </div>
                            {isSelected && <span style={{ color: '#00e599', fontSize: '11px', fontWeight: 700 }}>âœ“</span>}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8', marginBottom: '6px' }}>
                  Target Lead Time
                </label>
                <div
                  style={{
                    width: '100%',
                    height: '38px',
                    padding: '0 10px',
                    fontSize: '11.5px',
                    borderRadius: '8px',
                    border: '1px solid rgba(0, 229, 153, 0.25)',
                    background: 'rgba(0, 229, 153, 0.06)',
                    color: '#00e599',
                    fontWeight: 500,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxSizing: 'border-box',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {selectedTier.leadTime || 'âš¡ 14â€“18 Days Batch'}
                </div>
              </div>
            </div>

            {/* Step 5: Optional fit / fabric note */}
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8', marginBottom: '6px' }}>
                Specific Fabric Blend / Notes (Optional)
              </label>
              <input
                type="text"
                value={techPackNote}
                onChange={(e) => setTechPackNote(e.target.value)}
                placeholder="e.g. 480 GSM boxy cut, custom pantone dye, or tech pack link..."
                style={{
                  width: '100%',
                  height: '38px',
                  padding: '0 12px',
                  fontSize: '12px',
                  borderRadius: '8px',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  background: '#091014',
                  color: '#ffffff',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            {/* Live Generated Message Preview Box */}
            <div
              style={{
                background: 'rgba(0, 0, 0, 0.45)',
                border: '1px solid rgba(0, 229, 153, 0.18)',
                borderRadius: '12px',
                padding: '11px 14px',
                fontSize: '11.5px',
                lineHeight: 1.5,
              }}
            >
              <div style={{ color: '#00e599', fontWeight: 500, marginBottom: '5px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#00e599' }} />
                <span>Pre-Formatted WhatsApp RFQ:</span>
              </div>
              <div style={{ color: '#94a3b8', fontSize: '11.5px', fontWeight: 400 }}>
                &ldquo;RFQ for <span style={{ color: '#e2e8f0', fontWeight: 500 }}>{selectedCategory.label}</span> ({selectedTier.range}) &bull; Customization: <span style={{ color: '#e2e8f0', fontWeight: 500 }}>{selectedCustoms.slice(0, 2).join(', ')}{selectedCustoms.length > 2 ? ` +${selectedCustoms.length - 2}` : ''}</span> &bull; Delivery to <span style={{ color: '#e2e8f0', fontWeight: 500 }}>{selectedCountry.name}</span>&rdquo;
              </div>
            </div>

            {/* Launch Button */}
            <button
              type="submit"
              style={{
                width: 'fit-content',
                margin: '0 auto',
                background: 'linear-gradient(135deg, #25D366 0%, #059669 100%)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '9999px',
                padding: '9px 20px',
                fontWeight: 500,
                fontSize: '13px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 4px 14px rgba(37, 211, 102, 0.25)',
                transition: 'all 0.2s ease',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)';
                (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 18px rgba(37, 211, 102, 0.35)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
                (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 14px rgba(37, 211, 102, 0.25)';
              }}
            >
              <WhatsAppIcon size={16} style={{ color: '#fff', flexShrink: 0 }} />
              <span style={{ whiteSpace: 'nowrap' }}>
                Send RFQ via WhatsApp
              </span>
              <ArrowRightIcon size={12} style={{ flexShrink: 0 }} />
            </button>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                fontSize: '11px',
                color: '#64748b',
                whiteSpace: 'nowrap',
                fontWeight: 450,
              }}
            >
              <span>ðŸ”’ Direct Factory Line</span>
              <span style={{ opacity: 0.35 }}>&bull;</span>
              <span>âš¡ 5-Min Reply</span>
              <span style={{ opacity: 0.35 }}>&bull;</span>
              <span>Sialkot Export</span>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
