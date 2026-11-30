import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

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

function getSessions(): VisitorSession[] {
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

function saveSessions(sessions: VisitorSession[]) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(sessions, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing visitor sessions:', error);
  }
}

export async function GET() {
  const sessions = getSessions();
  
  const total = sessions.length;
  const converted = sessions.filter(s => s.formSubmitted || s.status === 'converted').length;
  const droppedOff = sessions.filter(s => s.status.startsWith('dropped_off')).length;
  const highIntentPdfDrop = sessions.filter(s => s.downloadedPdf && !s.formSubmitted).length;
  const dropOffRate = total > 0 ? ((droppedOff / total) * 100).toFixed(1) : '0';
  const conversionRate = total > 0 ? ((converted / total) * 100).toFixed(1) : '0';

  return NextResponse.json({
    metrics: {
      totalVisitors: total,
      convertedLeads: converted,
      droppedOffWithoutForm: droppedOff,
      highIntentPdfDrop,
      dropOffRate: `${dropOffRate}%`,
      conversionRate: `${conversionRate}%`,
      liveOnlineNow: 3,
    },
    sessions,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const sessions = getSessions();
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
      const newSession: VisitorSession = {
        id: sessionId,
        ip: body.ip || '198.51.100.42',
        country: body.country || 'United States',
        city: body.city || 'Los Angeles, CA',
        countryCode: body.countryCode || 'US',
        flag: body.flag || '🇺🇸',
        device: body.device || 'Desktop • Chrome',
        deviceType: body.deviceType || 'desktop',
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
    saveSessions(trimmed);

    return NextResponse.json({ success: true, sessionId });
  } catch (error) {
    console.error('Error in visitor tracking POST:', error);
    return NextResponse.json({ error: 'Failed to record tracking beacon' }, { status: 500 });
  }
}
