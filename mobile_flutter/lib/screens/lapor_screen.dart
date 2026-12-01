import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../theme/desa_theme.dart';

class LaporScreen extends StatefulWidget {
  final MobileUser user;

  const LaporScreen({super.key, required this.user});

  @override
  State<LaporScreen> createState() => _LaporScreenState();
}

class _LaporScreenState extends State<LaporScreen> {
  bool _loading = true;
  List<dynamic> _items = [];
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final res = await ApiService.fetchLapor();
      if (mounted) {
        setState(() {
          _items = (res['data'] as List<dynamic>?) ?? [];
          _loading = false;
        });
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

  void _openCreateSheet() {
    final judulCtrl = TextEditingController();
    final isiCtrl = TextEditingController();
    final lokasiCtrl = TextEditingController();
    final hpCtrl = TextEditingController();
    String kategori = 'Infrastruktur';
    bool submitting = false;

    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: DesaColors.ivorySurface,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
      ),
      builder: (ctx) {
        return StatefulBuilder(
          builder: (ctx, setModalState) {
            return Padding(
              padding: EdgeInsets.only(
                left: 20,
                right: 20,
                top: 20,
                bottom: MediaQuery.of(ctx).viewInsets.bottom + 20,
              ),
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const Text(
                      'Kirim Laporan / Aspirasi Warga',
                      style: TextStyle(
                        fontSize: 17,
                        fontWeight: FontWeight.w800,
                        color: DesaColors.ink,
                      ),
                    ),
                    const SizedBox(height: 14),
                    DropdownButtonFormField<String>(
                      initialValue: kategori,
                      decoration: const InputDecoration(labelText: 'Kategori Laporan'),
                      items: const [
                        DropdownMenuItem(value: 'Infrastruktur', child: Text('Infrastruktur / Jalan')),
                        DropdownMenuItem(value: 'Pelayanan', child: Text('Pelayanan Publik')),
                        DropdownMenuItem(value: 'Keamanan', child: Text('Keamanan & Ketertiban')),
                        DropdownMenuItem(value: 'Kesehatan', child: Text('Kesehatan & Posyandu')),
                        DropdownMenuItem(value: 'Sosial', child: Text('Sosial & Bansos')),
                        DropdownMenuItem(value: 'Lainnya', child: Text('Aspirasi Lainnya')),
                      ],
                      onChanged: (v) {
                        if (v != null) setModalState(() => kategori = v);
                      },
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: judulCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Judul Singkat',
                        hintText: 'Contoh: Lampu PJU RT 02 padam',
                      ),
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: lokasiCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Lokasi / Dusun / RT (opsional)',
                      ),
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: hpCtrl,
                      keyboardType: TextInputType.phone,
                      decoration: const InputDecoration(
                        labelText: 'No. HP / WhatsApp (opsional)',
                      ),
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: isiCtrl,
                      maxLines: 3,
                      decoration: const InputDecoration(
                        labelText: 'Uraian Lengkap Laporan',
                      ),
                    ),
                    const SizedBox(height: 16),
                    ElevatedButton.icon(
                      onPressed: submitting
                          ? null
                          : () async {
                              if (judulCtrl.text.trim().isEmpty ||
                                  isiCtrl.text.trim().isEmpty) {
                                return;
                              }
                              setModalState(() => submitting = true);
                              final res = await ApiService.submitLapor(
                                kategori: kategori,
                                judul: judulCtrl.text,
                                isiLaporan: isiCtrl.text,
                                lokasi: lokasiCtrl.text,
                                pelaporHp: hpCtrl.text,
                              );
                              if (!ctx.mounted) return;
                              Navigator.pop(ctx);
                              if (res['success'] == true) {
                                final tiket = res['data']?['kodeTiket'] ?? '';
                                ScaffoldMessenger.of(context).showSnackBar(
                                  SnackBar(
                                    content: Text('Laporan terkirim! Tiket: $tiket'),
                                    backgroundColor: DesaColors.forest,
                                  ),
                                );
                                _load();
                              }
                            },
                      icon: const Icon(Icons.send_rounded),
                      label: Text(submitting ? 'Mengirim...' : 'Kirim Laporan'),
                    ),
                  ],
                ),
              ),
            );
          },
        );
      },
    );
  }

  Color _statusBg(String status) {
    if (status == 'Selesai') return DesaColors.sage;
    if (status == 'Diproses') return DesaColors.harvestSoft;
    return DesaColors.terracottaSoft;
  }

  Color _statusFg(String status) {
    if (status == 'Selesai') return DesaColors.forest;
    if (status == 'Diproses') return DesaColors.harvestGold;
    return DesaColors.terracotta;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: DesaColors.creamBg,
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _openCreateSheet,
        backgroundColor: DesaColors.forest,
        foregroundColor: Colors.white,
        icon: const Icon(Icons.campaign_rounded),
        label: const Text('Buat Laporan'),
      ),
      body: RefreshIndicator(
        onRefresh: _load,
        color: DesaColors.forest,
        child: _loading
            ? const Center(child: CircularProgressIndicator(color: DesaColors.forest))
            : _error != null
                ? Center(child: Text(_error!))
                : _items.isEmpty
                    ? ListView(
                        padding: const EdgeInsets.all(24),
                        children: const [
                          SizedBox(height: 60),
                          Icon(Icons.campaign_outlined, size: 56, color: DesaColors.mutedInk),
                          SizedBox(height: 12),
                          Text(
                            'Belum ada laporan masuk.\nTekan tombol "Buat Laporan" untuk melapor ke Desa Kediren.',
                            textAlign: TextAlign.center,
                            style: TextStyle(color: DesaColors.mutedInk, fontSize: 13),
                          ),
                        ],
                      )
                    : ListView.separated(
                        padding: const EdgeInsets.fromLTRB(16, 16, 16, 90),
                        itemCount: _items.length,
                        separatorBuilder: (_, __) => const SizedBox(height: 12),
                        itemBuilder: (_, index) {
                          final item = _items[index] as Map<String, dynamic>;
                          final status = (item['status'] ?? 'Menunggu').toString();
                          final tanggapan = (item['tanggapanAdmin'] ?? '').toString();

                          return Container(
                            padding: const EdgeInsets.all(16),
                            decoration: BoxDecoration(
                              color: DesaColors.ivorySurface,
                              borderRadius: BorderRadius.circular(20),
                              border: Border.all(color: DesaColors.border),
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  children: [
                                    Container(
                                      padding: const EdgeInsets.symmetric(
                                        horizontal: 8,
                                        vertical: 4,
                                      ),
                                      decoration: BoxDecoration(
                                        color: DesaColors.harvestSoft,
                                        borderRadius: BorderRadius.circular(8),
                                      ),
                                      child: Text(
                                        (item['kodeTiket'] ?? '-').toString(),
                                        style: const TextStyle(
                                          fontSize: 11,
                                          fontWeight: FontWeight.w800,
                                          color: DesaColors.harvestGold,
                                        ),
                                      ),
                                    ),
                                    Container(
                                      padding: const EdgeInsets.symmetric(
                                        horizontal: 10,
                                        vertical: 4,
                                      ),
                                      decoration: BoxDecoration(
                                        color: _statusBg(status),
                                        borderRadius: BorderRadius.circular(20),
                                      ),
                                      child: Text(
                                        status,
                                        style: TextStyle(
                                          fontSize: 11,
                                          fontWeight: FontWeight.w800,
                                          color: _statusFg(status),
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 8),
                                Text(
                                  (item['judul'] ?? '').toString(),
                                  style: const TextStyle(
                                    fontSize: 15,
                                    fontWeight: FontWeight.w800,
                                    color: DesaColors.ink,
                                  ),
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  (item['isiLaporan'] ?? '').toString(),
                                  style: const TextStyle(
                                    fontSize: 12.5,
                                    color: DesaColors.mutedInk,
                                    height: 1.4,
                                  ),
                                ),
                                if (tanggapan.isNotEmpty) ...[
                                  const SizedBox(height: 10),
                                  Container(
                                    width: double.infinity,
                                    padding: const EdgeInsets.all(10),
                                    decoration: BoxDecoration(
                                      color: DesaColors.sage,
                                      borderRadius: BorderRadius.circular(12),
                                    ),
                                    child: Text(
                                      'Tanggapan Desa: $tanggapan',
                                      style: const TextStyle(
                                        fontSize: 12,
                                        fontWeight: FontWeight.w700,
                                        color: DesaColors.forest,
                                      ),
                                    ),
                                  ),
                                ],
                              ],
                            ),
                          );
                        },
                      ),
      ),
    );
  }
}
