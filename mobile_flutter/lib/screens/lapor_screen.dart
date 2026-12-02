import 'package:flutter/material.dart';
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

  void openCreateSheet() {
    final judulCtrl = TextEditingController();
    final isiCtrl = TextEditingController();
    final lokasiCtrl = TextEditingController();
    final hpCtrl = TextEditingController();
    String kategori = 'Infrastruktur';
    bool submitting = false;
    String? formError;

    showDesaFormSheet<void>(
      context,
      title: 'Kirim Laporan / Aspirasi Warga',
      subtitle: 'Langsung masuk ke sistem Lapor Smart Desa Kediren',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (formError != null) ...[
            Container(
              padding: const EdgeInsets.all(11),
              decoration: BoxDecoration(
                color: DesaColors.terracottaSoft,
                borderRadius: BorderRadius.circular(14),
              ),
              child: Text(
                formError!,
                style: const TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w700,
                  color: DesaColors.terracotta,
                ),
              ),
            ),
            const SizedBox(height: 12),
          ],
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
          const SizedBox(height: 12),
          TextField(
            controller: judulCtrl,
            textInputAction: TextInputAction.next,
            decoration: const InputDecoration(
              labelText: 'Judul Singkat *',
              hintText: 'Contoh: Lampu PJU RT 02 padam',
            ),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: lokasiCtrl,
            textInputAction: TextInputAction.next,
            decoration: const InputDecoration(labelText: 'Lokasi / Dusun / RT (opsional)'),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: hpCtrl,
            keyboardType: TextInputType.phone,
            textInputAction: TextInputAction.next,
            decoration: const InputDecoration(labelText: 'No. HP / WhatsApp (opsional)'),
          ),
          const SizedBox(height: 12),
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
            label: Text(submitting ? 'Mengirim...' : 'Kirim Laporan'),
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
      return const Center(child: CircularProgressIndicator(color: DesaColors.forest));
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
                  ? 'Laporan pengaduan dan aspirasi warga akan tampil di sini.'
                  : 'Laporkan keluhan infrastruktur, layanan publik, atau aspirasi Anda langsung ke Desa.',
              actionLabel: 'Buat Laporan',
              onAction: openCreateSheet,
            )
          else
            ..._items.map((raw) {
              final item = Map<String, dynamic>.from(raw as Map);
              final status = (item['status'] ?? 'Menunggu').toString();
              final canDelete = _isStaff || status == 'Menunggu';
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
                        style: const TextStyle(fontSize: 14.5, fontWeight: FontWeight.w800, color: DesaColors.ink),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        (item['isiLaporan'] ?? '-').toString(),
                        style: const TextStyle(fontSize: 12.5, color: DesaColors.mutedInk, height: 1.4),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        'Pelapor: ${item['pelaporNama'] ?? '-'} • ${formatShortDate(item['createdAt'])}',
                        style: const TextStyle(fontSize: 11.5, color: DesaColors.mutedInk, fontWeight: FontWeight.w600),
                      ),
                      if (item['tanggapanAdmin'] != null && item['tanggapanAdmin'].toString().isNotEmpty) ...[
                        const SizedBox(height: 8),
                        Container(
                          width: double.infinity,
                          padding: const EdgeInsets.all(10),
                          decoration: BoxDecoration(
                            color: DesaColors.goGreenSoft,
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Tanggapan ${item['ditanganiOleh'] ?? 'Pemerintah Desa'}:',
                                style: const TextStyle(fontSize: 11.5, fontWeight: FontWeight.w800, color: DesaColors.goGreenDeep),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                item['tanggapanAdmin'].toString(),
                                style: const TextStyle(fontSize: 12.5, color: DesaColors.ink),
                              ),
                            ],
                          ),
                        ),
                      ],
                      const SizedBox(height: 8),
                      Wrap(
                        spacing: 8,
                        children: [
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
