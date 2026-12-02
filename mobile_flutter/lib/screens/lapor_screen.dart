import 'dart:convert';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:geolocator/geolocator.dart';
import 'package:image_picker/image_picker.dart';
import 'package:url_launcher/url_launcher.dart';
import '../services/api_service.dart';
import '../theme/desa_theme.dart';
import '../widgets/crud_widgets.dart';

class LaporScreen extends StatefulWidget {
  final MobileUser user;

  const LaporScreen({super.key, required this.user});

  @override
  State<LaporScreen> createState() => LaporScreenState();
}

class LaporScreenState extends State<LaporScreen> {
  bool _loading = true;
  List<dynamic> _items = [];
  String? _error;
  String _statusFilter = 'Semua';
  final _searchCtrl = TextEditingController();
  final _picker = ImagePicker();

  bool get _isStaff => widget.user.isPengurus;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final res = await ApiService.fetchLapor(
        q: _searchCtrl.text.trim(),
        status: _statusFilter,
      );
      if (mounted) {
        if (res['success'] == false && res['data'] == null) {
          setState(() {
            _error = (res['error'] ?? 'Gagal memuat daftar laporan.').toString();
            _loading = false;
          });
        } else {
          setState(() {
            _items = (res['data'] as List<dynamic>?) ?? [];
            _loading = false;
          });
        }
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _error = 'Gagal memuat laporan: $e';
          _loading = false;
        });
      }
    }
  }

  ({double lat, double lng})? _extractGps(String? lokasi) {
    if (lokasi == null || lokasi.isEmpty) return null;
    final match = RegExp(r'(-?\d{1,2}\.\d{3,})\s*,\s*(-?\d{1,3}\.\d{3,})').firstMatch(lokasi);
    if (match == null) return null;
    final lat = double.tryParse(match.group(1) ?? '');
    final lng = double.tryParse(match.group(2) ?? '');
    if (lat == null || lng == null) return null;
    return (lat: lat, lng: lng);
  }

  Uint8List? _decodeDataUrl(String? raw) {
    if (raw == null || raw.isEmpty) return null;
    if (!raw.startsWith('data:image/')) return null;
    final commaIdx = raw.indexOf(',');
    if (commaIdx < 0) return null;
    try {
      return base64Decode(raw.substring(commaIdx + 1));
    } catch (_) {
      return null;
    }
  }

  Widget? _buildFotoPreviewWidget(String? raw, {double height = 160}) {
    if (raw == null || raw.trim().isEmpty) return null;
    final bytes = _decodeDataUrl(raw);
    if (bytes != null) {
      return ClipRRect(
        borderRadius: BorderRadius.circular(14),
        child: Image.memory(
          bytes,
          height: height,
          width: double.infinity,
          fit: BoxFit.cover,
        ),
      );
    }
    if (raw.startsWith('http')) {
      return ClipRRect(
        borderRadius: BorderRadius.circular(14),
        child: Image.network(
          raw,
          height: height,
          width: double.infinity,
          fit: BoxFit.cover,
          errorBuilder: (_, __, ___) => const SizedBox.shrink(),
        ),
      );
    }
    return null;
  }

  void _openFullImageDialog(String raw, String title) {
    final bytes = _decodeDataUrl(raw);
    showDialog<void>(
      context: context,
      builder: (ctx) => Dialog(
        backgroundColor: Colors.black,
        insetPadding: const EdgeInsets.all(12),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        child: Stack(
          children: [
            InteractiveViewer(
              minScale: 0.8,
              maxScale: 3.5,
              child: bytes != null
                  ? Image.memory(bytes, fit: BoxFit.contain)
                  : Image.network(raw, fit: BoxFit.contain),
            ),
            Positioned(
              top: 8,
              right: 8,
              child: CircleAvatar(
                backgroundColor: Colors.black54,
                child: IconButton(
                  icon: const Icon(Icons.close_rounded, color: Colors.white),
                  onPressed: () => Navigator.pop(ctx),
                ),
              ),
            ),
            Positioned(
              left: 12,
              right: 56,
              top: 14,
              child: Text(
                title,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.w800),
              ),
            ),
          ],
        ),
      ),
    );
  }

  void openCreateSheet() {
    final judulCtrl = TextEditingController();
    final isiCtrl = TextEditingController();
    final lokasiCtrl = TextEditingController();
    final hpCtrl = TextEditingController();
    String kategori = 'Infrastruktur';
    bool submitting = false;
    bool gettingGps = false;
    String? formError;
    Uint8List? pickedBytes;
    String? fotoDataUrl;
    double? gpsLat;
    double? gpsLng;
    double? gpsAccuracy;

    Future<void> captureGps(StateSetter setModalState) async {
      if (gettingGps) return;
      HapticFeedback.lightImpact();
      setModalState(() {
        gettingGps = true;
        formError = null;
      });
      try {
        final serviceEnabled = await Geolocator.isLocationServiceEnabled();
        if (!serviceEnabled) {
          setModalState(() {
            gettingGps = false;
            formError = 'GPS perangkat nonaktif. Aktifkan Lokasi (GPS) terlebih dahulu.';
          });
          return;
        }
        var permission = await Geolocator.checkPermission();
        if (permission == LocationPermission.denied) {
          permission = await Geolocator.requestPermission();
        }
        if (permission == LocationPermission.denied || permission == LocationPermission.deniedForever) {
          setModalState(() {
            gettingGps = false;
            formError = 'Izin akses lokasi GPS ditolak. Izinkan di Pengaturan HP.';
          });
          return;
        }
        final pos = await Geolocator.getCurrentPosition(
          locationSettings: const LocationSettings(
            accuracy: LocationAccuracy.high,
            timeLimit: Duration(seconds: 15),
          ),
        );
        setModalState(() {
          gpsLat = pos.latitude;
          gpsLng = pos.longitude;
          gpsAccuracy = pos.accuracy;
          gettingGps = false;
          if (lokasiCtrl.text.trim().isEmpty) {
            lokasiCtrl.text = 'GPS: ${pos.latitude.toStringAsFixed(6)}, ${pos.longitude.toStringAsFixed(6)}';
          }
        });
      } catch (e) {
        setModalState(() {
          gettingGps = false;
          formError = 'Gagal mengambil titik GPS: $e';
        });
      }
    }

    Future<void> pickPhoto(ImageSource source, StateSetter setModalState) async {
      HapticFeedback.lightImpact();
      try {
        final file = await _picker.pickImage(
          source: source,
          maxWidth: 1080,
          maxHeight: 1080,
          imageQuality: 72,
        );
        if (file == null) return;
        final bytes = await file.readAsBytes();
        final b64 = base64Encode(bytes);
        setModalState(() {
          pickedBytes = bytes;
          fotoDataUrl = 'data:image/jpeg;base64,$b64';
          formError = null;
        });
        // Auto-lock GPS when taking camera photo if GPS not yet captured
        if (source == ImageSource.camera && gpsLat == null) {
          await captureGps(setModalState);
        }
      } catch (e) {
        setModalState(() => formError = 'Gagal mengambil foto: $e');
      }
    }

    showDesaFormSheet<void>(
      context,
      title: 'Kirim Laporan + Foto & GPS',
      subtitle: 'Lampirkan foto bukti & titik lokasi GPS untuk penanganan cepat',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (formError != null) ...[
            Container(
              padding: const EdgeInsets.all(11),
              decoration: BoxDecoration(
                color: DesaColors.goRed.withValues(alpha: 0.12),
                borderRadius: BorderRadius.circular(14),
              ),
              child: Text(
                formError!,
                style: const TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w700,
                  color: DesaColors.goRed,
                ),
              ),
            ),
            const SizedBox(height: 12),
          ],

          // ── Foto Bukti (Kamera / Galeri) ──
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: ctx.desaSurfaceAlt,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: ctx.desaBorder),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Icon(Icons.camera_alt_rounded, size: 17, color: ctx.desaPrimary),
                    const SizedBox(width: 6),
                    Text(
                      'Foto Bukti Kejadian',
                      style: TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: ctx.desaInk),
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                if (pickedBytes != null) ...[
                  Stack(
                    children: [
                      ClipRRect(
                        borderRadius: BorderRadius.circular(14),
                        child: Image.memory(
                          pickedBytes!,
                          height: 168,
                          width: double.infinity,
                          fit: BoxFit.cover,
                        ),
                      ),
                      if (gpsLat != null && gpsLng != null)
                        Positioned(
                          left: 8,
                          bottom: 8,
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                            decoration: BoxDecoration(
                              color: Colors.black.withValues(alpha: 0.72),
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                const Icon(Icons.my_location_rounded, size: 12, color: Color(0xFF2BC48A)),
                                const SizedBox(width: 4),
                                Text(
                                  '${gpsLat!.toStringAsFixed(5)}, ${gpsLng!.toStringAsFixed(5)}',
                                  style: const TextStyle(color: Colors.white, fontSize: 10.5, fontWeight: FontWeight.w700),
                                ),
                              ],
                            ),
                          ),
                        ),
                      Positioned(
                        top: 8,
                        right: 8,
                        child: CircleAvatar(
                          radius: 16,
                          backgroundColor: Colors.black54,
                          child: IconButton(
                            padding: EdgeInsets.zero,
                            icon: const Icon(Icons.close_rounded, color: Colors.white, size: 17),
                            onPressed: () => setModalState(() {
                              pickedBytes = null;
                              fotoDataUrl = null;
                            }),
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                ],
                Row(
                  children: [
                    Expanded(
                      child: OutlinedButton.icon(
                        style: OutlinedButton.styleFrom(minimumSize: const Size(0, 42)),
                        onPressed: () => pickPhoto(ImageSource.camera, setModalState),
                        icon: const Icon(Icons.photo_camera_rounded, size: 17),
                        label: const Text('Kamera', style: TextStyle(fontSize: 12.5)),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: OutlinedButton.icon(
                        style: OutlinedButton.styleFrom(minimumSize: const Size(0, 42)),
                        onPressed: () => pickPhoto(ImageSource.gallery, setModalState),
                        icon: const Icon(Icons.photo_library_rounded, size: 17),
                        label: const Text('Galeri', style: TextStyle(fontSize: 12.5)),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),

          const SizedBox(height: 12),

          // ── GPS Lokasi Terintegrasi ──
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: gpsLat != null ? ctx.desaPrimarySoft : ctx.desaSurfaceAlt,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(
                color: gpsLat != null ? ctx.desaPrimary.withValues(alpha: 0.45) : ctx.desaBorder,
              ),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Row(
                  children: [
                    Icon(
                      gpsLat != null ? Icons.gps_fixed_rounded : Icons.gps_not_fixed_rounded,
                      size: 17,
                      color: ctx.desaPrimary,
                    ),
                    const SizedBox(width: 6),
                    Expanded(
                      child: Text(
                        gpsLat != null
                            ? 'GPS Terkunci (${gpsLat!.toStringAsFixed(5)}, ${gpsLng!.toStringAsFixed(5)})'
                            : 'Titik Lokasi GPS Otomatis',
                        style: TextStyle(
                          fontSize: 12.5,
                          fontWeight: FontWeight.w800,
                          color: gpsLat != null ? ctx.desaPrimary : ctx.desaInk,
                        ),
                      ),
                    ),
                    if (gpsAccuracy != null)
                      Text(
                        '±${gpsAccuracy!.toStringAsFixed(0)}m',
                        style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: ctx.desaMuted),
                      ),
                  ],
                ),
                const SizedBox(height: 8),
                ElevatedButton.icon(
                  style: ElevatedButton.styleFrom(
                    minimumSize: const Size(0, 42),
                    backgroundColor: DesaColors.goTealDark,
                  ),
                  onPressed: gettingGps ? null : () => captureGps(setModalState),
                  icon: gettingGps
                      ? const SizedBox(
                          width: 15,
                          height: 15,
                          child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                        )
                      : const Icon(Icons.my_location_rounded, size: 17),
                  label: Text(
                    gettingGps
                        ? 'Mengambil Koordinat GPS...'
                        : gpsLat != null
                            ? 'Perbarui Titik GPS'
                            : 'Ambil Titik GPS Sekarang',
                    style: const TextStyle(fontSize: 12.5),
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 12),

          DropdownButtonFormField<String>(
            initialValue: kategori,
            isExpanded: true,
            decoration: const InputDecoration(labelText: 'Kategori Laporan'),
            items: const [
              DropdownMenuItem(value: 'Infrastruktur', child: Text('Infrastruktur / Jalan', overflow: TextOverflow.ellipsis)),
              DropdownMenuItem(value: 'Pelayanan', child: Text('Pelayanan Publik', overflow: TextOverflow.ellipsis)),
              DropdownMenuItem(value: 'Keamanan', child: Text('Keamanan & Ketertiban', overflow: TextOverflow.ellipsis)),
              DropdownMenuItem(value: 'Kesehatan', child: Text('Kesehatan & Posyandu', overflow: TextOverflow.ellipsis)),
              DropdownMenuItem(value: 'Sosial', child: Text('Sosial & Bansos', overflow: TextOverflow.ellipsis)),
              DropdownMenuItem(value: 'Lainnya', child: Text('Aspirasi Lainnya', overflow: TextOverflow.ellipsis)),
            ],
            onChanged: (v) {
              if (v != null) setModalState(() => kategori = v);
            },
          ),
          const SizedBox(height: 10),
          TextField(
            controller: judulCtrl,
            textInputAction: TextInputAction.next,
            decoration: const InputDecoration(
              labelText: 'Judul Singkat *',
              hintText: 'Contoh: Lampu PJU RT 02 padam',
            ),
          ),
          const SizedBox(height: 10),
          TextField(
            controller: lokasiCtrl,
            textInputAction: TextInputAction.next,
            decoration: const InputDecoration(labelText: 'Keterangan Lokasi / Dusun / RT'),
          ),
          const SizedBox(height: 10),
          TextField(
            controller: hpCtrl,
            keyboardType: TextInputType.phone,
            textInputAction: TextInputAction.next,
            decoration: const InputDecoration(labelText: 'No. HP / WhatsApp (opsional)'),
          ),
          const SizedBox(height: 10),
          TextField(
            controller: isiCtrl,
            maxLines: 3,
            decoration: const InputDecoration(labelText: 'Uraian Lengkap Laporan *'),
          ),
          const SizedBox(height: 16),
          ElevatedButton.icon(
            onPressed: submitting
                ? null
                : () async {
                    if (judulCtrl.text.trim().isEmpty || isiCtrl.text.trim().isEmpty) {
                      setModalState(() => formError = 'Judul dan uraian laporan wajib diisi.');
                      return;
                    }
                    setModalState(() {
                      submitting = true;
                      formError = null;
                    });
                    final res = await ApiService.submitLapor(
                      kategori: kategori,
                      judul: judulCtrl.text,
                      isiLaporan: isiCtrl.text,
                      lokasi: lokasiCtrl.text,
                      pelaporHp: hpCtrl.text,
                      fotoBukti: fotoDataUrl,
                      latitude: gpsLat,
                      longitude: gpsLng,
                    );
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      final tiket = res['data']?['kodeTiket'] ?? '';
                      showDesaSnack(context, 'Laporan terkirim! Tiket: $tiket');
                      _load();
                    } else {
                      setModalState(() {
                        submitting = false;
                        formError = (res['error'] ?? 'Gagal mengirim laporan.').toString();
                      });
                    }
                  },
            icon: submitting
                ? const SizedBox(
                    width: 16,
                    height: 16,
                    child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                  )
                : const Icon(Icons.campaign_rounded, size: 18),
            label: Text(submitting ? 'Mengirim Laporan...' : 'Kirim Laporan'),
          ),
        ],
      ),
    );
  }

  void _openTanggapiSheet(Map<String, dynamic> item) {
    String status = (item['status'] ?? 'Diproses').toString();
    if (!['Menunggu', 'Diproses', 'Selesai', 'Ditolak'].contains(status)) {
      status = 'Diproses';
    }
    String prioritas = (item['prioritas'] ?? 'Normal').toString();
    if (!['Rendah', 'Normal', 'Tinggi', 'Darurat'].contains(prioritas)) {
      prioritas = 'Normal';
    }
    final tanggapanCtrl = TextEditingController(text: (item['tanggapanAdmin'] ?? '').toString());
    bool saving = false;

    showDesaFormSheet<void>(
      context,
      title: 'Tanggapi Laporan Warga',
      subtitle: '${item['kodeTiket']} — ${item['judul']}',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          DropdownButtonFormField<String>(
            initialValue: status,
            decoration: const InputDecoration(labelText: 'Status Penanganan'),
            items: const ['Menunggu', 'Diproses', 'Selesai', 'Ditolak']
                .map((s) => DropdownMenuItem(value: s, child: Text(s)))
                .toList(),
            onChanged: (v) {
              if (v != null) setModalState(() => status = v);
            },
          ),
          const SizedBox(height: 10),
          DropdownButtonFormField<String>(
            initialValue: prioritas,
            decoration: const InputDecoration(labelText: 'Prioritas'),
            items: const ['Rendah', 'Normal', 'Tinggi', 'Darurat']
                .map((p) => DropdownMenuItem(value: p, child: Text(p)))
                .toList(),
            onChanged: (v) {
              if (v != null) setModalState(() => prioritas = v);
            },
          ),
          const SizedBox(height: 10),
          TextField(
            controller: tanggapanCtrl,
            maxLines: 3,
            decoration: const InputDecoration(labelText: 'Tanggapan Resmi Pemerintah Desa'),
          ),
          const SizedBox(height: 16),
          ElevatedButton.icon(
            onPressed: saving
                ? null
                : () async {
                    setModalState(() => saving = true);
                    final res = await ApiService.patchJson('/api/mobile/lapor', {
                      'id': item['id'],
                      'status': status,
                      'prioritas': prioritas,
                      'tanggapanAdmin': tanggapanCtrl.text.trim(),
                    });
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      showDesaSnack(context, 'Tanggapan laporan berhasil disimpan.');
                      _load();
                    } else {
                      setModalState(() => saving = false);
                      showDesaSnack(context, (res['error'] ?? 'Gagal memperbarui').toString(), isError: true);
                    }
                  },
            icon: const Icon(Icons.check_circle_rounded, size: 18),
            label: Text(saving ? 'Menyimpan...' : 'Simpan Tanggapan'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const DesaShimmerList();
    }
    if (_error != null) {
      return DesaErrorState(message: _error!, onRetry: _load);
    }

    return RefreshIndicator(
      color: DesaColors.forest,
      onRefresh: _load,
      child: ListView(
        primary: false,
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 108),
        children: [
          DesaSearchBar(
            controller: _searchCtrl,
            hintText: 'Cari tiket, judul, atau pelapor...',
            onSubmitted: _load,
          ),
          const SizedBox(height: 10),
          DesaChipFilter(
            options: const ['Semua', 'Menunggu', 'Diproses', 'Selesai', 'Ditolak'],
            selected: _statusFilter,
            onSelected: (v) {
              setState(() => _statusFilter = v);
              _load();
            },
          ),
          const SizedBox(height: 12),
          if (_items.isEmpty)
            DesaEmptyState(
              icon: Icons.campaign_outlined,
              title: 'Belum Ada Laporan',
              subtitle: _isStaff
                  ? 'Laporan pengaduan dan aspirasi warga beserta foto & GPS akan tampil di sini.'
                  : 'Laporkan keluhan infrastruktur atau aspirasi lengkap dengan foto bukti & titik GPS.',
              actionLabel: 'Buat Laporan',
              onAction: openCreateSheet,
            )
          else
            ..._items.map((raw) {
              final item = Map<String, dynamic>.from(raw as Map);
              final status = (item['status'] ?? 'Menunggu').toString();
              final canDelete = _isStaff || status == 'Menunggu';
              final fotoRaw = item['fotoBukti']?.toString();
              final fotoWidget = _buildFotoPreviewWidget(fotoRaw, height: 156);
              final lokasiStr = (item['lokasi'] ?? '').toString();
              final gps = _extractGps(lokasiStr);

              return Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: DesaCard(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Expanded(
                            child: Text(
                              '${item['kodeTiket'] ?? ''} • ${item['kategori'] ?? ''}',
                              style: const TextStyle(
                                fontSize: 11.5,
                                fontWeight: FontWeight.w800,
                                color: DesaColors.goTealDark,
                              ),
                            ),
                          ),
                          DesaStatusBadge.fromStatus(status),
                        ],
                      ),
                      const SizedBox(height: 6),
                      Text(
                        (item['judul'] ?? '-').toString(),
                        style: TextStyle(fontSize: 14.5, fontWeight: FontWeight.w800, color: context.desaInk),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        (item['isiLaporan'] ?? '-').toString(),
                        style: TextStyle(fontSize: 12.5, color: context.desaMuted, height: 1.4),
                      ),
                      if (fotoWidget != null && fotoRaw != null) ...[
                        const SizedBox(height: 10),
                        GestureDetector(
                          onTap: () => _openFullImageDialog(fotoRaw, (item['judul'] ?? 'Foto Bukti').toString()),
                          child: Stack(
                            children: [
                              fotoWidget,
                              Positioned(
                                right: 8,
                                bottom: 8,
                                child: Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                                  decoration: BoxDecoration(
                                    color: Colors.black.withValues(alpha: 0.65),
                                    borderRadius: BorderRadius.circular(8),
                                  ),
                                  child: const Row(
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      Icon(Icons.zoom_in_rounded, size: 13, color: Colors.white),
                                      SizedBox(width: 4),
                                      Text('Perbesar', style: TextStyle(color: Colors.white, fontSize: 10.5, fontWeight: FontWeight.w700)),
                                    ],
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                      if (lokasiStr.isNotEmpty) ...[
                        const SizedBox(height: 8),
                        Row(
                          children: [
                            Icon(Icons.location_on_rounded, size: 15, color: context.desaPrimary),
                            const SizedBox(width: 4),
                            Expanded(
                              child: Text(
                                lokasiStr,
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w700, color: context.desaPrimary),
                              ),
                            ),
                          ],
                        ),
                      ],
                      const SizedBox(height: 6),
                      Text(
                        'Pelapor: ${item['pelaporNama'] ?? '-'} • ${formatShortDate(item['createdAt'])}',
                        style: TextStyle(fontSize: 11.5, color: context.desaMuted, fontWeight: FontWeight.w600),
                      ),
                      if (item['tanggapanAdmin'] != null && item['tanggapanAdmin'].toString().isNotEmpty) ...[
                        const SizedBox(height: 8),
                        Container(
                          width: double.infinity,
                          padding: const EdgeInsets.all(10),
                          decoration: BoxDecoration(
                            color: context.desaPrimarySoft,
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Tanggapan ${item['ditanganiOleh'] ?? 'Pemerintah Desa'}:',
                                style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w800, color: context.desaPrimary),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                item['tanggapanAdmin'].toString(),
                                style: TextStyle(fontSize: 12.5, color: context.desaInk),
                              ),
                            ],
                          ),
                        ),
                      ],
                      const SizedBox(height: 8),
                      Wrap(
                        spacing: 8,
                        runSpacing: 6,
                        children: [
                          if (gps != null)
                            OutlinedButton.icon(
                              style: OutlinedButton.styleFrom(
                                minimumSize: const Size(0, 34),
                                padding: const EdgeInsets.symmetric(horizontal: 10),
                              ),
                              onPressed: () => launchUrl(
                                Uri.parse('https://www.google.com/maps/search/?api=1&query=${gps.lat},${gps.lng}'),
                                mode: LaunchMode.externalApplication,
                              ),
                              icon: const Icon(Icons.map_rounded, size: 15),
                              label: const Text('Buka Peta GPS', style: TextStyle(fontSize: 12)),
                            ),
                          if (_isStaff)
                            ElevatedButton.icon(
                              style: ElevatedButton.styleFrom(
                                minimumSize: const Size(0, 34),
                                padding: const EdgeInsets.symmetric(horizontal: 12),
                              ),
                              onPressed: () => _openTanggapiSheet(item),
                              icon: const Icon(Icons.reply_rounded, size: 15),
                              label: const Text('Tanggapi', style: TextStyle(fontSize: 12)),
                            ),
                          if (canDelete)
                            TextButton.icon(
                              style: TextButton.styleFrom(
                                foregroundColor: DesaColors.goRed,
                                minimumSize: const Size(0, 34),
                              ),
                              onPressed: () async {
                                final ok = await confirmDesaDelete(
                                  context,
                                  title: _isStaff ? 'Hapus Laporan?' : 'Batalkan Laporan?',
                                  message: 'Laporan ${item['kodeTiket']} akan dihapus permanen.',
                                  confirmLabel: _isStaff ? 'Hapus' : 'Batalkan',
                                );
                                if (!ok) return;
                                final res = await ApiService.deleteJson('/api/mobile/lapor?id=${item['id']}');
                                if (!mounted) return;
                                if (res['success'] == true) {
                                  showDesaSnack(context, 'Laporan dihapus.');
                                  _load();
                                } else {
                                  showDesaSnack(context, (res['error'] ?? 'Gagal menghapus').toString(), isError: true);
                                }
                              },
                              icon: const Icon(Icons.delete_outline_rounded, size: 15),
                              label: Text(_isStaff ? 'Hapus' : 'Batalkan', style: const TextStyle(fontSize: 12)),
                            ),
                        ],
                      ),
                    ],
                  ),
                ),
              );
            }),
        ],
      ),
    );
  }
}
