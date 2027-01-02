import { NextResponse } from 'next/server';
import { generateCaptcha } from '@/app/lib/captcha';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { question, token } = generateCaptcha();
  return NextResponse.json(
    { question, token },
    { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
  );
}
