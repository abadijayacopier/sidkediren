import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../services/api_service.dart';
import '../../theme/desa_theme.dart';
import '../../widgets/crud_widgets.dart';

class PotensiScreen extends StatefulWidget {
  final MobileUser user;

  const PotensiScreen({super.key, required this.user});

  @override
  State<PotensiScreen> createState() => _PotensiScreenState();
}

class _PotensiScreenState extends State<PotensiScreen> {
  bool _loading = true;
  String? _error;
  String _filter = 'SEMUA';
  List<dynamic> _items = [];

  bool get _isStaff => widget.user.isPengurus;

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
    final res = await ApiService.getJson('/api/mobile/potensi');
    if (!mounted) return;
    if (res['success'] == false) {
      setState(() {
        _error = (res['error'] ?? 'Gagal memuat katalog potensi & UMKM.').toString();
        _loading = false;
      });
      return;
    }
    setState(() {
      _items = (res['data'] as List?) ?? [];
      _loading = false;
    });
  }

  void _openEditor({Map<String, dynamic>? existing}) {
    String kategori = (existing?['kategori'] ?? 'UMKM').toString() == 'WISATA' ? 'WISATA' : 'UMKM';
    final judulCtrl = TextEditingController(text: (existing?['judul'] ?? '').toString());
    final lokasiCtrl = TextEditingController(text: (existing?['lokasi'] ?? 'Desa Kediren').toString());
    final hargaCtrl = TextEditingController(text: (existing?['harga'] ?? '').toString());
    final mapsCtrl = TextEditingController(text: (existing?['mapsUrl'] ?? '').toString());
    final descCtrl = TextEditingController(text: (existing?['deskripsi'] ?? '').toString());
    bool saving = false;

    showDesaFormSheet<void>(
      context,
      title: existing == null ? 'Tambah Potensi / UMKM Desa' : 'Edit Potensi / UMKM',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          DropdownButtonFormField<String>(
            initialValue: kategori,
            decoration: const InputDecoration(labelText: 'Kategori'),
            items: const [
              DropdownMenuItem(value: 'UMKM', child: Text('Produk UMKM Warga')),
              DropdownMenuItem(value: 'WISATA', child: Text('Destinasi Wisata Desa')),
            ],
            onChanged: (v) {
              if (v != null) setModalState(() => kategori = v);
            },
          ),
          const SizedBox(height: 10),
          TextField(controller: judulCtrl, decoration: const InputDecoration(labelText: 'Nama Produk / Wisata *')),
          const SizedBox(height: 10),
          TextField(controller: hargaCtrl, decoration: const InputDecoration(labelText: 'Harga / Tiket (cth: Rp 15.000)')),
          const SizedBox(height: 10),
          TextField(controller: lokasiCtrl, decoration: const InputDecoration(labelText: 'Lokasi / Dusun')),
          const SizedBox(height: 10),
          TextField(controller: mapsCtrl, decoration: const InputDecoration(labelText: 'Link Google Maps (opsional)')),
          const SizedBox(height: 10),
          TextField(controller: descCtrl, maxLines: 3, decoration: const InputDecoration(labelText: 'Deskripsi')),
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: saving
                ? null
                : () async {
                    if (judulCtrl.text.trim().isEmpty) return;
                    setModalState(() => saving = true);
                    final body = {
                      if (existing != null) 'id': existing['id'],
                      'kategori': kategori,
                      'judul': judulCtrl.text.trim(),
                      'harga': hargaCtrl.text.trim(),
                      'lokasi': lokasiCtrl.text.trim(),
                      'mapsUrl': mapsCtrl.text.trim(),
                      'deskripsi': descCtrl.text.trim(),
                    };
                    final res = existing == null
                        ? await ApiService.postJson('/api/mobile/potensi', body)
                        : await ApiService.putJson('/api/mobile/potensi', body);
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      showDesaSnack(context, 'Data potensi tersimpan.');
                      _load();
                    } else {
                      setModalState(() => saving = false);
                      showDesaSnack(context, (res['error'] ?? 'Gagal menyimpan').toString(), isError: true);
                    }
                  },
            child: Text(saving ? 'Menyimpan...' : 'Simpan Potensi'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final filtered = _items.where((it) => _filter == 'SEMUA' || it['kategori'] == _filter).toList();
    return Scaffold(
      appBar: AppBar(
        title: const Text('Potensi Wisata & UMKM'),
        actions: [IconButton(icon: const Icon(Icons.refresh_rounded), onPressed: _load)],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: DesaColors.goGreen))
          : _error != null
              ? DesaErrorState(message: _error!, onRetry: _load)
              : RefreshIndicator(
                  color: DesaColors.goGreen,
                  onRefresh: _load,
                  child: ListView(
                    primary: false,
                    padding: const EdgeInsets.fromLTRB(16, 12, 16, 88),
                    children: [
                      DesaChipFilter(
                        options: const ['SEMUA', 'UMKM', 'WISATA'],
                        selected: _filter,
                        onSelected: (v) => setState(() => _filter = v),
                      ),
                      const SizedBox(height: 12),
                      if (filtered.isEmpty)
                        const DesaEmptyState(
                          icon: Icons.storefront_rounded,
                          title: 'Belum Ada Katalog UMKM & Wisata',
                          subtitle: 'Produk unggulan warga dan wisata Desa Kediren akan tampil di sini.',
                        )
                      else
                        ...filtered.map((raw) {
                          final item = Map<String, dynamic>.from(raw as Map);
                          final maps = (item['mapsUrl'] ?? '').toString();
                          return Padding(
                            padding: const EdgeInsets.only(bottom: 10),
                            child: DesaCard(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Row(
                                    children: [
                                      DesaStatusBadge(
                                        label: (item['kategori'] ?? 'UMKM').toString(),
                                        color: item['kategori'] == 'WISATA' ? DesaColors.goTealDark : DesaColors.goOrange,
                                        bgColor: item['kategori'] == 'WISATA' ? DesaColors.goTealSoft : DesaColors.goOrangeSoft,
                                      ),
                                      const Spacer(),
                                      if (item['harga'] != null && item['harga'].toString().isNotEmpty)
                                        Text(
                                          item['harga'].toString(),
                                          style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w900, color: DesaColors.goGreen),
                                        ),
                                    ],
                                  ),
                                  const SizedBox(height: 8),
                                  Text((item['judul'] ?? '-').toString(), style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w800)),
                                  if (item['deskripsi'] != null && item['deskripsi'].toString().isNotEmpty) ...[
                                    const SizedBox(height: 4),
                                    Text(item['deskripsi'].toString(), style: const TextStyle(fontSize: 12.5, color: DesaColors.mutedInk, height: 1.4)),
                                  ],
                                  const SizedBox(height: 6),
                                  Text('Lokasi: ${item['lokasi'] ?? 'Desa Kediren'}', style: const TextStyle(fontSize: 11.5, color: DesaColors.mutedInk, fontWeight: FontWeight.w600)),
                                  const SizedBox(height: 8),
                                  Wrap(
                                    spacing: 8,
                                    children: [
                                      if (maps.startsWith('http'))
                                        OutlinedButton.icon(
                                          style: OutlinedButton.styleFrom(minimumSize: const Size(0, 32), padding: const EdgeInsets.symmetric(horizontal: 10)),
                                          onPressed: () => launchUrl(Uri.parse(maps), mode: LaunchMode.externalApplication),
                                          icon: const Icon(Icons.map_rounded, size: 14),
                                          label: const Text('Buka Maps', style: TextStyle(fontSize: 11.5)),
                                        ),
                                      if (_isStaff) ...[
                                        OutlinedButton.icon(
                                          style: OutlinedButton.styleFrom(minimumSize: const Size(0, 32), padding: const EdgeInsets.symmetric(horizontal: 10)),
                                          onPressed: () => _openEditor(existing: item),
                                          icon: const Icon(Icons.edit_rounded, size: 14),
                                          label: const Text('Edit', style: TextStyle(fontSize: 11.5)),
                                        ),
                                        TextButton.icon(
                                          style: TextButton.styleFrom(foregroundColor: DesaColors.goRed, minimumSize: const Size(0, 32)),
                                          onPressed: () async {
                                            final ok = await confirmDesaDelete(context, title: 'Hapus Potensi?', message: '${item['judul']} akan dihapus.');
                                            if (!ok) return;
                                            final res = await ApiService.deleteJson('/api/mobile/potensi?id=${item['id']}');
                                            if (!mounted) return;
                                            if (res['success'] == true) _load();
                                          },
                                          icon: const Icon(Icons.delete_outline_rounded, size: 14),
                                          label: const Text('Hapus', style: TextStyle(fontSize: 11.5)),
                                        ),
                                      ],
                                    ],
                                  ),
                                ],
                              ),
                            ),
                          );
                        }),
                    ],
                  ),
                ),
      floatingActionButton: _isStaff
          ? FloatingActionButton.extended(
              backgroundColor: DesaColors.goGreen,
              foregroundColor: Colors.white,
              onPressed: () => _openEditor(),
              icon: const Icon(Icons.add_business_rounded),
              label: const Text('Tambah', style: TextStyle(fontWeight: FontWeight.w800)),
            )
          : null,
    );
  }
}
