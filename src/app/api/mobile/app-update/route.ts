import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import {
  APP_BUILD,
  APP_CHANGELOG,
  APP_RELEASE_DATE,
  APP_RELEASE_TITLE,
  APP_VERSION,
  DEFAULT_APK_URL,
} from '@/lib/app-version';
import { requireMobileAuth, logMobileActivity } from '@/lib/mobile-auth';

export const dynamic = 'force-dynamic';

const DEFAULT_RELEASE = {
  latestVersion: APP_VERSION,
  buildNumber: APP_BUILD,
  forceUpdate: false,
  releaseTitle: APP_RELEASE_TITLE,
  apkUrl: DEFAULT_APK_URL,
  releaseDate: APP_RELEASE_DATE,
  changelog: APP_CHANGELOG,
};

function parseVersionFromTag(tag?: string): string | null {
  if (!tag) return null;
  const cleaned = tag.trim().replace(/^v/i, '');
  return /^\d+\.\d+\.\d+/.test(cleaned) ? cleaned : null;
}

function compareSemver(a: string, b: string): number {
  const pa = a.split('.').map((s) => parseInt(s.replace(/\D/g, ''), 10) || 0);
  const pb = b.split('.').map((s) => parseInt(s.replace(/\D/g, ''), 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const va = pa[i] || 0;
    const vb = pb[i] || 0;
    if (va !== vb) return va > vb ? 1 : -1;
  }
  return 0;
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
          cache: 'no-store',
        }
      );
      clearTimeout(timer);

      if (ghRes.ok) {
        const data = await ghRes.json();
        const apkAsset = Array.isArray(data?.assets)
          ? data.assets.find((a: any) => String(a?.name || '').endsWith('.apk'))
          : null;
        if (apkAsset) {
          ghRelease = {
            version: parseVersionFromTag(data?.tag_name) || undefined,
            apkUrl: apkAsset?.browser_download_url || undefined,
            publishedAt: data?.published_at ? String(data.published_at).slice(0, 10) : undefined,
          };
        }
      }
    } catch {}

    const adminBuild = Number(adminConfig?.buildNumber || 0);
    const useAdminOverride = adminBuild >= DEFAULT_RELEASE.buildNumber;

    // Prevent announcing a version before its release APK is actually published
    // (CI takes ~5 minutes after Vercel deploys app-version.ts).
    const releaseStillBuilding =
      !useAdminOverride &&
      Boolean(ghRelease?.version) &&
      compareSemver(ghRelease!.version!, DEFAULT_RELEASE.latestVersion) < 0;

    let latestVersion = DEFAULT_RELEASE.latestVersion;
    if (useAdminOverride && adminConfig?.latestVersion?.trim()) {
      latestVersion = adminConfig.latestVersion.trim();
    } else if (releaseStillBuilding && ghRelease?.version) {
      latestVersion = ghRelease.version;
    } else if (ghRelease?.version && compareSemver(ghRelease.version, DEFAULT_RELEASE.latestVersion) >= 0) {
      latestVersion = ghRelease.version;
    }

    const buildNumber = releaseStillBuilding
      ? Math.max(1, DEFAULT_RELEASE.buildNumber - 1)
      : Math.max(adminBuild, DEFAULT_RELEASE.buildNumber);
    const forceUpdate = Boolean(adminConfig?.forceUpdate ?? DEFAULT_RELEASE.forceUpdate);
    const adminApkUrl = useAdminOverride ? adminConfig?.apkUrl?.trim() : '';
    const versionedDefaultApkUrl = `${DEFAULT_RELEASE.apkUrl}?v=${encodeURIComponent(latestVersion)}`;
    const apkUrl =
      adminApkUrl && !adminApkUrl.toLowerCase().includes('github.com')
        ? adminApkUrl
        : versionedDefaultApkUrl;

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

    return NextResponse.json(
      {
        success: true,
        latestVersion,
        buildNumber,
        forceUpdate,
        releaseTitle,
        apkUrl,
        releaseDate,
        changelog,
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        },
      }
    );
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

export async function PUT(request: Request) {
  const auth = requireMobileAuth(request, { pengurusOnly: true, module: 'pengaturan' });
  if ('error' in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const latestVersion = String(body?.latestVersion || APP_VERSION).trim();
    const buildNumber = Number(body?.buildNumber || APP_BUILD);
    const forceUpdate = Boolean(body?.forceUpdate);
    const releaseTitle = String(body?.releaseTitle || `Smart Desa Kediren v${latestVersion}`).trim();
    const apkUrl = String(body?.apkUrl || DEFAULT_APK_URL).trim();
    const changelog = Array.isArray(body?.changelog)
      ? body.changelog.map((e: unknown) => String(e).trim()).filter(Boolean)
      : APP_CHANGELOG;

    const payload = {
      latestVersion,
      buildNumber,
      forceUpdate,
      releaseTitle,
      apkUrl,
      releaseDate: new Date().toISOString().slice(0, 10),
      changelog: changelog.length > 0 ? changelog : APP_CHANGELOG,
    };

    await prisma.systemSetting.upsert({
      where: { key: 'android_release' },
      create: { key: 'android_release', value: JSON.stringify(payload) },
      update: { value: JSON.stringify(payload) },
    });

    await logMobileActivity(user, 'PENGATURAN', 'UPDATE', `Perbarui konfigurasi rilis Android v${latestVersion} (Build ${buildNumber})`);
    return NextResponse.json({ success: true, data: payload });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
