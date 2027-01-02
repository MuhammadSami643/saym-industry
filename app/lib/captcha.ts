import crypto from 'node:crypto';

const CAPTCHA_TTL_MS = 15 * 60 * 1000; // 15 minutes

function getSecret(): string {
  return (
    process.env.CAPTCHA_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    'bin-rasool-captcha-fallback-key'
  );
}

function sign(payload: string): string {
  return crypto.createHmac('sha256', getSecret()).update(payload).digest('hex');
}

export function generateCaptcha(): { question: string; token: string } {
  const isAdd = Math.random() >= 0.35;
  let a = Math.floor(Math.random() * 9) + 2; // 2..10
  let b = Math.floor(Math.random() * 9) + 1; // 1..9
  let answer: number;
  let question: string;

  if (isAdd) {
    answer = a + b;
    question = `${a} + ${b}`;
  } else {
    if (b >= a) {
      const tmp = a;
      a = b + 2;
      b = tmp;
    }
    answer = a - b;
    question = `${a} - ${b}`;
  }

  const expires = Date.now() + CAPTCHA_TTL_MS;
  const nonce = crypto.randomBytes(8).toString('hex');
  const payload = `${answer}:${expires}:${nonce}`;
  const signature = sign(payload);
  const token = Buffer.from(`${payload}:${signature}`).toString('base64url');

  return { question, token };
}

export function verifyCaptcha(token: string, rawAnswer: string): boolean {
  try {
    if (!token || !rawAnswer) return false;
    const cleanedAnswer = String(rawAnswer).trim();
    if (!/^-?\d+$/.test(cleanedAnswer)) return false;

    const decoded = Buffer.from(token, 'base64url').toString('utf8');
    const parts = decoded.split(':');
    if (parts.length !== 4) return false;

    const [expectedAnswer, expiresStr, nonce, providedSig] = parts;
    const payload = `${expectedAnswer}:${expiresStr}:${nonce}`;
    const expectedSig = sign(payload);

    const a = Buffer.from(providedSig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

    const expires = Number(expiresStr);
    if (!Number.isFinite(expires) || Date.now() > expires) return false;

    return Number(cleanedAnswer) === Number(expectedAnswer);
  } catch {
    return false;
  }
}
