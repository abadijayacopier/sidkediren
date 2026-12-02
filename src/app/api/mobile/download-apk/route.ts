import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const REPO_RELEASE_BASE =
  'https://github.com/abadijayacopier/sidkediren/releases';

/**
 * Branded download endpoint for Smart Desa Kediren Android APK.
 * Keeps all user-facing links under the village's own domain (/api/mobile/download-apk).
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawVer = (searchParams.get('v') || '').trim().replace(/^v/i, '');
  const isValidSemver = /^\d+\.\d+\.\d+$/.test(rawVer);

  const targetUrl = isValidSemver
    ? `${REPO_RELEASE_BASE}/download/v${rawVer}/SID-Kediren-SmartDesa.apk`
    : `${REPO_RELEASE_BASE}/latest/download/SID-Kediren-SmartDesa.apk`;

  return NextResponse.redirect(targetUrl, {
    status: 302,
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    },
  });
}
