'use server';

import prisma from '@/lib/prisma';
import { auth } from '@/auth';
import { revalidatePath } from 'next/cache';
import { recordActivityLog } from '@/app/actions/activity-log';

export async function getSystemSetting<T = Record<string, any>>(
  key: string,
  fallback: T
): Promise<T> {
  try {
    const row = await prisma.systemSetting.findUnique({ where: { key } });
    if (!row?.value) return fallback;
    return { ...fallback, ...JSON.parse(row.value) };
  } catch (err) {
    console.error(`Failed to read system setting "${key}":`, err);
    return fallback;
  }
}

export async function saveSystemSetting(key: string, value: Record<string, any>) {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: 'Unauthorized' };
  }

  try {
    await prisma.systemSetting.upsert({
      where: { key },
      create: { key, value: JSON.stringify(value) },
      update: { value: JSON.stringify(value) },
    });
    await recordActivityLog({
      module: 'PENGATURAN',
      action: 'UPDATE',
      summary: `Memperbarui konfigurasi sistem modul "${key.toUpperCase()}".`,
    });
    revalidatePath('/admin/settings');
    revalidatePath(`/admin/settings/${key}`);
    return { success: true };
  } catch (err: any) {
    console.error(`Failed to save system setting "${key}":`, err);
    return { success: false, error: err.message || 'Gagal menyimpan pengaturan.' };
  }
}

export async function testTelegramBot(botToken: string, chatId: string) {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: 'Unauthorized' };
  }

  if (!botToken.trim() || !chatId.trim()) {
    return { success: false, error: 'Bot Token dan Chat ID wajib diisi.' };
  }

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${encodeURIComponent(botToken.trim())}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId.trim(),
          text: `✅ *Tes Koneksi SID Desa Kediren*\nBot Telegram berhasil terhubung ke database Neon.\nWaktu: ${new Date().toLocaleString('id-ID')}`,
          parse_mode: 'Markdown',
        }),
      }
    );

    const data = await res.json();
    if (!res.ok || !data.ok) {
      return {
        success: false,
        error: data.description || 'Gagal mengirim pesan. Periksa Bot Token & Chat ID.',
      };
    }

    return { success: true, message: 'Pesan tes berhasil dikirim ke Telegram!' };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Gagal menghubungi server Telegram API.',
    };
  }
}

export async function getSystemHealth() {
  const start = Date.now();
  try {
    const [
      profil,
      pendudukCount,
      usersCount,
      sheetsConfig,
      settingsRows,
      sizeRow,
    ] = await Promise.all([
      prisma.profilDesa.findFirst({ where: { id: 1 } }),
      prisma.penduduk.count({ where: { isHidup: true } }),
      prisma.pengguna.count({ where: { isActive: true } }),
      prisma.googleSheetsConfig.findUnique({ where: { id: 1 } }),
      prisma.systemSetting.findMany(),
      prisma.$queryRaw<Array<{ size_mb: string | number | null }>>`
        SELECT ROUND(pg_database_size(current_database())::numeric / 1024 / 1024, 2) AS size_mb
      `.catch(() => []),
    ]);

    const latencyMs = Date.now() - start;
    const settingsMap = new Map<string, any>();
    for (const row of settingsRows) {
      try {
        settingsMap.set(row.key, JSON.parse(row.value));
      } catch {
        settingsMap.set(row.key, {});
      }
    }

    const telegramCfg = settingsMap.get('telegram');
    const whatsappCfg = settingsMap.get('whatsapp');
    const twoFaCfg = settingsMap.get('2fa');
    const printerCfg = settingsMap.get('printer');
    const cloudflareCfg = settingsMap.get('cloudflare');

    return {
      ok: true,
      latencyMs,
      dbSize: sizeRow?.[0]?.size_mb ? `${sizeRow[0].size_mb} MB` : 'Terkoneksi',
      namaDesa: profil?.namaDesa || 'Desa Kediren',
      pendudukCount,
      usersCount,
      statuses: {
        profil: profil?.alamat && profil?.namaKepalaDesa ? 'Lengkap' : 'Perlu Dilengkapi',
        sheets: sheetsConfig?.spreadsheetUrl
          ? 'Tersinkron'
          : sheetsConfig?.webAppUrl
            ? 'Siap Sync'
            : 'Belum Diatur',
        telegram: telegramCfg?.botToken && telegramCfg?.chatId ? 'Aktif' : 'Belum Diatur',
        whatsapp: whatsappCfg?.apiUrl || whatsappCfg?.senderNumber ? 'Aktif' : 'Belum Diatur',
        twoFa: twoFaCfg?.enabled ? 'Aktif' : 'Nonaktif',
        printer: printerCfg?.paperSize ? `${printerCfg.paperSize} (${printerCfg.orientation || 'Portrait'})` : 'Default A4',
        cloudflare: cloudflareCfg?.domain ? 'Terkonfigurasi' : 'Vercel Edge SSL',
      },
    };
  } catch (err: any) {
    return {
      ok: false,
      latencyMs: Date.now() - start,
      dbSize: '-',
      namaDesa: 'Desa Kediren',
      pendudukCount: 0,
      usersCount: 0,
      error: err.message,
      statuses: {
        profil: 'Periksa DB',
        sheets: 'Belum Diatur',
        telegram: 'Belum Diatur',
        whatsapp: 'Belum Diatur',
        twoFa: 'Nonaktif',
        printer: 'Default A4',
        cloudflare: 'Vercel Edge SSL',
      },
    };
  }
}
