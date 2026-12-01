import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

async function buildVillageKnowledgeContext() {
  const [profil, masterSurat, apbdesAgg, recentBerita, nextPosyandu, totalPenduduk] =
    await Promise.all([
      prisma.profilDesa.findFirst({ where: { id: 1 } }).catch(() => null),
      prisma.masterSurat
        .findMany({ where: { isActive: true }, select: { namaSurat: true, kodeSurat: true }, take: 20 })
        .catch(() => []),
      prisma.apbdesItem
        .aggregate({ _sum: { anggaran: true, realisasi: true } })
        .catch(() => ({ _sum: { anggaran: 0, realisasi: 0 } })),
      prisma.berita
        .findMany({ where: { isPublished: true }, orderBy: { tanggal: 'desc' }, take: 3, select: { judul: true, kategori: true } })
        .catch(() => []),
      prisma.jadwalPosyandu
        .findMany({ include: { posyandu: true }, orderBy: { tanggal: 'desc' }, take: 3 })
        .catch(() => []),
      prisma.penduduk.count({ where: { isHidup: true } }).catch(() => 0),
    ]);

  const namaDesa = profil?.namaDesa || 'Desa Kediren';
  const kecamatan = profil?.kecamatan || 'Lembeyan';
  const kabupaten = profil?.kabupaten || 'Magetan';
  const totalAnggaran = Number(apbdesAgg._sum.anggaran || 0);
  const totalRealisasi = Number(apbdesAgg._sum.realisasi || 0);

  return {
    namaDesa,
    kecamatan,
    kabupaten,
    alamat: profil?.alamat || 'Balai Desa Kediren, Kec. Lembeyan, Kab. Magetan',
    telepon: profil?.telepon || '085655620979',
    kepalaDesa: profil?.namaKepalaDesa || 'Kepala Desa Kediren',
    totalPenduduk,
    totalAnggaran,
    totalRealisasi,
    suratList: masterSurat.map((s) => `${s.namaSurat} (${s.kodeSurat})`),
    beritaList: recentBerita.map((b) => b.judul),
    posyanduList: nextPosyandu.map(
      (j) => `${j.posyandu.nama} (${new Date(j.tanggal).toLocaleDateString('id-ID')} ${j.waktu})`
    ),
  };
}

function generateSmartFallbackReply(
  question: string,
  ctx: Awaited<ReturnType<typeof buildVillageKnowledgeContext>>
): string {
  const q = question.toLowerCase();

  if (q.includes('surat') || q.includes('sktm') || q.includes('domisili') || q.includes('usaha') || q.includes('nikah') || q.includes('pindah')) {
    const daftar =
      ctx.suratList.length > 0
        ? ctx.suratList.slice(0, 8).join(', ')
        : 'Pengantar RT/RW, Domisili, SKTM, SKU, Kelahiran, Kematian, Pindah, dan Pengantar Nikah';
    return `Untuk layanan persuratan di ${ctx.namaDesa}, tersedia layanan: ${daftar}.\n\nCara pengajuan online:\n1. Masuk ke menu **Login → Portal Warga** (gunakan NIK & PIN 6 digit).\n2. Pilih menu **Buat Surat**, isi formulir keperluan.\n3. Setelah diverifikasi perangkat desa, surat siap diambil/dicetak dengan QR Code.\n\nSyarat umum: fotokopi/foto KTP dan Kartu Keluarga asli.`;
  }

  if (q.includes('lapor') || q.includes('aduan') || q.includes('keluhan') || q.includes('jalan') || q.includes('lampu')) {
    return `Anda dapat menyampaikan pengaduan atau aspirasi melalui menu **Lapor Warga (/lapor)**.\n\nSetiap laporan akan mendapat **Kode Tiket (contoh: LPR-2026-XXXX)** yang bisa dilacak statusnya kapan saja (Menunggu → Diproses → Selesai) langsung oleh Perangkat ${ctx.namaDesa}.`;
  }

  if (q.includes('apbdes') || q.includes('anggaran') || q.includes('dana desa') || q.includes('keuangan')) {
    const persen =
      ctx.totalAnggaran > 0 ? Math.round((ctx.totalRealisasi / ctx.totalAnggaran) * 100) : 0;
    return `Transparansi APBDes ${ctx.namaDesa} saat ini:\n• Total Anggaran: Rp ${ctx.totalAnggaran.toLocaleString('id-ID')}\n• Total Realisasi: Rp ${ctx.totalRealisasi.toLocaleString('id-ID')} (${persen}%)\n\nDetail lengkap per bidang & program kerja dapat dipantau di halaman **Transparansi (/transparansi)**.`;
  }

  if (q.includes('posyandu') || q.includes('balita') || q.includes('kms') || q.includes('stunting')) {
    const jadwal =
      ctx.posyanduList.length > 0
        ? ctx.posyanduList.join('; ')
        : 'Dilaksanakan rutin setiap bulan di masing-masing Posyandu Dusun';
    return `Layanan Posyandu & e-KMS Balita ${ctx.namaDesa} terintegrasi langsung dengan data kependudukan.\nJadwal tercatat: ${jadwal}.\nSilakan bawa buku KIA saat penimbangan bulanan.`;
  }

  if (q.includes('berita') || q.includes('info') || q.includes('kabar')) {
    const news =
      ctx.beritaList.length > 0
        ? ctx.beritaList.map((t, i) => `${i + 1}. ${t}`).join('\n')
        : 'Belum ada berita terbaru yang dipublikasikan.';
    return `Kabar terbaru Smart Desa ${ctx.namaDesa}:\n${news}\n\nBaca selengkapnya di menu **Berita Desa (/berita)**.`;
  }

  if (q.includes('jam') || q.includes('buka') || q.includes('alamat') || q.includes('kontak') || q.includes('admin') || q.includes('wa')) {
    return `Balai ${ctx.namaDesa} (${ctx.kecamatan}, ${ctx.kabupaten}):\n• Alamat: ${ctx.alamat}\n• Jam Pelayanan: Senin–Kamis (08.00–15.00 WIB), Jumat (08.00–11.30 WIB)\n• Kontak / WhatsApp Admin: ${ctx.telepon}\n\nKlik tombol **"Hubungkan Admin Desa"** di bawah jika ingin percakapan ini langsung diteruskan ke perangkat desa.`;
  }

  if (q.includes('pin') || q.includes('login') || q.includes('masuk') || q.includes('akun')) {
    return `Untuk masuk ke **Portal Warga**, gunakan **NIK (16 digit)** dan **PIN 6 digit**.\nJika belum memiliki PIN atau lupa PIN, silakan hubungi operator Balai ${ctx.namaDesa} (atau klik tombol Eskalasi Admin) untuk dibuatkan PIN baru dalam 1 menit.`;
  }

  return `Halo! Saya Asisten AI **Smart Desa ${ctx.namaDesa}** (${ctx.kecamatan}, ${ctx.kabupaten}).\n\nSaya bisa membantu seputar:\n• 📄 Persyaratan & cara pengajuan surat online\n• 📢 Cara mengirim & melacak **Lapor Warga**\n• 💰 Informasi Transparansi **APBDes**\n• 🩺 Jadwal **Posyandu & e-KMS**\n• 🏛️ Alamat, jam pelayanan & kontak Admin Desa\n\nSilakan ketik pertanyaan Anda atau klik **Hubungkan ke Admin Desa** untuk bantuan langsung.`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const message = String(body?.message || '').trim();
    const sessionCode = String(body?.sessionCode || '').trim() || `CHAT-${Date.now()}`;
    const pengirimNama = String(body?.pengirimNama || 'Warga Desa').trim();
    const pengirimNik = body?.pengirimNik ? String(body.pengirimNik).trim() : null;
    const pengirimRole = String(body?.pengirimRole || 'Warga').trim();
    const channel = String(body?.channel || 'WEB').trim();
    const escalate = Boolean(body?.escalate);

    if (!message && !escalate) {
      return NextResponse.json({ error: 'Pesan tidak boleh kosong.' }, { status: 400 });
    }

    // Upsert ChatSession
    let chatSession = await prisma.chatSession.findUnique({ where: { sessionCode } });
    if (!chatSession) {
      chatSession = await prisma.chatSession.create({
        data: {
          sessionCode,
          pengirimNama,
          pengirimNik,
          pengirimRole,
          channel,
          eskalasiAdmin: escalate,
          status: escalate ? 'Menunggu Admin' : 'Aktif',
        },
      });
    } else if (escalate) {
      chatSession = await prisma.chatSession.update({
        where: { id: chatSession.id },
        data: { eskalasiAdmin: true, status: 'Menunggu Admin' },
      });
    }

    if (escalate && !message) {
      const infoMsg =
        'Permintaan Anda telah diteruskan ke **Inbox Admin Desa Kediren**. Perangkat desa akan segera membalas langsung di sini atau menghubungi Anda.';
      await prisma.chatMessage.create({
        data: { sessionId: chatSession.id, sender: 'AI', content: infoMsg },
      });
      return NextResponse.json({
        success: true,
        sessionCode: chatSession.sessionCode,
        reply: infoMsg,
        mode: 'ESCALATED',
      });
    }

    // Save user message
    await prisma.chatMessage.create({
      data: {
        sessionId: chatSession.id,
        sender: 'USER',
        content: message,
      },
    });

    // Check Gemini API Key (SystemSetting('ai_chat') or env GEMINI_API_KEY)
    const aiSettingRow = await prisma.systemSetting
      .findUnique({ where: { key: 'ai_chat' } })
      .catch(() => null);
    let geminiKey = process.env.GEMINI_API_KEY || '';
    if (aiSettingRow?.value) {
      try {
        const parsed = JSON.parse(aiSettingRow.value);
        if (parsed.geminiApiKey) geminiKey = parsed.geminiApiKey;
      } catch {}
    }

    const ctx = await buildVillageKnowledgeContext();
    let replyText = '';
    let aiMode: 'GEMINI' | 'SMART_DESA_KB' = 'SMART_DESA_KB';

    if (geminiKey) {
      try {
        const systemPrompt = `Anda adalah Asisten AI Resmi Smart Desa ${ctx.namaDesa}, Kec. ${ctx.kecamatan}, Kab. ${ctx.kabupaten}. Jawab ramah, ringkas, akurat dalam Bahasa Indonesia berdasarkan data asli berikut:
- Alamat Balai Desa: ${ctx.alamat}, Kontak WA/Telp: ${ctx.telepon}, Kepala Desa: ${ctx.kepalaDesa}
- Penduduk aktif tercatat: ${ctx.totalPenduduk} jiwa
- Layanan Surat tersedia: ${ctx.suratList.join(', ') || 'Pengantar RT/RW, Domisili, SKTM, SKU, Kelahiran, Kematian, Nikah'}
- APBDes: Anggaran Rp ${ctx.totalAnggaran.toLocaleString('id-ID')}, Realisasi Rp ${ctx.totalRealisasi.toLocaleString('id-ID')}
- Berita terbaru: ${ctx.beritaList.join(' | ') || 'Belum ada'}
- Jadwal Posyandu: ${ctx.posyanduList.join(' | ') || 'Setiap bulan di dusun'}
- Fitur Portal: Pengajuan surat mandiri (/portal), Pengaduan Lapor (/lapor), Transparansi (/transparansi).
Jika warga meminta hal di luar data atau butuh tanda tangan/verifikasi langsung, arahkan untuk menekan tombol "Hubungkan Admin Desa".`;

        const gemRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  role: 'user',
                  parts: [{ text: `${systemPrompt}\n\nPertanyaan warga: ${message}` }],
                },
              ],
            }),
          }
        );

        if (gemRes.ok) {
          const gemData = await gemRes.json();
          const candidate = gemData?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (candidate) {
            replyText = candidate.trim();
            aiMode = 'GEMINI';
          }
        }
      } catch (e) {
        console.error('Gemini API fallback triggered:', e);
      }
    }

    if (!replyText) {
      replyText = generateSmartFallbackReply(message, ctx);
    }

    await prisma.chatMessage.create({
      data: {
        sessionId: chatSession.id,
        sender: 'AI',
        content: replyText,
      },
    });

    return NextResponse.json({
      success: true,
      sessionCode: chatSession.sessionCode,
      reply: replyText,
      mode: aiMode,
    });
  } catch (error: any) {
    console.error('Chat AI API Error:', error);
    return NextResponse.json(
      { error: 'Gagal memproses pesan asisten AI.', details: error.message },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sessionCode = searchParams.get('sessionCode');
  if (!sessionCode) return NextResponse.json({ messages: [] });

  const session = await prisma.chatSession.findUnique({
    where: { sessionCode },
    include: { messages: { orderBy: { createdAt: 'asc' } } },
  });

  if (!session) return NextResponse.json({ messages: [] });

  return NextResponse.json({
    sessionCode: session.sessionCode,
    status: session.status,
    eskalasiAdmin: session.eskalasiAdmin,
    messages: session.messages.map((m) => ({
      id: m.id,
      sender: m.sender,
      content: m.content,
      createdAt: m.createdAt.toISOString(),
    })),
  });
}
