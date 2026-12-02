import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const DEFAULT_APK_URL =
  'https://github.com/abadijayacopier/sidkediren/releases/latest/download/SID-Kediren-SmartDesa.apk';

const DEFAULT_RELEASE = {
  latestVersion: '3.2.1',
  buildNumber: 4,
  forceUpdate: false,
  releaseTitle: 'Smart Desa Kediren v3.2.1 — Responsif & Stabilitas Penuh',
  apkUrl: DEFAULT_APK_URL,
  releaseDate: '2026-12-01',
  changelog: [
    'Perbaikan responsif penuh pada layar HP 320dp–360dp & dukungan skala teks besar tanpa overflow',
    'Navigasi bawah otomatis bersembunyi saat keyboard muncul & state tab Chat AI/Lapor tetap terjaga',
    'Validasi formulir Surat, Lapor & Buku Kas + konfirmasi keluar akun + berita dashboard dapat diketuk',
    'Perbaikan warna Material 3 bebas ungu & peningkatan stabilitas download pembaruan in-app',
  ],
};

function parseVersionFromTag(tag?: string): string | null {
  if (!tag) return null;
  const cleaned = tag.trim().replace(/^v/i, '');
  return /^\d+\.\d+\.\d+/.test(cleaned) ? cleaned : null;
}

export async function GET() {
  try {
    let adminConfig: Partial<typeof DEFAULT_RELEASE> | null = null;
    try {
      const row = await prisma.systemSetting.findUnique({ where: { key: 'android_release' } });
      if (row?.value) {
        adminConfig = JSON.parse(row.value);
      }
    } catch {}

    let ghRelease: { version?: string; apkUrl?: string; publishedAt?: string } | null = null;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const ghRes = await fetch(
        'https://api.github.com/repos/abadijayacopier/sidkediren/releases/latest',
        {
          headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'SID-Kediren-App' },
          signal: controller.signal,
          next: { revalidate: 300 },
        }
      );
      clearTimeout(timer);

      if (ghRes.ok) {
        const data = await ghRes.json();
        const apkAsset = Array.isArray(data?.assets)
          ? data.assets.find((a: any) => String(a?.name || '').endsWith('.apk'))
          : null;
        ghRelease = {
          version: parseVersionFromTag(data?.tag_name) || undefined,
          apkUrl: apkAsset?.browser_download_url || undefined,
          publishedAt: data?.published_at ? String(data.published_at).slice(0, 10) : undefined,
        };
      }
    } catch {}

    const adminBuild = Number(adminConfig?.buildNumber || 0);
    const useAdminOverride = adminBuild >= DEFAULT_RELEASE.buildNumber;

    const latestVersion = useAdminOverride
      ? adminConfig?.latestVersion?.trim() || DEFAULT_RELEASE.latestVersion
      : ghRelease?.version || DEFAULT_RELEASE.latestVersion;

    const buildNumber = Math.max(adminBuild, DEFAULT_RELEASE.buildNumber);
    const forceUpdate = Boolean(adminConfig?.forceUpdate ?? DEFAULT_RELEASE.forceUpdate);
    const apkUrl =
      (useAdminOverride && adminConfig?.apkUrl?.trim()) ||
      ghRelease?.apkUrl ||
      DEFAULT_RELEASE.apkUrl;

    const releaseTitle =
      (useAdminOverride && adminConfig?.releaseTitle?.trim()) ||
      `Smart Desa Kediren v${latestVersion}`;

    const releaseDate =
      (useAdminOverride && adminConfig?.releaseDate?.trim()) ||
      ghRelease?.publishedAt ||
      DEFAULT_RELEASE.releaseDate;

    const changelog =
      useAdminOverride && Array.isArray(adminConfig?.changelog) && adminConfig.changelog.length > 0
        ? adminConfig.changelog
        : DEFAULT_RELEASE.changelog;

    return NextResponse.json({
      success: true,
      latestVersion,
      buildNumber,
      forceUpdate,
      releaseTitle,
      apkUrl,
      releaseDate,
      changelog,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: true,
        ...DEFAULT_RELEASE,
        fallbackError: error?.message,
      },
      { status: 200 }
    );
  }
}
