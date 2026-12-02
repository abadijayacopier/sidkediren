import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../theme/desa_theme.dart';
import '../../widgets/crud_widgets.dart';

/// Mode Preview Kartu Keluarga Standar Nasional Republik Indonesia (Dukcapil)
/// Mendukung pinch-to-zoom & geser (InteractiveViewer) agar seluruh kolom tabel
/// terbaca tajam seperti dokumen KK asli.
class KkNationalPreviewScreen extends StatefulWidget {
  final Map<String, dynamic> keluarga;

  const KkNationalPreviewScreen({
    super.key,
    required this.keluarga,
  });

  @override
  State<KkNationalPreviewScreen> createState() => _KkNationalPreviewScreenState();
}

class _KkNationalPreviewScreenState extends State<KkNationalPreviewScreen> {
  final TransformationController _transformCtrl = TransformationController();

  @override
  void dispose() {
    _transformCtrl.dispose();
    super.dispose();
  }

  String _fmtDate(dynamic raw) {
    if (raw == null) return '-';
    final s = raw.toString().trim();
    if (s.isEmpty) return '-';
    final parsed = DateTime.tryParse(s);
    if (parsed == null) return s.length >= 10 ? s.substring(0, 10) : s;
    final dd = parsed.day.toString().padLeft(2, '0');
    final mm = parsed.month.toString().padLeft(2, '0');
    return '$dd-$mm-${parsed.year}';
  }

  @override
  Widget build(BuildContext context) {
    final kk = widget.keluarga;
    final noKk = (kk['noKk'] ?? '-').toString();
    final members = ((kk['penduduk'] as List?) ?? [])
        .whereType<Map>()
        .map((e) => Map<String, dynamic>.from(e))
        .toList();

    Map<String, dynamic>? kepala;
    for (final m in members) {
      final shdk = (m['statusDalamKeluarga'] ?? '').toString().toUpperCase();
      if (shdk.contains('KEPALA') || m['nik'] == kk['kepalaKeluargaNik']) {
        kepala = m;
        break;
      }
    }
    kepala ??= members.isNotEmpty ? members.first : null;
    final namaKepala = (kepala?['namaLengkap'] ?? '-').toString().toUpperCase();
    final alamat = (kk['alamat'] ?? 'DESA KEDIREN').toString().toUpperCase();
    final dusun = (kk['dusun'] ?? 'KEDIREN').toString().toUpperCase();
    final rt = (kk['rt'] ?? '01').toString().padLeft(3, '0');
    final rw = (kk['rw'] ?? '01').toString().padLeft(3, '0');
    final desa = 'KEDIREN';
    final kecamatan = (kk['kecamatan'] ?? 'LEMBEYAN').toString().toUpperCase();
    final kabupaten = (kk['kabupaten'] ?? 'MAGETAN').toString().toUpperCase();
    final provinsi = (kk['provinsi'] ?? 'JAWA TIMUR').toString().toUpperCase();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Preview KK Nasional'),
        actions: [
          IconButton(
            tooltip: 'Reset Zoom',
            icon: const Icon(Icons.fit_screen_rounded),
            onPressed: () {
              HapticFeedback.lightImpact();
              _transformCtrl.value = Matrix4.identity();
            },
          ),
          IconButton(
            tooltip: 'Salin No. KK',
            icon: const Icon(Icons.copy_rounded),
            onPressed: () {
              Clipboard.setData(ClipboardData(text: noKk));
              showDesaSnack(context, 'No. KK disalin: $noKk');
            },
          ),
        ],
      ),
      body: Column(
        children: [
          // Hint Strip
          Container(
            width: double.infinity,
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
            color: context.desaPrimarySoft,
            child: Row(
              children: [
                Icon(Icons.pinch_rounded, size: 16, color: context.desaPrimary),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    'Cubit layar untuk memperbesar (zoom) & geser dokumen KK standar nasional.',
                    style: TextStyle(
                      fontSize: 11.5,
                      fontWeight: FontWeight.w700,
                      color: context.desaPrimary,
                    ),
                  ),
                ),
              ],
            ),
          ),

          Expanded(
            child: InteractiveViewer(
              transformationController: _transformCtrl,
              constrained: false,
              boundaryMargin: const EdgeInsets.all(24),
              minScale: 0.42,
              maxScale: 2.6,
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: _buildNationalKkSheet(
                  noKk: noKk,
                  namaKepala: namaKepala,
                  alamat: alamat,
                  dusun: dusun,
                  rt: rt,
                  rw: rw,
                  desa: desa,
                  kecamatan: kecamatan,
                  kabupaten: kabupaten,
                  provinsi: provinsi,
                  members: members,
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildNationalKkSheet({
    required String noKk,
    required String namaKepala,
    required String alamat,
    required String dusun,
    required String rt,
    required String rw,
    required String desa,
    required String kecamatan,
    required String kabupaten,
    required String provinsi,
    required List<Map<String, dynamic>> members,
  }) {
    const paperInk = Color(0xFF14191B);
    const borderInk = Color(0xFF1F4E46);
    const headerBg = Color(0xFFE7F2EE);
    const subHeaderBg = Color(0xFFF3F8F6);

    Widget metaRow(String label, String value) {
      return Padding(
        padding: const EdgeInsets.symmetric(vertical: 1.5),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            SizedBox(
              width: 148,
              child: Text(
                label,
                style: const TextStyle(fontSize: 10.5, fontWeight: FontWeight.w700, color: paperInk),
              ),
            ),
            const Text(': ', style: TextStyle(fontSize: 10.5, fontWeight: FontWeight.w700, color: paperInk)),
            Expanded(
              child: Text(
                value,
                style: const TextStyle(fontSize: 10.5, fontWeight: FontWeight.w800, color: paperInk),
              ),
            ),
          ],
        ),
      );
    }

    Widget cell(String text, {bool bold = false, TextAlign align = TextAlign.left}) {
      return Padding(
        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 5),
        child: Text(
          text,
          textAlign: align,
          style: TextStyle(
            fontSize: 9.8,
            fontWeight: bold ? FontWeight.w800 : FontWeight.w600,
            color: paperInk,
            height: 1.25,
          ),
        ),
      );
    }

    final displayRows = members.isEmpty
        ? <Map<String, dynamic>>[
            {
              'namaLengkap': '-',
              'nik': '-',
              'jenisKelamin': '-',
              'tempatLahir': '-',
              'tanggalLahir': null,
              'agama': '-',
              'pendidikanTerakhir': '-',
              'pekerjaan': '-',
              'statusPerkawinan': '-',
              'statusDalamKeluarga': '-',
            }
          ]
        : members;

    return Container(
      width: 960,
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: const Color(0xFFFCFDFB),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: borderInk, width: 2.2),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.14),
            blurRadius: 22,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          // Official National Header
          Row(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              Container(
                width: 60,
                height: 60,
                padding: const EdgeInsets.all(5),
                decoration: BoxDecoration(
                  color: headerBg,
                  shape: BoxShape.circle,
                  border: Border.all(color: const Color(0xFFC98A15), width: 1.8),
                ),
                child: ClipOval(
                  child: Image.asset('assets/icon/app_icon.png', fit: BoxFit.cover),
                ),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  children: [
                    const Text(
                      'KARTU KELUARGA',
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        fontSize: 22,
                        fontWeight: FontWeight.w900,
                        letterSpacing: 2.6,
                        color: paperInk,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      'No. $noKk',
                      textAlign: TextAlign.center,
                      style: const TextStyle(
                        fontSize: 15.5,
                        fontWeight: FontWeight.w900,
                        letterSpacing: 1.6,
                        color: borderInk,
                      ),
                    ),
                  ],
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                decoration: BoxDecoration(
                  color: headerBg,
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: borderInk.withValues(alpha: 0.4)),
                ),
                child: const Column(
                  children: [
                    Text('SID DIGITAL', style: TextStyle(fontSize: 9, fontWeight: FontWeight.w900, color: borderInk)),
                    Text('DESA KEDIREN', style: TextStyle(fontSize: 8.5, fontWeight: FontWeight.w700, color: paperInk)),
                  ],
                ),
              ),
            ],
          ),

          const SizedBox(height: 14),

          // Official 2-Column Household Header Metadata
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
            decoration: BoxDecoration(
              color: subHeaderBg,
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: borderInk.withValues(alpha: 0.35)),
            ),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: Column(
                    children: [
                      metaRow('Nama Kepala Keluarga', namaKepala),
                      metaRow('Alamat', '$alamat (DUSUN $dusun)'),
                      metaRow('RT / RW', '$rt / $rw'),
                      metaRow('Kode Pos', '63372'),
                    ],
                  ),
                ),
                const SizedBox(width: 24),
                Expanded(
                  child: Column(
                    children: [
                      metaRow('Desa / Kelurahan', desa),
                      metaRow('Kecamatan', kecamatan),
                      metaRow('Kabupaten / Kota', kabupaten),
                      metaRow('Provinsi', provinsi),
                    ],
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 12),

          // Table 1: Identitas Pribadi (Standar KK Nasional)
          Table(
            border: TableBorder.all(color: borderInk.withValues(alpha: 0.7), width: 0.9),
            columnWidths: const {
              0: FixedColumnWidth(32),
              1: FlexColumnWidth(2.1),
              2: FlexColumnWidth(1.8),
              3: FlexColumnWidth(1.15),
              4: FlexColumnWidth(1.25),
              5: FlexColumnWidth(1.15),
              6: FlexColumnWidth(0.95),
              7: FlexColumnWidth(1.35),
              8: FlexColumnWidth(1.55),
            },
            children: [
              TableRow(
                decoration: const BoxDecoration(color: headerBg),
                children: [
                  cell('No', bold: true, align: TextAlign.center),
                  cell('Nama Lengkap', bold: true, align: TextAlign.center),
                  cell('NIK', bold: true, align: TextAlign.center),
                  cell('Jenis Kelamin', bold: true, align: TextAlign.center),
                  cell('Tempat Lahir', bold: true, align: TextAlign.center),
                  cell('Tanggal Lahir', bold: true, align: TextAlign.center),
                  cell('Agama', bold: true, align: TextAlign.center),
                  cell('Pendidikan', bold: true, align: TextAlign.center),
                  cell('Jenis Pekerjaan', bold: true, align: TextAlign.center),
                ],
              ),
              TableRow(
                decoration: const BoxDecoration(color: subHeaderBg),
                children: List.generate(
                  9,
                  (i) => cell(i == 0 ? '' : '($i)', bold: true, align: TextAlign.center),
                ),
              ),
              ...List.generate(displayRows.length, (i) {
                final m = displayRows[i];
                final jk = m['jenisKelamin'] == 'P'
                    ? 'PEREMPUAN'
                    : m['jenisKelamin'] == 'L'
                        ? 'LAKI-LAKI'
                        : '-';
                return TableRow(
                  children: [
                    cell('${i + 1}', align: TextAlign.center),
                    cell((m['namaLengkap'] ?? '-').toString().toUpperCase(), bold: true),
                    cell((m['nik'] ?? '-').toString()),
                    cell(jk, align: TextAlign.center),
                    cell((m['tempatLahir'] ?? '-').toString().toUpperCase()),
                    cell(_fmtDate(m['tanggalLahir']), align: TextAlign.center),
                    cell((m['agama'] ?? '-').toString().toUpperCase(), align: TextAlign.center),
                    cell((m['pendidikanTerakhir'] ?? '-').toString().toUpperCase()),
                    cell((m['pekerjaan'] ?? '-').toString().toUpperCase()),
                  ],
                );
              }),
            ],
          ),

          const SizedBox(height: 12),

          // Table 2: Status Perkawinan, Hubungan Keluarga & Kewarganegaraan
          Table(
            border: TableBorder.all(color: borderInk.withValues(alpha: 0.7), width: 0.9),
            columnWidths: const {
              0: FixedColumnWidth(32),
              1: FlexColumnWidth(1.5),
              2: FlexColumnWidth(1.9),
              3: FlexColumnWidth(1.2),
              4: FlexColumnWidth(2.0),
            },
            children: [
              TableRow(
                decoration: const BoxDecoration(color: headerBg),
                children: [
                  cell('No', bold: true, align: TextAlign.center),
                  cell('Status Perkawinan', bold: true, align: TextAlign.center),
                  cell('Status Hubungan Dalam Keluarga', bold: true, align: TextAlign.center),
                  cell('Kewarganegaraan', bold: true, align: TextAlign.center),
                  cell('Wilayah / Dusun', bold: true, align: TextAlign.center),
                ],
              ),
              ...List.generate(displayRows.length, (i) {
                final m = displayRows[i];
                return TableRow(
                  children: [
                    cell('${i + 1}', align: TextAlign.center),
                    cell((m['statusPerkawinan'] ?? '-').toString().toUpperCase(), align: TextAlign.center),
                    cell((m['statusDalamKeluarga'] ?? 'ANGGOTA').toString().toUpperCase(), align: TextAlign.center),
                    cell('WNI', align: TextAlign.center),
                    cell('DUSUN $dusun RT $rt/RW $rw'),
                  ],
                );
              }),
            ],
          ),

          const SizedBox(height: 18),

          // Official Footer Signature Block
          Row(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Dikeluarkan Tanggal : ${formatShortDate(DateTime.now().toIso8601String())}',
                      style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w700, color: paperInk),
                    ),
                    const SizedBox(height: 4),
                    const Text(
                      'Dokumen pratinjau digital resmi dari Sistem Informasi Desa (SID) Kediren.',
                      style: TextStyle(fontSize: 9.5, color: Color(0xFF4A5854)),
                    ),
                  ],
                ),
              ),
              Expanded(
                child: Column(
                  children: [
                    const Text('KEPALA KELUARGA', style: TextStyle(fontSize: 10, fontWeight: FontWeight.w800, color: paperInk)),
                    const SizedBox(height: 36),
                    Text(
                      namaKepala,
                      style: const TextStyle(
                        fontSize: 10.5,
                        fontWeight: FontWeight.w900,
                        decoration: TextDecoration.underline,
                        color: paperInk,
                      ),
                    ),
                  ],
                ),
              ),
              const Expanded(
                child: Column(
                  children: [
                    Text('PEMERINTAH DESA KEDIREN', style: TextStyle(fontSize: 10, fontWeight: FontWeight.w800, color: paperInk)),
                    Text('KECAMATAN LEMBEYAN - MAGETAN', style: TextStyle(fontSize: 8.5, fontWeight: FontWeight.w700, color: borderInk)),
                    SizedBox(height: 24),
                    Text(
                      'TERVERIFIKASI DIGITAL SID',
                      style: TextStyle(
                        fontSize: 9.5,
                        fontWeight: FontWeight.w900,
                        color: borderInk,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
