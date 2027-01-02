import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/app/lib/supabase';
import { addInquiry } from '@/app/lib/inquiriesStore';
import { sendInquiryNotificationEmails } from '@/app/lib/mailer';
import { dispatchWhatsAppAlert, generateWhatsAppDirectLink } from '@/app/lib/whatsapp';
import { verifyCaptcha } from '@/app/lib/captcha';

// Lightweight in-memory per-IP rate limiter (5 submissions / 10 min)
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const prev = (rateLimitMap.get(ip) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (prev.length >= RATE_LIMIT_MAX) {
    rateLimitMap.set(ip, prev);
    return true;
  }
  prev.push(now);
  rateLimitMap.set(ip, prev);
  return false;
}

function isLikelySpam(name: string, details: string, email: string): boolean {
  const lowerName = name.toLowerCase();
  const combined = `${name} ${details}`.toLowerCase();

  // Bots stuffing URLs or huge promotional messages inside the Name field
  if (name.length > 100) return true;
  if (/https?:\/\/|www\.|share\.google|t\.me\/|bit\.ly\//i.test(lowerName)) return true;

  // Known scam / spam phrases (Russian OZON / remote-job blast)
  if (
    /ozon|удаленную работу|удаленную\s+работу|вознаграждением|денежном розыгрыше|ссылка-приглашение|специальной акции|получить доступ к задачам/i.test(
      combined
    )
  ) {
    return true;
  }

  // Cyrillic text + any URL inside name/details
  if (/[\u0400-\u04FF]/.test(combined) && /https?:\/\/|www\.|share\.google/i.test(combined)) {
    return true;
  }

  if (!email.includes('@') || !email.includes('.')) return true;

  return false;
}

// POST /api/contact -> Public contact form & RFQ submission endpoint
export async function POST(request: Request) {
  try {
    let name = '';
    let email = '';
    let phone = '';
    let whatsapp = '';
    let company = '';
    let country = '';
    let category = '';
    let quantity = '';
    let subject = '';
    let details = '';
    let techpackUrl = '';
    let videoUrl = '';
    let channel = '';
    let utmSource = '';
    let utmCampaign = '';
    let referrer = '';
    let sessionId = '';
    let website = '';
    let redirectTo = '';
    let captchaToken = '';
    let captchaAnswer = '';

    const contentType = request.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');

    if (isJson) {
      const body = await request.json();
      name = body.name || '';
      email = body.email || '';
      phone = body.phone || '';
      whatsapp = body.whatsapp || '';
      company = body.company || '';
      country = body.country || '';
      category = body.category || '';
      quantity = body.quantity || '';
      subject = body.subject || '';
      details = body.details || body.message || '';
      techpackUrl = body.techpackUrl || body.fileUrl || '';
      videoUrl = body.videoUrl || '';
      channel = body.channel || body.channelLabel || '';
      utmSource = body.utmSource || '';
      utmCampaign = body.utmCampaign || '';
      referrer = body.referrer || '';
      sessionId = body.sessionId || '';
      website = body.website || '';
      redirectTo = body.redirectTo || '';
      captchaToken = String(body.captchaToken || '');
      captchaAnswer = String(body.captchaAnswer || '');
    } else if (
      contentType.includes('multipart/form-data') ||
      contentType.includes('application/x-www-form-urlencoded')
    ) {
      const formData = await request.formData();
      name = (formData.get('name') as string) || '';
      email = (formData.get('email') as string) || '';
      phone = (formData.get('phone') as string) || '';
      whatsapp = (formData.get('whatsapp') as string) || '';
      company = (formData.get('company') as string) || '';
      country = (formData.get('country') as string) || '';
      category = (formData.get('category') as string) || '';
      quantity = (formData.get('quantity') as string) || '';
      subject = (formData.get('subject') as string) || '';
      details = (formData.get('details') as string) || (formData.get('message') as string) || '';
      techpackUrl = (formData.get('techpackUrl') as string) || (formData.get('fileUrl') as string) || '';
      videoUrl = (formData.get('videoUrl') as string) || '';
      channel = (formData.get('channel') as string) || '';
      utmSource = (formData.get('utmSource') as string) || '';
      utmCampaign = (formData.get('utmCampaign') as string) || '';
      referrer = (formData.get('referrer') as string) || '';
      sessionId = (formData.get('sessionId') as string) || '';
      website = (formData.get('website') as string) || '';
      redirectTo = (formData.get('redirectTo') as string) || '';
      captchaToken = String(formData.get('captchaToken') || '');
      captchaAnswer = String(formData.get('captchaAnswer') || '');
    }

    // Allow only safe internal relative redirect targets
    const safeRedirectPath =
      redirectTo && redirectTo.startsWith('/') && !redirectTo.startsWith('//')
        ? redirectTo
        : '/contact-us/thank-you';

    const buildRedirectUrl = (path: string) => {
      const forwardedHost = request.headers.get('x-forwarded-host') || request.headers.get('host');
      const forwardedProto = request.headers.get('x-forwarded-proto') || 'https';
      if (forwardedHost && !forwardedHost.includes('0.0.0.0')) {
        const proto = forwardedHost.startsWith('localhost') || forwardedHost.startsWith('127.0.0.1') ? 'http' : forwardedProto;
        return new URL(path, `${proto}://${forwardedHost}`);
      }
      return new URL(path, request.url);
    };

    // Honeypot check: silently accept bot submissions without processing
    if (website.trim() !== '') {
      if (!isJson) {
        return NextResponse.redirect(buildRedirectUrl(safeRedirectPath), 303);
      }
      return NextResponse.json({ success: true });
    }

    name = name.trim();
    email = email.trim().toLowerCase();
    details = details.trim();

    // Anti-spam & rate-limit check: silently drop bot floods without polluting DB or triggering emails
    const clientIp = (request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown')
      .split(',')[0]
      .trim();
    if (isRateLimited(clientIp) || isLikelySpam(name, details, email)) {
      if (!isJson) {
        return NextResponse.redirect(buildRedirectUrl(safeRedirectPath), 303);
      }
      return NextResponse.json({ success: true });
    }

    // Require valid human verification CAPTCHA
    if (!verifyCaptcha(captchaToken, captchaAnswer)) {
      if (!isJson) {
        return NextResponse.redirect(buildRedirectUrl('/contact-us?error=captcha'), 303);
      }
      return NextResponse.json(
        { error: 'Please complete the human verification math question correctly.' },
        { status: 400 }
      );
    }
    const resolvedPhone = (whatsapp || phone).trim();
    const resolvedCategory = (category || subject).trim() || 'Website Inquiry';

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://binrasoolenterprises.com';

    if (techpackUrl) {
      const fullTechUrl = techpackUrl.startsWith('http') ? techpackUrl : `${siteUrl}${techpackUrl}`;
      details = `${details}\n\n📁 [ATTACHED TECH PACK / CAD SPECIFICATION]:\n${fullTechUrl}`;
    }

    if (videoUrl) {
      const fullVideoUrl = videoUrl.startsWith('http') ? videoUrl : `${siteUrl}${videoUrl}`;
      details = `${details}\n\n🎥 [GARMENT SAMPLE & STITCHING VIDEO SPEC]:\n${fullVideoUrl}`;
    }

    if (channel || utmSource || referrer) {
      const sourceLine = `\n\n🌐 [ACQUISITION CHANNEL]: ${channel || 'Direct'}${utmSource ? ` (UTM Source: ${utmSource})` : ''}${utmCampaign ? ` (Campaign: ${utmCampaign})` : ''}${referrer ? ` (Referrer: ${referrer})` : ''}`;
      details = `${details}${sourceLine}`;
    }

    if (!name || !email || !details) {
      return NextResponse.json(
        { error: 'Name, email and details are required.' },
        { status: 400 }
      );
    }

    // 1. Persist inquiry directly to Supabase — MUST succeed before returning success
    const stored = await addInquiry({
      name,
      email,
      phone: resolvedPhone,
      whatsapp: resolvedPhone,
      company,
      country,
      category: resolvedCategory,
      quantity,
      subject: resolvedCategory,
      details,
    });

    // Mark session converted directly in Supabase visitor_sessions if sessionId provided (non-fatal if session missing)
    if (sessionId) {
      try {
        const db = getSupabaseAdmin();
        const { data: existingSession } = await db
          .from('visitor_sessions')
          .select('data')
          .eq('id', sessionId)
          .maybeSingle();

        if (existingSession?.data) {
          const updatedSession = {
            ...existingSession.data,
            formSubmitted: true,
            status: 'converted',
            inquiryNumber: stored.id,
          };
          await db
            .from('visitor_sessions')
            .update({
              data: updatedSession,
              updated_at: new Date().toISOString(),
            })
            .eq('id', sessionId);
        }
      } catch (sessionErr) {
        console.warn('Non-fatal visitor session conversion update warning:', sessionErr);
      }
    }

    // 2. Dispatch automated Email notifications (Factory Admin & Buyer confirmation)
    let emailResult: { adminSent: boolean; buyerSent: boolean; provider: 'resend' | 'smtp' | 'simulated'; error?: string } = {
      adminSent: true,
      buyerSent: true,
      provider: 'simulated',
    };
    try {
      emailResult = await sendInquiryNotificationEmails({
        name,
        email,
        phone: resolvedPhone,
        company,
        country,
        subject: resolvedCategory,
        details,
        inquiryId: stored.id,
      });
    } catch (mailErr) {
      console.error('Email dispatch error (non-fatal):', mailErr);
    }

    // 3. Dispatch automated WhatsApp alert & generate direct quick-chat link
    const waPayload = {
      name,
      email,
      phone: resolvedPhone,
      company,
      country,
      subject: resolvedCategory,
      details,
      inquiryId: stored.id,
    };

    let waResult = { dispatched: true, provider: 'simulated' };
    try {
      waResult = await dispatchWhatsAppAlert(waPayload);
    } catch (waErr) {
      console.error('WhatsApp webhook error (non-fatal):', waErr);
    }

    const whatsAppDirectUrl = generateWhatsAppDirectLink(waPayload);

    if (!isJson) {
      return NextResponse.redirect(buildRedirectUrl(safeRedirectPath), 303);
    }

    return NextResponse.json({
      success: true,
      message: 'Thank you! Your inquiry has been received. Our production team will contact you shortly.',
      id: stored.id,
      emailDispatched: emailResult.adminSent && emailResult.buyerSent,
      emailProvider: emailResult.provider,
      whatsAppDispatched: waResult.dispatched,
      whatsAppProvider: waResult.provider,
      whatsAppDirectUrl,
    });
  } catch (err: any) {
    console.error('API /api/contact error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to persist inquiry to database' },
      { status: 500 }
    );
  }
}
