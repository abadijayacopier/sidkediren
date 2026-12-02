import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../services/api_service.dart';
import '../../theme/desa_theme.dart';
import '../../widgets/crud_widgets.dart';

class ProfilGisScreen extends StatefulWidget {
  final MobileUser user;
  final int initialTab;

  const ProfilGisScreen({
    super.key,
    required this.user,
    this.initialTab = 0,
  });

  @override
  State<ProfilGisScreen> createState() => _ProfilGisScreenState();
}

class _ProfilGisScreenState extends State<ProfilGisScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabCtrl;
  bool _loading = true;
  String? _error;

  Map<String, dynamic> _profil = {};
  List<dynamic> _struktur = [];
  Map<String, dynamic> _gisStats = {};
  List<dynamic> _dusunList = [];
  List<dynamic> _markers = [];

  bool get _isStaff => widget.user.isPengurus;

  @override
  void initState() {
    super.initState();
    _tabCtrl = TabController(length: 2, vsync: this, initialIndex: widget.initialTab.clamp(0, 1));
    _load();
  }

  @override
  void dispose() {
    _tabCtrl.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    final results = await Future.wait([
      ApiService.getJson('/api/mobile/settings/profil'),
      ApiService.getJson('/api/mobile/gis'),
    ]);
    if (!mounted) return;
    final pRes = results[0];
    final gRes = results[1];
    if (pRes['success'] == false && gRes['success'] == false) {
      setState(() {
        _error = (pRes['error'] ?? gRes['error'] ?? 'Gagal memuat profil & GIS.').toString();
        _loading = false;
      });
      return;
    }
    setState(() {
      _profil = Map<String, dynamic>.from((pRes['profil'] as Map?) ?? {});
      _struktur = (pRes['struktur'] as List?) ?? [];
      _gisStats = Map<String, dynamic>.from((gRes['stats'] as Map?) ?? {});
      _dusunList = (gRes['dusunList'] as List?) ?? [];
      _markers = (gRes['layers'] as List?) ?? [];
      _loading = false;
    });
  }

  void _openAddMarker() {
    final nameCtrl = TextEditingController();
    final catCtrl = TextEditingController(text: 'Fasilitas Umum');
    final latCtrl = TextEditingController(text: '-7.7215');
    final lngCtrl = TextEditingController(text: '111.4025');
    final descCtrl = TextEditingController();
    bool saving = false;

    showDesaFormSheet<void>(
      context,
      title: 'Tambah Titik Marker GIS',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          TextField(controller: nameCtrl, decoration: const InputDecoration(labelText: 'Nama Lokasi / Fasilitas *')),
          const SizedBox(height: 10),
          TextField(controller: catCtrl, decoration: const InputDecoration(labelText: 'Kategori (Kantor, Sekolah, Masjid, UMKM)')),
          const SizedBox(height: 10),
          Row(
            children: [
              Expanded(child: TextField(controller: latCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Latitude *'))),
              const SizedBox(width: 8),
              Expanded(child: TextField(controller: lngCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Longitude *'))),
            ],
          ),
          const SizedBox(height: 10),
          TextField(controller: descCtrl, maxLines: 2, decoration: const InputDecoration(labelText: 'Keterangan')),
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: saving
                ? null
                : () async {
                    final lat = double.tryParse(latCtrl.text.trim());
                    final lng = double.tryParse(lngCtrl.text.trim());
                    if (nameCtrl.text.trim().isEmpty || lat == null || lng == null) return;
                    setModalState(() => saving = true);
                    final res = await ApiService.postJson('/api/mobile/gis', {
                      'name': nameCtrl.text.trim(),
                      'category': catCtrl.text.trim(),
                      'lat': lat,
                      'lng': lng,
                      'description': descCtrl.text.trim(),
                    });
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      showDesaSnack(context, 'Marker peta GIS ditambahkan.');
                      _load();
                    } else {
                      setModalState(() => saving = false);
                      showDesaSnack(context, (res['error'] ?? 'Gagal menambah marker').toString(), isError: true);
                    }
                  },
            child: Text(saving ? 'Menyimpan...' : 'Simpan Marker GIS'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Profil Desa & Peta GIS'),
        actions: [IconButton(icon: const Icon(Icons.refresh_rounded), onPressed: _load)],
        bottom: TabBar(
          controller: _tabCtrl,
          labelColor: Colors.white,
          unselectedLabelColor: const Color(0xFFD8F3DC),
          indicatorColor: Colors.white,
          tabs: const [
            Tab(text: 'Profil & Struktur'),
            Tab(text: 'Wilayah & GIS'),
          ],
        ),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: DesaColors.goGreen))
          : _error != null
              ? DesaErrorState(message: _error!, onRetry: _load)
              : TabBarView(
                  controller: _tabCtrl,
                  children: [
                    ListView(
                      primary: false,
                      padding: const EdgeInsets.all(16),
                      children: [
                        Container(
                          padding: const EdgeInsets.all(18),
                          decoration: BoxDecoration(color: DesaColors.goGreen, borderRadius: BorderRadius.circular(22)),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text((_profil['namaDesa'] ?? 'Desa Kediren').toString(), style: const TextStyle(color: Colors.white, fontSize: 19, fontWeight: FontWeight.w900)),
                              const SizedBox(height: 4),
                              Text(
                                'Kec. ${_profil['kecamatan'] ?? 'Lembeyan'}, Kab. ${_profil['kabupaten'] ?? 'Magetan'}',
                                style: const TextStyle(color: Color(0xFFD8F3DC), fontSize: 12.5, fontWeight: FontWeight.w600),
                              ),
                              if (_profil['namaKepalaDesa'] != null && _profil['namaKepalaDesa'].toString().isNotEmpty) ...[
                                const SizedBox(height: 8),
                                Text('Kepala Desa: ${_profil['namaKepalaDesa']}', style: const TextStyle(color: Color(0xFFFFE599), fontSize: 13, fontWeight: FontWeight.w800)),
                              ],
                            ],
                          ),
                        ),
                        const SizedBox(height: 12),
                        if (_profil['visi'] != null && _profil['visi'].toString().isNotEmpty) ...[
                          DesaCard(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text('Visi & Misi Desa', style: TextStyle(fontSize: 14.5, fontWeight: FontWeight.w800)),
                                const SizedBox(height: 6),
                                Text(_profil['visi'].toString(), style: const TextStyle(fontSize: 13, height: 1.45)),
                                if (_profil['misi'] != null && _profil['misi'].toString().isNotEmpty) ...[
                                  const SizedBox(height: 8),
                                  Text(_profil['misi'].toString(), style: const TextStyle(fontSize: 12.5, color: DesaColors.mutedInk, height: 1.45)),
                                ],
                              ],
                            ),
                          ),
                          const SizedBox(height: 12),
                        ],
                        Text('Struktur Pemerintahan (${_struktur.length})', style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w800)),
                        const SizedBox(height: 8),
                        ..._struktur.map((raw) {
                          final s = Map<String, dynamic>.from(raw as Map);
                          return Padding(
                            padding: const EdgeInsets.only(bottom: 8),
                            child: DesaCard(
                              padding: const EdgeInsets.all(13),
                              child: Row(
                                children: [
                                  const CircleAvatar(
                                    backgroundColor: DesaColors.goGreenSoft,
                                    child: Icon(Icons.person_rounded, color: DesaColors.goGreen),
                                  ),
                                  const SizedBox(width: 12),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Text((s['namaPejabat'] ?? s['nama'] ?? '-').toString(), style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w800)),
                                        Text((s['namaJabatan'] ?? s['jabatan'] ?? '-').toString(), style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk)),
                                      ],
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          );
                        }),
                      ],
                    ),
                    ListView(
                      primary: false,
                      padding: const EdgeInsets.fromLTRB(16, 12, 16, 88),
                      children: [
                        DesaCard(
                          child: Row(
                            mainAxisAlignment: MainAxisAlignment.spaceAround,
                            children: [
                              Column(children: [
                                Text('${_gisStats['totalPenduduk'] ?? 0}', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w900, color: DesaColors.goGreen)),
                                const Text('Penduduk', style: TextStyle(fontSize: 11.5, color: DesaColors.mutedInk)),
                              ]),
                              Column(children: [
                                Text('${_gisStats['totalKk'] ?? 0}', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w900, color: DesaColors.goTealDark)),
                                const Text('Keluarga', style: TextStyle(fontSize: 11.5, color: DesaColors.mutedInk)),
                              ]),
                              Column(children: [
                                Text('${_gisStats['totalDusun'] ?? _dusunList.length}', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w900, color: DesaColors.goOrange)),
                                const Text('Dusun', style: TextStyle(fontSize: 11.5, color: DesaColors.mutedInk)),
                              ]),
                            ],
                          ),
                        ),
                        const SizedBox(height: 12),
                        const Text('Titik Lokasi & Fasilitas GIS', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w800)),
                        const SizedBox(height: 8),
                        if (_markers.isEmpty)
                          const DesaEmptyState(icon: Icons.location_on_outlined, title: 'Belum Ada Marker GIS', subtitle: 'Titik lokasi strategis Desa Kediren akan tampil di sini.')
                        else
                          ..._markers.map((raw) {
                            final m = Map<String, dynamic>.from(raw as Map);
                            return Padding(
                              padding: const EdgeInsets.only(bottom: 10),
                              child: DesaCard(
                                child: Row(
                                  children: [
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Text((m['name'] ?? '-').toString(), style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w800)),
                                          Text('${m['category']} • ${m['lat']}, ${m['lng']}', style: const TextStyle(fontSize: 11.5, color: DesaColors.mutedInk)),
                                        ],
                                      ),
                                    ),
                                    if (m['lat'] != null && m['lng'] != null)
                                      IconButton(
                                        icon: const Icon(Icons.directions_rounded, color: DesaColors.goGreen),
                                        onPressed: () => launchUrl(
                                          Uri.parse('https://www.google.com/maps/search/?api=1&query=${m['lat']},${m['lng']}'),
                                          mode: LaunchMode.externalApplication,
                                        ),
                                      ),
                                    if (_isStaff)
                                      IconButton(
                                        icon: const Icon(Icons.delete_outline_rounded, color: DesaColors.goRed),
                                        onPressed: () async {
                                          final ok = await confirmDesaDelete(context, title: 'Hapus Marker?', message: '${m['name']} akan dihapus.');
                                          if (!ok) return;
                                          final res = await ApiService.deleteJson('/api/mobile/gis?id=${m['id']}');
                                          if (!mounted) return;
                                          if (res['success'] == true) _load();
                                        },
                                      ),
                                  ],
                                ),
                              ),
                            );
                          }),
                      ],
                    ),
                  ],
                ),
      floatingActionButton: _isStaff
          ? FloatingActionButton.extended(
              backgroundColor: DesaColors.goGreen,
              foregroundColor: Colors.white,
              onPressed: _openAddMarker,
              icon: const Icon(Icons.add_location_alt_rounded),
              label: const Text('Marker GIS', style: TextStyle(fontWeight: FontWeight.w800)),
            )
          : null,
    );
  }
}
