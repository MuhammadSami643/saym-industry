"use client";

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export interface ChannelInfo {
  channel: string;
  label: string;
  icon: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  referrer?: string;
}

function detectChannel(referrer: string, searchParams: URLSearchParams): ChannelInfo {
  const utmSource = searchParams.get('utm_source')?.toLowerCase() || undefined;
  const utmMedium = searchParams.get('utm_medium')?.toLowerCase() || undefined;
  const utmCampaign = searchParams.get('utm_campaign') || undefined;

  if (utmSource) {
    if (utmSource.includes('google')) {
      return { channel: 'google', label: 'Google Search Ads / Campaign', icon: '🔍', utmSource, utmMedium, utmCampaign, referrer };
    }
    if (utmSource.includes('linkedin')) {
      return { channel: 'linkedin', label: 'LinkedIn B2B Outreach', icon: '💼', utmSource, utmMedium, utmCampaign, referrer };
    }
    if (utmSource.includes('insta')) {
      return { channel: 'instagram', label: 'Instagram Bio / Reel', icon: '📸', utmSource, utmMedium, utmCampaign, referrer };
    }
    if (utmSource.includes('wa') || utmSource.includes('whatsapp')) {
      return { channel: 'whatsapp', label: 'Direct WhatsApp & RFQ Clicks', icon: '💬', utmSource, utmMedium, utmCampaign, referrer };
    }
    if (utmSource.includes('email') || utmMedium?.includes('email')) {
      return { channel: 'email', label: 'Email Newsletter / Dispatch', icon: '✈', utmSource, utmMedium, utmCampaign, referrer };
    }
    return { channel: utmSource, label: `Campaign (${utmSource})`, icon: '🎯', utmSource, utmMedium, utmCampaign, referrer };
  }

  if (referrer) {
    const ref = referrer.toLowerCase();
    if (ref.includes('google.')) {
      return { channel: 'google', label: 'Google Organic Search (B2B SEO)', icon: '🔍', referrer };
    }
    if (ref.includes('linkedin.')) {
      return { channel: 'linkedin', label: 'LinkedIn B2B Network', icon: '💼', referrer };
    }
    if (ref.includes('instagram.')) {
      return { channel: 'instagram', label: 'Instagram & Sialkot Reels', icon: '📸', referrer };
    }
    if (ref.includes('facebook.') || ref.includes('fb.')) {
      return { channel: 'facebook', label: 'Facebook B2B Group', icon: '👥', referrer };
    }
    if (ref.includes('bing.') || ref.includes('yahoo.') || ref.includes('duckduckgo.')) {
      return { channel: 'search', label: 'Organic Web Search', icon: '🔍', referrer };
    }
    if (ref.includes('t.co') || ref.includes('twitter.') || ref.includes('x.com')) {
      return { channel: 'twitter', label: 'X / Twitter B2B', icon: '🐦', referrer };
    }
    try {
      const url = new URL(referrer);
      if (typeof window !== 'undefined' && url.hostname !== window.location.hostname) {
        return { channel: 'referral', label: `Referral (${url.hostname})`, icon: '🌐', referrer };
      }
    } catch {}
  }

  return { channel: 'direct', label: 'Direct WhatsApp & RFQ Clicks', icon: '💬', referrer: referrer || undefined };
}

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

    // Detect and persist acquisition channel for this visitor session
    let channelInfo: ChannelInfo;
    const storedChannel = sessionStorage.getItem('bre_vis_channel');
    if (storedChannel) {
      try {
        channelInfo = JSON.parse(storedChannel);
      } catch {
        const searchParams = new URLSearchParams(window.location.search);
        channelInfo = detectChannel(document.referrer, searchParams);
      }
    } else {
      const searchParams = new URLSearchParams(window.location.search);
      channelInfo = detectChannel(document.referrer, searchParams);
      sessionStorage.setItem('bre_vis_channel', JSON.stringify(channelInfo));
    }

    // Also persist for quick form attachment
    (window as any).__BRE_VISITOR_CHANNEL__ = channelInfo;

    const payload = {
      sessionId,
      page: pathname,
      title: document.title || pathname,
      duration: 15,
      device: `${navigator.platform.includes('Mac') ? 'macOS' : navigator.platform.includes('Win') ? 'Windows' : 'Mobile'} • ${navigator.userAgent.includes('Safari') && !navigator.userAgent.includes('Chrome') ? 'Safari' : 'Chrome'}`,
      deviceType: window.innerWidth < 768 ? 'mobile' : 'desktop',
      channel: channelInfo.channel,
      channelLabel: channelInfo.label,
      channelIcon: channelInfo.icon,
      utmSource: channelInfo.utmSource,
      utmMedium: channelInfo.utmMedium,
      utmCampaign: channelInfo.utmCampaign,
      referrer: channelInfo.referrer,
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

    // Attach PDF & WhatsApp click listeners
    const handleClick = (e: MouseEvent) => {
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

    document.addEventListener('click', handleClick);
    return () => {
      document.removeEventListener('click', handleClick);
    };
  }, [pathname]);

  return null;
}
