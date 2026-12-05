import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { supabase, isSupabaseConfigured } from '@/app/lib/supabase';

const DATA_FILE = path.join(process.cwd(), 'data', 'visitor_sessions.json');

export interface PageVisit {
  path: string;
  title: string;
  durationSeconds: number;
}

export interface VisitorSession {
  id: string;
  ip: string;
  country: string;
  city: string;
  countryCode: string;
  flag: string;
  device: string;
  deviceType: 'desktop' | 'mobile' | 'tablet';
  channel?: string;
  channelLabel?: string;
  channelIcon?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  referrer?: string;
  pagesVisited: PageVisit[];
  totalDurationSeconds: number;
  downloadedPdf: boolean;
  clickedWhatsApp: boolean;
  formSubmitted: boolean;
  inquiryNumber?: string;
  status: 'active' | 'dropped_off' | 'dropped_off_high_intent' | 'converted';
  lastActive: string;
  timestamp: number;
}

async function getSessions(): Promise<VisitorSession[]> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('visitor_sessions')
        .select('data')
        .order('timestamp', { ascending: false })
        .limit(100);
      if (!error && Array.isArray(data) && data.length > 0) {
        return data.map((r: any) => r.data as VisitorSession);
      }
    } catch (error) {
      console.error('Supabase visitor_sessions read error:', error);
    }
  }
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Error reading visitor sessions:', error);
    return [];
  }
}

async function saveSessions(sessions: VisitorSession[]) {
  if (isSupabaseConfigured && sessions.length > 0) {
    try {
      const rows = sessions.slice(0, 100).map((s) => ({
        id: s.id,
        data: s,
        timestamp: s.timestamp || Date.now(),
        updated_at: new Date().toISOString(),
      }));
      await supabase.from('visitor_sessions').upsert(rows, { onConflict: 'id' });
    } catch (error) {
      console.error('Supabase visitor_sessions save error:', error);
    }
  }
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(sessions.slice(0, 100), null, 2));
  } catch (err) {
    console.error('Error writing visitor sessions:', err);
  }
}

export async function GET() {
  const sessions = await getSessions();
  
  const total = sessions.length;
  const converted = sessions.filter(s => s.formSubmitted || s.status === 'converted').length;
  const droppedOff = sessions.filter(s => s.status.startsWith('dropped_off')).length;
  const highIntentPdfDrop = sessions.filter(s => s.downloadedPdf && !s.formSubmitted).length;
  const dropOffRate = total > 0 ? ((droppedOff / total) * 100).toFixed(1) : '0';
  const conversionRate = total > 0 ? ((converted / total) * 100).toFixed(1) : '0';

  // Calculate dynamic channel distribution from actual sessions
  const channelTotals: Record<string, { count: number; name: string; icon: string; color: string; desc: string }> = {
    google: { count: 0, name: 'Google Organic Search (B2B SEO)', icon: '🔍', color: '#00e599', desc: 'Ranked for "custom hoodie manufacturer", "sports apparel sialkot"' },
    whatsapp: { count: 0, name: 'Direct WhatsApp & RFQ Clicks', icon: '💬', color: '#38bdf8', desc: 'Direct buyer tech packs & WhatsApp consultations' },
    instagram: { count: 0, name: 'Instagram & Sialkot Reels', icon: '📸', color: '#fbbf24', desc: 'Behind-the-scenes factory craftsmanship & embroidery reels' },
    linkedin: { count: 0, name: 'LinkedIn B2B Sourcing Network', icon: '💼', color: '#a855f7', desc: 'Brand procurement managers & sourcing directors' },
    direct: { count: 0, name: 'Direct Factory URL & Bookmarks', icon: '🌐', color: '#34d399', desc: 'Returning apparel brand sourcing agents' },
  };

  sessions.forEach(s => {
    const ch = (s.channel || 'direct').toLowerCase();
    if (ch.includes('google')) {
      channelTotals.google.count++;
    } else if (ch.includes('insta')) {
      channelTotals.instagram.count++;
    } else if (ch.includes('linkedin')) {
      channelTotals.linkedin.count++;
    } else if (ch.includes('wa') || ch.includes('whatsapp')) {
      channelTotals.whatsapp.count++;
    } else {
      channelTotals.direct.count++;
    }
  });

  const totalSessionsCount = sessions.length || 1;
  const acquisitionChannels = Object.entries(channelTotals)
    .map(([key, data]) => ({
      key,
      name: data.name,
      icon: data.icon,
      color: data.color,
      desc: data.desc,
      visits: data.count,
      share: Math.round((data.count / totalSessionsCount) * 100),
    }))
    .sort((a, b) => b.visits - a.visits);

  return NextResponse.json({
    metrics: {
      totalVisitors: total,
      convertedLeads: converted,
      droppedOffWithoutForm: droppedOff,
      highIntentPdfDrop,
      dropOffRate: `${dropOffRate}%`,
      conversionRate: `${conversionRate}%`,
      liveOnlineNow: sessions.filter(s => s.status === 'active' || (Date.now() - s.timestamp < 1000 * 60 * 15)).length,
    },
    acquisitionChannels,
    sessions,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const sessions = await getSessions();
    const sessionId = body.sessionId || `vis-${Date.now().toString().slice(-4)}`;

    const existingIndex = sessions.findIndex(s => s.id === sessionId);

    if (existingIndex >= 0) {
      const current = sessions[existingIndex];
      if (body.page) {
        const foundPage = current.pagesVisited.find(p => p.path === body.page);
        if (foundPage) {
          foundPage.durationSeconds += body.duration || 10;
        } else {
          current.pagesVisited.push({
            path: body.page,
            title: body.title || body.page,
            durationSeconds: body.duration || 15,
          });
        }
      }
      if (body.channel && !current.channel) current.channel = body.channel;
      if (body.channelLabel && !current.channelLabel) current.channelLabel = body.channelLabel;
      if (body.channelIcon && !current.channelIcon) current.channelIcon = body.channelIcon;
      if (body.utmSource && !current.utmSource) current.utmSource = body.utmSource;
      if (body.utmMedium && !current.utmMedium) current.utmMedium = body.utmMedium;
      if (body.utmCampaign && !current.utmCampaign) current.utmCampaign = body.utmCampaign;
      if (body.referrer && !current.referrer) current.referrer = body.referrer;

      if (body.downloadedPdf) current.downloadedPdf = true;
      if (body.clickedWhatsApp) current.clickedWhatsApp = true;
      if (body.formSubmitted) {
        current.formSubmitted = true;
        current.status = 'converted';
        current.inquiryNumber = body.inquiryNumber || `INQ-${Date.now().toString().slice(-3)}`;
      } else if (!current.formSubmitted && current.downloadedPdf) {
        current.status = 'dropped_off_high_intent';
      }
      current.totalDurationSeconds += body.duration || 10;
      current.lastActive = 'Just now';
      current.timestamp = Date.now();
      sessions[existingIndex] = current;
    } else {
      const forwardedFor = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
      const realIp = req.headers.get('x-real-ip')?.trim();
      const detectedCountry = req.headers.get('cf-ipcountry') || req.headers.get('x-vercel-ip-country') || '';
      const detectedCity = req.headers.get('x-vercel-ip-city') || '';

      const newSession: VisitorSession = {
        id: sessionId,
        ip: body.ip || forwardedFor || realIp || 'Local / Unknown',
        country: body.country || detectedCountry || 'Unknown',
        city: body.city || detectedCity || 'Unknown',
        countryCode: body.countryCode || detectedCountry || 'UN',
        flag: body.flag || '🌐',
        device: body.device || 'Desktop • Chrome',
        deviceType: body.deviceType || 'desktop',
        channel: body.channel || 'direct',
        channelLabel: body.channelLabel || 'Direct WhatsApp & RFQ Clicks',
        channelIcon: body.channelIcon || '💬',
        utmSource: body.utmSource,
        utmMedium: body.utmMedium,
        utmCampaign: body.utmCampaign,
        referrer: body.referrer,
        pagesVisited: [
          {
            path: body.page || '/',
            title: body.title || 'Home',
            durationSeconds: body.duration || 20,
          },
        ],
        totalDurationSeconds: body.duration || 20,
        downloadedPdf: !!body.downloadedPdf,
        clickedWhatsApp: !!body.clickedWhatsApp,
        formSubmitted: !!body.formSubmitted,
        status: body.formSubmitted ? 'converted' : body.downloadedPdf ? 'dropped_off_high_intent' : 'dropped_off',
        lastActive: 'Just now',
        timestamp: Date.now(),
      };
      sessions.unshift(newSession);
    }

    // Keep only last 100 sessions to keep data lightweight
    const trimmed = sessions.slice(0, 100);
    await saveSessions(trimmed);

    return NextResponse.json({ success: true, sessionId });
  } catch (error) {
    console.error('Error in visitor tracking POST:', error);
    return NextResponse.json({ error: 'Failed to record tracking beacon' }, { status: 500 });
  }
}
