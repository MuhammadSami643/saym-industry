"use client";

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export default function VisitorTracker() {
  const pathname = usePathname();
  const sessionInitialized = useRef(false);

  useEffect(() => {
    // Only run in browser
    if (typeof window === 'undefined') return;

    // Ignore admin routes
    if (pathname.startsWith('/admin')) return;

    let sessionId = sessionStorage.getItem('bre_vis_session');
    if (!sessionId) {
      sessionId = `vis-${Date.now().toString().slice(-4)}`;
      sessionStorage.setItem('bre_vis_session', sessionId);
    }

    const payload = {
      sessionId,
      page: pathname,
      title: document.title || pathname,
      duration: 15,
      device: `${navigator.platform.includes('Mac') ? 'macOS' : navigator.platform.includes('Win') ? 'Windows' : 'Mobile'} • ${navigator.userAgent.includes('Safari') && !navigator.userAgent.includes('Chrome') ? 'Safari' : 'Chrome'}`,
      deviceType: window.innerWidth < 768 ? 'mobile' : 'desktop',
    };

    // Send async beacon
    try {
      if (navigator.sendBeacon) {
        navigator.sendBeacon('/api/analytics/track', JSON.stringify(payload));
      } else {
        fetch('/api/analytics/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      // safe fallback
    }

    // Attach PDF click listeners
    const handlePdfClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement)?.closest('a');
      if (target && target.href && (target.href.includes('.pdf') || target.href.includes('product-catalog'))) {
        fetch('/api/analytics/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId, downloadedPdf: true }),
          keepalive: true,
        }).catch(() => {});
      }
      if (target && target.href && target.href.includes('wa.me')) {
        fetch('/api/analytics/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId, clickedWhatsApp: true }),
          keepalive: true,
        }).catch(() => {});
      }
    };

    document.addEventListener('click', handlePdfClick);
    return () => {
      document.removeEventListener('click', handlePdfClick);
    };
  }, [pathname]);

  return null;
}
