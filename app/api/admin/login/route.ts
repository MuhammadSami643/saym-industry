import crypto from 'node:crypto';
import { NextResponse } from 'next/server';

const DEFAULT_ADMIN_EMAIL = 'saamy@administrator.com';
// SHA-256 hash of the default admin password (override anytime via ADMIN_LOGIN_PASSWORD env var)
const DEFAULT_ADMIN_PASSWORD_HASH =
  '942b0ea26a5ddae2474582dd1bd9c116d75430a1181ef96fb87a47fb3fa72bb3';

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    const normalizedEmail = String(email || '').trim().toLowerCase();
    const providedPassword = String(password || '');

    const expectedEmail = (process.env.ADMIN_LOGIN_EMAIL || DEFAULT_ADMIN_EMAIL)
      .trim()
      .toLowerCase();

    const emailOk = safeEqual(normalizedEmail, expectedEmail);
    const passwordOk = process.env.ADMIN_LOGIN_PASSWORD
      ? safeEqual(providedPassword, process.env.ADMIN_LOGIN_PASSWORD)
      : safeEqual(
          crypto.createHash('sha256').update(providedPassword).digest('hex'),
          DEFAULT_ADMIN_PASSWORD_HASH
        );

    if (emailOk && passwordOk) {
      const response = NextResponse.json({
        success: true,
        message: 'Logged in successfully',
        user: { email: normalizedEmail, role: 'admin' },
      });

      // Set secure httpOnly cookie for middleware & API route validation
      response.cookies.set('admin_auth', 'authenticated', {
        path: '/',
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24, // 1 day
      });

      return response;
    }

    return NextResponse.json(
      { error: 'Invalid email or password.' },
      { status: 401 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Server error during login' },
      { status: 500 }
    );
  }
}
