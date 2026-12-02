import crypto from 'crypto';

const MOBILE_SECRET =
  process.env.AUTH_SECRET ||
  process.env.NEXTAUTH_SECRET ||
  'sid-kediren-mobile-token-secret-2026';

export interface MobileTokenPayload {
  sub: string;
  name: string;
  role: string;
  loginType: 'warga' | 'pengurus';
  username?: string | null;
  nik?: string | null;
  noKk?: string | null;
  dusun?: string | null;
  rt?: string | null;
  rw?: string | null;
  dusunAksesId?: number | null;
  rtAksesId?: number | null;
  aksesModul?: string[];
  exp: number;
}

export function signMobileToken(payload: Omit<MobileTokenPayload, 'exp'>): string {
  const fullPayload: MobileTokenPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30, // 30 days
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', MOBILE_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${signature}`;
}

export function verifyMobileToken(authHeader?: string | null): MobileTokenPayload | null {
  if (!authHeader) return null;
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : authHeader.trim();
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encoded, signature] = parts;
  const expected = crypto
    .createHmac('sha256', MOBILE_SECRET)
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as MobileTokenPayload;
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch {
    return null;
  }
}
