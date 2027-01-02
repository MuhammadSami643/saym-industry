"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import LogoutButton from '../components/LogoutButton';
import {
  ExternalLinkIcon,
  PlusIcon,
  DashboardIcon,
  MailInboxIcon,
  RadarIcon,
  ChartBarIcon,
  CogIcon,
  UsersIcon,
  PackageIcon,
  NewspaperIcon,
  PhotoIcon,
  ChatBubbleIcon,
  PaperAirplaneIcon,
  SearchIcon,
  SparklesIcon,
  BellIcon,
} from '@/app/components/AdminIcons';
import BrandLogo from '@/app/components/BrandLogo';
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [currentDateTime, setCurrentDateTime] = useState('• WED 14 NOV • 17:30 PKT');
  const [newInquiriesCount, setNewInquiriesCount] = useState<number>(0);
  const [activeProductionCount, setActiveProductionCount] = useState<number>(0);
  const [floorStats, setFloorStats] = useState({
    samplingRush: 0,
    activeCutting: 0,
    stitchingLines: 0,
    dhlClearance: 0,
  });

  const fetchLiveMetrics = () => {
    // 1. Fetch exact live new inquiries count via lightweight HEAD count endpoint
    fetch('/api/admin/metrics', { cache: 'no-store' })
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (data && typeof data.newInquiries === 'number') {
          setNewInquiriesCount(data.newInquiries);
        }
      })
      .catch(() => { });

    // 2. Fetch live production orders & floor stats
    fetch('/api/orders', { cache: 'no-store' })
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (data && data.orders) {
          const orders = Object.values(data.orders) as any[];
          let sampling = 0;
          let cutting = 0;
          let stitching = 0;
          let clearance = 0;
          let active = 0;
          orders.forEach(o => {
            const stage = (o.overallStatus || o.currentStage || o.stage || '').toLowerCase();
            const type = (o.type || '').toLowerCase();
            if (!o.closed && !stage.includes('dispatched') && !stage.includes('delivered')) {
              active++;
            }
            if (o.closed) return;
            if (type.includes('sample') || stage.includes('tech pack') || stage.includes('sample')) sampling++;
            if (stage.includes('cutting')) cutting++;
            if (stage.includes('stitching')) stitching++;
            if (stage.includes('dispatch') || stage.includes('dhl') || stage.includes('packaging')) clearance++;
          });
          setActiveProductionCount(active);
          setFloorStats({
            samplingRush: sampling,
            activeCutting: cutting,
            stitchingLines: stitching,
            dhlClearance: clearance,
          });
        }
      })
      .catch(() => { });
  };

  useEffect(() => {
    if (pathname === '/admin/login') return;
    fetchLiveMetrics();
    const onUpdate = () => fetchLiveMetrics();
    window.addEventListener('inquiries-updated', onUpdate);
    window.addEventListener('orders-updated', onUpdate);
    return () => {
      window.removeEventListener('inquiries-updated', onUpdate);
      window.removeEventListener('orders-updated', onUpdate);
    };
  }, [pathname]);

  useEffect(() => {
    if (pathname === '/admin/login') return;
    const updateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Karachi',
        hour12: false,
      };
      const formatted = now.toLocaleDateString('en-GB', options).toUpperCase();
      setCurrentDateTime(`• ${formatted} PKT`);
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, [pathname]);

  // 1. If on /admin/login, render ONLY the standalone login page (NO sidebar, NO topbar)
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  const isActive = (route: string) => {
    if (route === '/admin') {
      return pathname === '/admin';
    }
    return pathname.startsWith(route);
  };

  const navItemClass = (route: string) => {
    const active = isActive(route);
    return {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '9px 14px',
      borderRadius: '12px',
      fontSize: '13px',
      fontWeight: active ? 700 : 500,
      color: active ? '#ffffff' : '#94a3b8',
      background: active ? 'rgba(52, 211, 153, 0.12)' : 'transparent',
      border: active ? '1px solid rgba(52, 211, 153, 0.28)' : '1px solid transparent',
      textDecoration: 'none',
      transition: 'all 0.18s ease',
      boxShadow: active ? '0 0 12px rgba(52, 211, 153, 0.1)' : 'none',
    };
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        height: '100vh',
        width: '100vw',
        display: 'flex',
        overflow: 'hidden',
        background: 'radial-gradient(ellipse 90% 60% at 50% -20%, rgba(0, 229, 153, 0.12), transparent 70%), radial-gradient(circle at 10% 40%, rgba(56, 189, 248, 0.07), transparent 45%), radial-gradient(circle at 90% 80%, rgba(0, 229, 153, 0.08), transparent 50%), #070b0d',
        color: '#e2e8f0',
        fontFamily: 'inherit',
        zIndex: 99999,
      }}
    >
      <style jsx global>{`
        /* Global ultra-minimal dark obsidian scrollbar */
        * {
          scrollbar-width: thin;
          scrollbar-color: rgba(255, 255, 255, 0.15) transparent;
        }
        ::-webkit-scrollbar {
          width: 5px;
          height: 5px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.14);
          border-radius: 9999px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: #00e599;
        }

        /* ==========================================================================
           GLASSMORPHISM ADMIN SYSTEM ARCHITECTURE
           ========================================================================== */
        div[style*="background: #11171a"],
        div[style*="background:#11171a"],
        .kpi-card,
        .neon-card,
        .glass-card,
        .admin-card {
          background: rgba(14, 21, 26, 0.65) !important;
          backdrop-filter: blur(20px) !important;
          -webkit-backdrop-filter: blur(20px) !important;
          border: 1px solid rgba(255, 255, 255, 0.08) !important;
          border-top: 1px solid rgba(255, 255, 255, 0.16) !important;
          border-radius: 16px !important;
          box-shadow: 0 12px 36px rgba(0, 0, 0, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
        }

        .kpi-card:hover,
        .neon-card:hover,
        .glass-card:hover,
        .admin-card:hover {
          background: rgba(18, 28, 34, 0.8) !important;
          border-color: rgba(52, 211, 153, 0.32) !important;
          border-top: 1px solid rgba(52, 211, 153, 0.6) !important;
          box-shadow: 0 16px 44px rgba(0, 0, 0, 0.48), 0 0 20px rgba(52, 211, 153, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.15) !important;
        }

        /* Glass table headers and rows */
        table thead tr {
          background: rgba(13, 20, 25, 0.85) !important;
          backdrop-filter: blur(14px) !important;
          -webkit-backdrop-filter: blur(14px) !important;
        }
        table {
          border-radius: 14px;
          overflow: hidden;
        }

        /* Glass modals */
        div[style*="background: #11171a"][style*="maxWidth"],
        div[style*="background: #11171a"][style*="max-width"] {
          background: rgba(14, 21, 26, 0.88) !important;
          backdrop-filter: blur(24px) !important;
          -webkit-backdrop-filter: blur(24px) !important;
          border-radius: 20px !important;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.7), 0 0 30px rgba(52, 211, 153, 0.15) !important;
        }

        /* Glass search and filter bars */
        div[style*="background: #090d0f"],
        div[style*="background:#090d0f"],
        input[style*="background: #090d0f"],
        select[style*="background: #090d0f"],
        textarea[style*="background: #090d0f"] {
          background: rgba(255, 255, 255, 0.04) !important;
          backdrop-filter: blur(10px) !important;
          -webkit-backdrop-filter: blur(10px) !important;
          border: 1px solid rgba(255, 255, 255, 0.09) !important;
          border-radius: 10px !important;
        }

        /* Crisp custom light chevron for dark admin selects */
        select:not([style*="appearance"]) {
          color-scheme: dark;
          appearance: none;
          -webkit-appearance: none;
          -moz-appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") !important;
          background-repeat: no-repeat !important;
          background-position: calc(100% - 12px) center !important;
          background-size: 14px 14px !important;
          padding-right: 36px !important;
          cursor: pointer;
        }
        select option {
          background: #0f172a;
          color: #f8fafc;
        }

        /* Clean dark number & date inputs (hide ugly white browser spinner box) */
        input[type="number"],
        input[type="date"] {
          color-scheme: dark;
        }
        input[type="number"]::-webkit-outer-spin-button,
        input[type="number"]::-webkit-inner-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        input[type="number"] {
          -moz-appearance: textfield;
          appearance: textfield;
        }

        @keyframes toastProgressShrink {
          from { width: 100%; }
          to { width: 0%; }
        }

        /* Glass pills and badges */
        .tag-pill {
          backdrop-filter: blur(8px) !important;
          -webkit-backdrop-filter: blur(8px) !important;
          border-radius: 9999px !important;
        }
      `}</style>

      {/* 2. 100% FIXED STICKY SIDEBAR (Glassmorphic Dark Obsidian) */}
      <aside
        style={{
          width: '264px',
          height: '100%',
          background: 'rgba(11, 17, 21, 0.72)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          color: '#ffffff',
          display: 'flex',
          flexDirection: 'column',
          borderRight: '1px solid rgba(255, 255, 255, 0.08)',
          flexShrink: 0,
          overflow: 'hidden',
          position: 'relative',
          boxShadow: '4px 0 24px rgba(0, 0, 0, 0.3)',
        }}
      >
        {/* Brand Header (Sticky & Scrollbar-free) */}
        <div
          style={{
            height: '64px',
            boxSizing: 'border-box',
            padding: '0 16px',
            display: 'flex',
            alignItems: 'center',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            flexShrink: 0,
            background: 'rgba(11, 17, 21, 0.85)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            position: 'sticky',
            top: 0,
            zIndex: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%' }}>
            <BrandLogo size={32} theme="dark" />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: '14px', fontWeight: 800, color: '#fff', letterSpacing: '-0.01em', lineHeight: 1.2 }}>
                Bin Rasool
              </div>
              <div style={{ fontSize: '11px', color: '#00e599', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                Director Command &bull; HQ
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs (Scrollable body below header) */}
        <nav
          style={{
            padding: '16px 12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
            flex: 1,
            overflowY: 'auto',
            minHeight: 0,
          }}
        >
          <div style={{ fontSize: '10.5px', textTransform: 'uppercase', color: '#94a3b8', fontWeight: 800, padding: '4px 8px', letterSpacing: '0.08em' }}>
            OPERATIONS COMMAND
          </div>

          <Link href="/admin" style={navItemClass('/admin')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ width: '20px', height: '20px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: isActive('/admin') ? '#00e599' : '#94a3b8' }}>
                <DashboardIcon size={16} />
              </span>
              <span>Overview</span>
            </span>
          </Link>

          <Link href="/admin/inquiries" style={navItemClass('/admin/inquiries')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ position: 'relative', width: '20px', height: '20px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: isActive('/admin/inquiries') ? '#00e599' : '#94a3b8' }}>
                <MailInboxIcon size={16} />
                {newInquiriesCount > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '-6px',
                      right: '-7px',
                      minWidth: '16px',
                      height: '16px',
                      padding: '0 4px',
                      borderRadius: '9999px',
                      background: '#ef4444',
                      color: '#ffffff',
                      fontSize: '10px',
                      fontWeight: 800,
                      lineHeight: '16px',
                      textAlign: 'center',
                      boxShadow: '0 0 0 2px #0b1116',
                    }}
                  >
                    {newInquiriesCount}
                  </span>
                )}
              </span>
              <span>Inquiries &amp; RFQs</span>
            </span>
            {newInquiriesCount > 0 && (
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  background: 'rgba(0, 229, 153, 0.16)',
                  color: '#00e599',
                  border: '1px solid rgba(0, 229, 153, 0.35)',
                  padding: '1px 7px',
                  borderRadius: '9999px',
                  boxShadow: '0 0 10px rgba(0, 229, 153, 0.25)',
                }}
              >
                {newInquiriesCount}
              </span>
            )}
          </Link>

          <Link href="/admin/live-traffic" style={navItemClass('/admin/live-traffic')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ width: '20px', height: '20px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: isActive('/admin/live-traffic') ? '#00e599' : '#94a3b8' }}>
                <RadarIcon size={16} />
              </span>
              <span>Live Traffic Radar</span>
            </span>
          </Link>

          <Link href="/admin/analytics" style={navItemClass('/admin/analytics')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ width: '20px', height: '20px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: isActive('/admin/analytics') ? '#00e599' : '#94a3b8' }}>
                <ChartBarIcon size={16} />
              </span>
              <span>Export Analytics</span>
            </span>
          </Link>

          <Link href="/admin/production" style={navItemClass('/admin/production')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ width: '20px', height: '20px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: isActive('/admin/production') ? '#00e599' : '#94a3b8' }}>
                <CogIcon size={16} />
              </span>
              <span>Production Floor</span>
            </span>
            {activeProductionCount > 0 && (
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  background: 'rgba(255, 255, 255, 0.08)',
                  color: '#e2e8f0',
                  padding: '1px 7px',
                  borderRadius: '9999px',
                }}
              >
                {activeProductionCount}
              </span>
            )}
          </Link>

          <Link href="/admin/buyers" style={navItemClass('/admin/buyers')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ width: '20px', height: '20px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: isActive('/admin/buyers') ? '#00e599' : '#94a3b8' }}>
                <UsersIcon size={16} />
              </span>
              <span>Buyer CRM</span>
            </span>
          </Link>

          <Link href="/admin/invoices" style={navItemClass('/admin/invoices')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ width: '20px', height: '20px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: isActive('/admin/invoices') ? '#00e599' : '#94a3b8' }}>
                <span style={{ fontSize: '14px', lineHeight: 1 }}>$</span>
              </span>
              <span>Invoices &amp; Payments</span>
            </span>
          </Link>

          <Link href="/admin/products" style={navItemClass('/admin/products')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ width: '20px', height: '20px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: isActive('/admin/products') ? '#00e599' : '#94a3b8' }}>
                <PackageIcon size={16} />
              </span>
              <span>Garment Catalog</span>
            </span>
          </Link>

          <Link href="/admin/blogs" style={navItemClass('/admin/blogs')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ width: '20px', height: '20px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: isActive('/admin/blogs') ? '#00e599' : '#94a3b8' }}>
                <NewspaperIcon size={16} />
              </span>
              <span>Blog Articles</span>
            </span>
          </Link>

          <Link href="/admin/media" style={navItemClass('/admin/media')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ width: '20px', height: '20px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: isActive('/admin/media') ? '#00e599' : '#94a3b8' }}>
                <PhotoIcon size={16} />
              </span>
              <span>Website Media</span>
            </span>
          </Link>

          <Link href="/admin/faqs" style={navItemClass('/admin/faqs')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ width: '20px', height: '20px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: isActive('/admin/faqs') ? '#00e599' : '#94a3b8' }}>
                <ChatBubbleIcon size={16} />
              </span>
              <span>FAQs Control</span>
            </span>
          </Link>

          <Link href="/admin/email" style={navItemClass('/admin/email')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ width: '20px', height: '20px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: isActive('/admin/email') ? '#00e599' : '#94a3b8' }}>
                <PaperAirplaneIcon size={16} />
              </span>
              <span>Email Dispatch</span>
            </span>
            {newInquiriesCount > 0 && (
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  background: 'rgba(255, 255, 255, 0.08)',
                  color: '#e2e8f0',
                  padding: '1px 7px',
                  borderRadius: '9999px',
                }}
              >
                {newInquiriesCount}
              </span>
            )}
          </Link>

          {/* FLOOR VIEWS SECTION */}
          <div style={{ fontSize: '10.5px', textTransform: 'uppercase', color: '#94a3b8', fontWeight: 800, padding: '16px 14px 6px', letterSpacing: '0.08em', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>FLOOR VIEWS</span>
            <span style={{ cursor: 'pointer', color: '#cbd5e1', display: 'inline-flex', alignItems: 'center' }} title="Add View">
              <PlusIcon size={12} />
            </span>
          </div>

          <Link
            href="/admin/production?floor=sampling"
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '9px 14px', fontSize: '12.5px', color: '#cbd5e1', textDecoration: 'none',
              borderRadius: '12px', transition: 'all 0.15s ease'
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,0.08)'; (e.currentTarget as HTMLElement).style.color = '#ef4444'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#cbd5e1'; }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ width: '20px', height: '20px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#ef4444', boxShadow: '0 0 6px #ef4444', display: 'inline-block' }}></span>
              </span>
              <span>Sampling Rush</span>
            </span>
            <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600 }}>{floorStats.samplingRush}</span>
          </Link>

          <Link
            href="/admin/production?floor=cutting"
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '9px 14px', fontSize: '12.5px', color: '#cbd5e1', textDecoration: 'none',
              borderRadius: '12px', transition: 'all 0.15s ease'
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'rgba(0,229,153,0.08)'; (e.currentTarget as HTMLElement).style.color = '#00e599'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#cbd5e1'; }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ width: '20px', height: '20px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#00e599', boxShadow: '0 0 6px #00e599', display: 'inline-block' }}></span>
              </span>
              <span>Active Cutting</span>
            </span>
            <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600 }}>{floorStats.activeCutting}</span>
          </Link>

          <Link
            href="/admin/production?floor=stitching"
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '9px 14px', fontSize: '12.5px', color: '#cbd5e1', textDecoration: 'none',
              borderRadius: '12px', transition: 'all 0.15s ease'
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'rgba(56,189,248,0.08)'; (e.currentTarget as HTMLElement).style.color = '#38bdf8'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#cbd5e1'; }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ width: '20px', height: '20px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#38bdf8', boxShadow: '0 0 6px #38bdf8', display: 'inline-block' }}></span>
              </span>
              <span>Stitching Lines</span>
            </span>
            <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600 }}>{floorStats.stitchingLines}</span>
          </Link>

          <Link
            href="/admin/production?floor=clearance"
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '9px 14px', fontSize: '12.5px', color: '#cbd5e1', textDecoration: 'none',
              borderRadius: '12px', transition: 'all 0.15s ease'
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'rgba(251,191,36,0.08)'; (e.currentTarget as HTMLElement).style.color = '#fbbf24'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#cbd5e1'; }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ width: '20px', height: '20px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#fbbf24', boxShadow: '0 0 6px #fbbf24', display: 'inline-block' }}></span>
              </span>
              <span>DHL Clearance</span>
            </span>
            <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600 }}>{floorStats.dhlClearance}</span>
          </Link>

          {/* WORKSPACE SECTION */}
          <div style={{ fontSize: '10.5px', textTransform: 'uppercase', color: '#94a3b8', fontWeight: 800, padding: '16px 14px 6px', letterSpacing: '0.08em' }}>
            WORKSPACE
          </div>

          <Link
            href="/admin/buyers"
            style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 14px', fontSize: '12.5px', color: '#cbd5e1', textDecoration: 'none', borderRadius: '12px', transition: 'all 0.15s ease' }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)'; (e.currentTarget as HTMLElement).style.color = '#fff'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#cbd5e1'; }}
          >
            <span style={{ width: '20px', height: '20px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#94a3b8' }}>
              <UsersIcon size={15} />
            </span>
            <span>Team management</span>
          </Link>
          <Link
            href="/admin/faqs"
            style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 14px', fontSize: '12.5px', color: '#cbd5e1', textDecoration: 'none', borderRadius: '12px', transition: 'all 0.15s ease' }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)'; (e.currentTarget as HTMLElement).style.color = '#fff'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#cbd5e1'; }}
          >
            <span style={{ width: '20px', height: '20px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#94a3b8' }}>
              <CogIcon size={15} />
            </span>
            <span>Settings</span>
          </Link>
        </nav>

        {/* Live Site Link */}
        <div style={{ padding: '12px 14px', borderTop: '1px solid rgba(255,255,255,0.06)', background: 'rgba(0,0,0,0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0, fontSize: '11px' }}>
          <Link href="/" target="_blank" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#94a3b8', textDecoration: 'none' }}>
            <span>Live Website</span>
            <ExternalLinkIcon size={11} />
          </Link>
          <Link href="/track-order" target="_blank" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#00e599', fontWeight: 700, textDecoration: 'none' }}>
            <span>Tracker</span>
            <ExternalLinkIcon size={11} />
          </Link>
        </div>
      </aside>

      {/* 3. RIGHT COLUMN: FIXED DARK TOPBAR + SCROLLABLE DASHBOARD */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', minWidth: 0, overflow: 'hidden' }}>

        {/* Top Navigation Bar from Reel (Glassmorphic) */}
        <header
          style={{
            height: '64px',
            boxSizing: 'border-box',
            flexShrink: 0,
            background: 'rgba(11, 17, 21, 0.72)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            padding: '0 28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 24px rgba(0, 0, 0, 0.25)',
            zIndex: 20,
          }}
        >
          {/* Search Bar Pill with Command-K */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              background: 'rgba(255, 255, 255, 0.04)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.09)',
              borderRadius: '9999px',
              padding: '6px 14px',
              width: '380px',
              maxWidth: '100%',
              boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.2)',
            }}
          >
            <SearchIcon size={15} style={{ color: '#64748b' }} />
            <input
              type="text"
              placeholder="Search orders, buyer RFQs, batch IDs or styles..."
              style={{
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: '#ffffff',
                fontSize: '12.5px',
                width: '100%',
              }}
            />
            <span
              style={{
                fontSize: '10px',
                color: '#cbd5e1',
                background: 'rgba(255, 255, 255, 0.08)',
                padding: '2px 6px',
                borderRadius: '4px',
                fontWeight: 700,
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              ⌘K
            </span>
          </div>

          {/* Right Header Status Indicators */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Live Dual Time Indicator */}
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#00e599', display: 'inline-block' }}></span>
              <span suppressHydrationWarning>{currentDateTime}</span>
            </div>

            {/* AI Sparkle Icon Pill */}
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.04)',
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)',
                border: '1px solid rgba(0, 229, 153, 0.35)',
                display: 'grid',
                placeItems: 'center',
                color: '#00e599',
                cursor: 'pointer',
              }}
            >
              <SparklesIcon size={15} style={{ color: '#00e599' }} />
            </div>

            {/* Notification Bell */}
            <Link href="/admin/inquiries" style={{ position: 'relative', cursor: 'pointer', textDecoration: 'none' }} title={newInquiriesCount > 0 ? `${newInquiriesCount} new inquiry waiting` : 'No new notifications'}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'rgba(255, 255, 255, 0.04)',
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  display: 'grid',
                  placeItems: 'center',
                  color: newInquiriesCount > 0 ? '#00e599' : '#94a3b8',
                }}
              >
                <BellIcon size={15} style={{ color: newInquiriesCount > 0 ? '#00e599' : '#94a3b8' }} />
              </div>
              {newInquiriesCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-2px',
                    right: '-2px',
                    width: '15px',
                    height: '15px',
                    borderRadius: '50%',
                    background: '#00e599',
                    color: '#05140d',
                    fontSize: '9.5px',
                    fontWeight: 900,
                    display: 'grid',
                    placeItems: 'center',
                    boxShadow: '0 0 8px rgba(0, 229, 153, 0.7)',
                  }}
                >
                  {newInquiriesCount}
                </span>
              )}
            </Link>

            {/* User Profile Avatar with Online Ring */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #00e599, #0284c7)',
                  border: '2px solid #00e599',
                  display: 'grid',
                  placeItems: 'center',
                  color: '#05140d',
                  fontWeight: 900,
                  fontSize: '12px',
                  boxShadow: '0 0 10px rgba(0, 229, 153, 0.4)',
                }}
              >
                DR
              </div>
              <LogoutButton />
            </div>
          </div>
        </header>

        {/* 4. SCROLLABLE CONTENT CANVAS (Transparent so radial backdrop refracts through glass cards) */}
        <main style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '24px 28px', background: 'transparent' }}>
          <div style={{ maxWidth: '1440px', margin: '0 auto' }}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
