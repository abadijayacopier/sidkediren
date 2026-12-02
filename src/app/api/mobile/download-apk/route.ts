import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const UPSTREAM_APK_URL =
  'https://github.com/abadijayacopier/sidkediren/releases/latest/download/SID-Kediren-SmartDesa.apk';

/**
 * Branded download endpoint for Smart Desa Kediren Android APK.
 * Keeps all user-facing links under the village's own domain (/api/mobile/download-apk).
 */
export async function GET() {
  return NextResponse.redirect(UPSTREAM_APK_URL, { status: 302 });
}
