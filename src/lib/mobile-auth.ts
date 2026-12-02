import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyMobileToken, type MobileTokenPayload } from '@/lib/mobile-token';

export const ALL_MODULES = [
  'penduduk',
  'surat',
  'keuangan',
  'lapor',
  'chat_ai',
  'transparansi',
  'gis',
  'potensi',
  'pkk',
  'posyandu',
  'pengaturan',
] as const;

export type ModuleKey = (typeof ALL_MODULES)[number];

export function parseAksesModul(raw?: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((e) => String(e)) : [];
  } catch {
    return [];
  }
}

export function isSuperAdmin(user: MobileTokenPayload): boolean {
  if (user.loginType !== 'pengurus') return false;
  const r = (user.role || '').toLowerCase();
  const u = (user.username || '').toLowerCase();
  return (
    r === 'admin' ||
    r === 'kepala desa' ||
    r === 'sekretaris desa' ||
    u === 'admin'
  );
}

export function isStrictAdmin(user: MobileTokenPayload): boolean {
  if (user.loginType !== 'pengurus') return false;
  const r = (user.role || '').toLowerCase();
  const u = (user.username || '').toLowerCase();
  return r === 'admin' || u === 'admin' || r === 'kepala desa';
}

export function isRtOrKadus(user: MobileTokenPayload): boolean {
  if (user.loginType !== 'pengurus') return false;
  const r = (user.role || '').toLowerCase();
  return (
    r.includes('rt') ||
    r.includes('dusun') ||
    user.rtAksesId != null ||
    user.dusunAksesId != null
  );
}

export function hasModule(user: MobileTokenPayload, mod: ModuleKey): boolean {
  if (user.loginType !== 'pengurus') return false;
  if (isSuperAdmin(user)) return true;
  if (Array.isArray(user.aksesModul) && user.aksesModul.includes(mod)) return true;
  // Backward-compatible fallback for older tokens or role defaults
  const r = (user.role || '').toLowerCase();
  if (mod === 'lapor' || mod === 'keuangan' || mod === 'penduduk' || mod === 'surat') {
    if (isRtOrKadus(user)) return true;
  }
  if (r.includes('keuangan') && (mod === 'keuangan' || mod === 'transparansi')) return true;
  if (r.includes('pelayanan') && (mod === 'surat' || mod === 'lapor' || mod === 'chat_ai')) return true;
  if (r.includes('pemerintahan') && (mod === 'penduduk' || mod === 'surat' || mod === 'gis')) return true;
  if (r.includes('kesejahteraan') && (mod === 'pkk' || mod === 'posyandu' || mod === 'potensi')) return true;
  if (r.includes('pkk') && mod === 'pkk') return true;
  if (r.includes('posyandu') && mod === 'posyandu') return true;
  return false;
}

export interface AuthGuardOptions {
  pengurusOnly?: boolean;
  wargaOnly?: boolean;
  adminOnly?: boolean;
  module?: ModuleKey;
}

export function requireMobileAuth(
  request: Request,
  options: AuthGuardOptions = {}
): { user: MobileTokenPayload } | { error: NextResponse } {
  const user = verifyMobileToken(request.headers.get('authorization'));
  if (!user) {
    return {
      error: NextResponse.json(
        { success: false, error: 'Sesi tidak valid atau telah berakhir. Silakan masuk ulang.' },
        { status: 401 }
      ),
    };
  }

  if (options.wargaOnly && user.loginType !== 'warga') {
    return {
      error: NextResponse.json(
        { success: false, error: 'Akses khusus akun Warga Desa.' },
        { status: 403 }
      ),
    };
  }

  if (options.pengurusOnly && user.loginType !== 'pengurus') {
    return {
      error: NextResponse.json(
        { success: false, error: 'Akses khusus Pengurus / Perangkat Desa / RT.' },
        { status: 403 }
      ),
    };
  }

  if (options.adminOnly && !isStrictAdmin(user)) {
    return {
      error: NextResponse.json(
        { success: false, error: 'Akses khusus Admin / Kepala Desa.' },
        { status: 403 }
      ),
    };
  }

  if (options.module && !hasModule(user, options.module)) {
    return {
      error: NextResponse.json(
        { success: false, error: `Akun Anda tidak memiliki izin akses modul "${options.module}".` },
        { status: 403 }
      ),
    };
  }

  return { user };
}

export async function logMobileActivity(
  user: MobileTokenPayload,
  module: string,
  action: string,
  summary: string,
  status: 'SUCCESS' | 'WARNING' | 'ERROR' = 'SUCCESS'
) {
  try {
    await prisma.activityLog.create({
      data: {
        actor: user.name || 'Mobile User',
        role: user.role || 'Warga',
        module: module.toUpperCase(),
        action: action.toUpperCase(),
        summary: `[APK] ${summary}`,
        status,
      },
    });
  } catch {
    // Non-blocking audit log
  }
}

export function validateImageDataUrl(value: unknown, maxBytes = 450_000): { ok: true; value: string | null } | { ok: false; error: string } {
  if (value === null || value === undefined || String(value).trim() === '') {
    return { ok: true, value: null };
  }
  const str = String(value).trim();
  if (str.startsWith('https://') || str.startsWith('http://') || str.startsWith('/')) {
    return { ok: true, value: str };
  }
  if (/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(str)) {
    if (str.length > maxBytes * 1.4) {
      return { ok: false, error: 'Ukuran gambar terlalu besar (maksimal ~400 KB).' };
    }
    return { ok: true, value: str };
  }
  return { ok: false, error: 'Format gambar harus URL HTTPS atau Base64 JPEG/PNG/WebP.' };
}
