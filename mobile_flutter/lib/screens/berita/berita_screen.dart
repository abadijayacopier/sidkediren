import 'package:flutter/material.dart';
import '../../services/api_service.dart';
import '../../theme/desa_theme.dart';
import '../../widgets/crud_widgets.dart';

class BeritaScreen extends StatefulWidget {
  final MobileUser user;

  const BeritaScreen({super.key, required this.user});

  @override
  State<BeritaScreen> createState() => _BeritaScreenState();
}

class _BeritaScreenState extends State<BeritaScreen> {
  bool _loading = true;
  String? _error;
  List<dynamic> _items = [];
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
    final q = _searchCtrl.text.trim();
    final qs = q.isEmpty ? '' : '?q=${Uri.encodeQueryComponent(q)}';
    final res = await ApiService.getJson('/api/mobile/berita$qs');
    if (!mounted) return;
    if (res['success'] == false && res['data'] == null) {
      setState(() {
        _error = (res['error'] ?? 'Gagal memuat berita desa.').toString();
        _loading = false;
      });
      return;
    }
    setState(() {
      _items = (res['data'] as List?) ?? [];
      _loading = false;
    });
  }

  void _openReader(Map<String, dynamic> item) {
    showDesaFormSheet<void>(
      context,
      title: (item['judul'] ?? 'Berita Desa').toString(),
      subtitle: '${item['kategori'] ?? 'Kabar Desa'} • ${item['penulis'] ?? 'Admin'} • ${formatShortDate(item['tanggal'])}',
      builder: (ctx, _) => Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (item['gambar'] != null && item['gambar'].toString().startsWith('http')) ...[
            ClipRRect(
              borderRadius: BorderRadius.circular(16),
              child: Image.network(
                item['gambar'].toString(),
                height: 180,
                width: double.infinity,
                fit: BoxFit.cover,
                errorBuilder: (_, __, ___) => const SizedBox.shrink(),
              ),
            ),
            const SizedBox(height: 12),
          ],
          Text(
            (item['konten'] ?? item['ringkasan'] ?? '-').toString(),
            style: const TextStyle(fontSize: 13.5, color: DesaColors.ink, height: 1.6),
          ),
        ],
      ),
    );
  }

  void _openEditor({Map<String, dynamic>? existing}) {
    final judulCtrl = TextEditingController(text: (existing?['judul'] ?? '').toString());
    final kategoriCtrl = TextEditingController(text: (existing?['kategori'] ?? 'Kabar Desa').toString());
    final ringkasanCtrl = TextEditingController(text: (existing?['ringkasan'] ?? '').toString());
    final kontenCtrl = TextEditingController(text: (existing?['konten'] ?? '').toString());
    bool isPublished = existing == null ? true : existing['isPublished'] != false;
    bool saving = false;

    showDesaFormSheet<void>(
      context,
      title: existing == null ? 'Tulis Berita Smart Desa' : 'Edit Berita Desa',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          TextField(controller: judulCtrl, decoration: const InputDecoration(labelText: 'Judul Berita *')),
          const SizedBox(height: 10),
          TextField(controller: kategoriCtrl, decoration: const InputDecoration(labelText: 'Kategori (Kabar Desa, Pengumuman, Agenda)')),
          const SizedBox(height: 10),
          TextField(controller: ringkasanCtrl, maxLines: 2, decoration: const InputDecoration(labelText: 'Ringkasan Singkat')),
          const SizedBox(height: 10),
          TextField(controller: kontenCtrl, maxLines: 5, decoration: const InputDecoration(labelText: 'Isi Lengkap Berita *')),
          const SizedBox(height: 8),
          SwitchListTile(
            contentPadding: EdgeInsets.zero,
            title: const Text('Publikasikan langsung ke Warga', style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w700)),
            value: isPublished,
            activeThumbColor: DesaColors.goGreen,
            onChanged: (v) => setModalState(() => isPublished = v),
          ),
          const SizedBox(height: 14),
          ElevatedButton(
            onPressed: saving
                ? null
                : () async {
                    if (judulCtrl.text.trim().isEmpty || kontenCtrl.text.trim().isEmpty) {
                      showDesaSnack(context, 'Judul dan isi berita wajib diisi.', isError: true);
                      return;
                    }
                    setModalState(() => saving = true);
                    final body = {
                      if (existing != null) 'id': existing['id'],
                      'judul': judulCtrl.text.trim(),
                      'kategori': kategoriCtrl.text.trim(),
                      'ringkasan': ringkasanCtrl.text.trim(),
                      'konten': kontenCtrl.text.trim(),
                      'isPublished': isPublished,
                    };
                    final res = existing == null
                        ? await ApiService.postJson('/api/mobile/berita', body)
                        : await ApiService.putJson('/api/mobile/berita', body);
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      showDesaSnack(context, existing == null ? 'Berita diterbitkan!' : 'Berita diperbarui.');
                      _load();
                    } else {
                      setModalState(() => saving = false);
                      showDesaSnack(context, (res['error'] ?? 'Gagal menyimpan').toString(), isError: true);
                    }
                  },
            child: Text(saving ? 'Menyimpan...' : 'Simpan Berita'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Berita & Kabar Desa'),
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
                      DesaSearchBar(
                        controller: _searchCtrl,
                        hintText: 'Cari berita, pengumuman, agenda...',
                        onSubmitted: _load,
                      ),
                      const SizedBox(height: 12),
                      if (_items.isEmpty)
                        DesaEmptyState(
                          icon: Icons.newspaper_rounded,
                          title: 'Belum Ada Berita Desa',
                          subtitle: 'Informasi terbaru dan pengumuman Desa Kediren akan tampil di sini.',
                          actionLabel: _isStaff ? 'Tulis Berita Baru' : null,
                          onAction: _isStaff ? () => _openEditor() : null,
                        )
                      else
                        ..._items.map((raw) {
                          final item = Map<String, dynamic>.from(raw as Map);
                          final pub = item['isPublished'] != false;
                          return Padding(
                            padding: const EdgeInsets.only(bottom: 10),
                            child: DesaCard(
                              onTap: () => _openReader(item),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Row(
                                    children: [
                                      DesaStatusBadge(
                                        label: (item['kategori'] ?? 'Kabar Desa').toString(),
                                        color: DesaColors.goGreen,
                                        bgColor: DesaColors.goGreenSoft,
                                      ),
                                      const SizedBox(width: 6),
                                      if (_isStaff)
                                        DesaStatusBadge.fromStatus(pub ? 'Published' : 'Draft'),
                                      const Spacer(),
                                      Text(
                                        formatShortDate(item['tanggal']),
                                        style: const TextStyle(fontSize: 11, color: DesaColors.mutedInk),
                                      ),
                                    ],
                                  ),
                                  const SizedBox(height: 8),
                                  Text(
                                    (item['judul'] ?? '-').toString(),
                                    style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w800, color: DesaColors.ink),
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    (item['ringkasan'] ?? item['konten'] ?? '').toString(),
                                    maxLines: 3,
                                    overflow: TextOverflow.ellipsis,
                                    style: const TextStyle(fontSize: 12.5, color: DesaColors.mutedInk, height: 1.4),
                                  ),
                                  if (_isStaff) ...[
                                    const SizedBox(height: 8),
                                    Wrap(
                                      spacing: 8,
                                      children: [
                                        OutlinedButton.icon(
                                          style: OutlinedButton.styleFrom(minimumSize: const Size(0, 34), padding: const EdgeInsets.symmetric(horizontal: 10)),
                                          onPressed: () => _openEditor(existing: item),
                                          icon: const Icon(Icons.edit_rounded, size: 14),
                                          label: const Text('Edit', style: TextStyle(fontSize: 12)),
                                        ),
                                        TextButton.icon(
                                          style: TextButton.styleFrom(foregroundColor: DesaColors.goRed, minimumSize: const Size(0, 34)),
                                          onPressed: () async {
                                            final ok = await confirmDesaDelete(
                                              context,
                                              title: 'Hapus Berita?',
                                              message: 'Berita "${item['judul']}" akan dihapus permanen.',
                                            );
                                            if (!ok) return;
                                            final res = await ApiService.deleteJson('/api/mobile/berita?id=${item['id']}');
                                            if (!mounted) return;
                                            if (res['success'] == true) {
                                              showDesaSnack(context, 'Berita dihapus.');
                                              _load();
                                            }
                                          },
                                          icon: const Icon(Icons.delete_outline_rounded, size: 15),
                                          label: const Text('Hapus', style: TextStyle(fontSize: 12)),
                                        ),
                                      ],
                                    ),
                                  ],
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
              icon: const Icon(Icons.edit_note_rounded),
              label: const Text('Tulis Berita', style: TextStyle(fontWeight: FontWeight.w800)),
            )
          : null,
    );
  }
}
