import 'package:flutter/material.dart';
import '../../services/api_service.dart';
import '../../theme/desa_theme.dart';
import '../../widgets/crud_widgets.dart';

class PkkScreen extends StatefulWidget {
  final MobileUser user;

  const PkkScreen({super.key, required this.user});

  @override
  State<PkkScreen> createState() => _PkkScreenState();
}

class _PkkScreenState extends State<PkkScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabCtrl;
  bool _loading = true;
  String? _error;

  List<dynamic> _kegiatan = [];
  List<dynamic> _kader = [];
  List<dynamic> _dasawisma = [];

  bool get _isStaff => widget.user.isPengurus;

  @override
  void initState() {
    super.initState();
    _tabCtrl = TabController(length: 3, vsync: this);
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
    final res = await ApiService.getJson('/api/mobile/pkk');
    if (!mounted) return;
    if (res['success'] == false) {
      setState(() {
        _error = (res['error'] ?? 'Gagal memuat data PKK.').toString();
        _loading = false;
      });
      return;
    }
    setState(() {
      _kegiatan = (res['kegiatanList'] as List?) ?? [];
      _kader = (res['kaderList'] as List?) ?? [];
      _dasawisma = (res['dasawismaList'] as List?) ?? [];
      _loading = false;
    });
  }

  void _openAddKegiatan() {
    final namaCtrl = TextEditingController();
    final lokasiCtrl = TextEditingController(text: 'Balai Desa Kediren');
    final hadirCtrl = TextEditingController(text: '25');
    String pokja = 'Pokja I';
    bool saving = false;

    showDesaFormSheet<void>(
      context,
      title: 'Tambah Kegiatan PKK',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          TextField(controller: namaCtrl, decoration: const InputDecoration(labelText: 'Nama Kegiatan *')),
          const SizedBox(height: 10),
          DropdownButtonFormField<String>(
            initialValue: pokja,
            decoration: const InputDecoration(labelText: 'Kelompok Kerja'),
            items: const ['Pokja I', 'Pokja II', 'Pokja III', 'Pokja IV', 'Umum']
                .map((p) => DropdownMenuItem(value: p, child: Text(p)))
                .toList(),
            onChanged: (v) {
              if (v != null) setModalState(() => pokja = v);
            },
          ),
          const SizedBox(height: 10),
          TextField(controller: lokasiCtrl, decoration: const InputDecoration(labelText: 'Lokasi')),
          const SizedBox(height: 10),
          TextField(controller: hadirCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Jumlah Hadir')),
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: saving
                ? null
                : () async {
                    if (namaCtrl.text.trim().isEmpty) return;
                    setModalState(() => saving = true);
                    final res = await ApiService.postJson('/api/mobile/pkk', {
                      'entity': 'kegiatan',
                      'nama': namaCtrl.text.trim(),
                      'kategori': pokja,
                      'lokasi': lokasiCtrl.text.trim(),
                      'jumlahHadir': int.tryParse(hadirCtrl.text) ?? 0,
                    });
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      showDesaSnack(context, 'Kegiatan PKK ditambahkan.');
                      _load();
                    } else {
                      setModalState(() => saving = false);
                      showDesaSnack(context, (res['error'] ?? 'Gagal menyimpan').toString(), isError: true);
                    }
                  },
            child: Text(saving ? 'Menyimpan...' : 'Simpan Kegiatan'),
          ),
        ],
      ),
    );
  }

  void _openAddKader() {
    final nikCtrl = TextEditingController();
    final namaCtrl = TextEditingController();
    final jabatanCtrl = TextEditingController(text: 'Anggota PKK');
    final areaCtrl = TextEditingController(text: 'Desa Kediren');
    bool saving = false;

    showDesaFormSheet<void>(
      context,
      title: 'Tambah Kader PKK',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          TextField(controller: nikCtrl, keyboardType: TextInputType.number, maxLength: 16, decoration: const InputDecoration(labelText: 'NIK Kader *', counterText: '')),
          const SizedBox(height: 10),
          TextField(controller: namaCtrl, decoration: const InputDecoration(labelText: 'Nama Lengkap Kader *')),
          const SizedBox(height: 10),
          TextField(controller: jabatanCtrl, decoration: const InputDecoration(labelText: 'Jabatan PKK')),
          const SizedBox(height: 10),
          TextField(controller: areaCtrl, decoration: const InputDecoration(labelText: 'Area Tugas / Dusun')),
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: saving
                ? null
                : () async {
                    if (nikCtrl.text.trim().isEmpty || namaCtrl.text.trim().isEmpty) return;
                    setModalState(() => saving = true);
                    final res = await ApiService.postJson('/api/mobile/pkk', {
                      'entity': 'kader',
                      'nik': nikCtrl.text.trim(),
                      'nama': namaCtrl.text.trim(),
                      'jabatan': jabatanCtrl.text.trim(),
                      'areaTugas': areaCtrl.text.trim(),
                    });
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      showDesaSnack(context, 'Kader PKK ditambahkan.');
                      _load();
                    } else {
                      setModalState(() => saving = false);
                      showDesaSnack(context, (res['error'] ?? 'Gagal menyimpan').toString(), isError: true);
                    }
                  },
            child: Text(saving ? 'Menyimpan...' : 'Simpan Kader'),
          ),
        ],
      ),
    );
  }

  void _openAddDasawisma() {
    final namaCtrl = TextEditingController();
    final dusunCtrl = TextEditingController(text: 'Kediren');
    final ketuaCtrl = TextEditingController();
    final rtCtrl = TextEditingController(text: '1');
    final kkCtrl = TextEditingController(text: '10');
    bool saving = false;

    showDesaFormSheet<void>(
      context,
      title: 'Tambah Kelompok Dasawisma',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          TextField(controller: namaCtrl, decoration: const InputDecoration(labelText: 'Nama Kelompok Dasawisma *')),
          const SizedBox(height: 10),
          TextField(controller: ketuaCtrl, decoration: const InputDecoration(labelText: 'Nama Ketua *')),
          const SizedBox(height: 10),
          Row(
            children: [
              Expanded(flex: 2, child: TextField(controller: dusunCtrl, decoration: const InputDecoration(labelText: 'Dusun *'))),
              const SizedBox(width: 8),
              Expanded(child: TextField(controller: rtCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'RT'))),
              const SizedBox(width: 8),
              Expanded(child: TextField(controller: kkCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Jml KK'))),
            ],
          ),
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: saving
                ? null
                : () async {
                    if (namaCtrl.text.trim().isEmpty || ketuaCtrl.text.trim().isEmpty) return;
                    setModalState(() => saving = true);
                    final res = await ApiService.postJson('/api/mobile/pkk', {
                      'entity': 'dasawisma',
                      'nama': namaCtrl.text.trim(),
                      'dusun': dusunCtrl.text.trim(),
                      'ketua': ketuaCtrl.text.trim(),
                      'rt': int.tryParse(rtCtrl.text) ?? 1,
                      'jumlahKk': int.tryParse(kkCtrl.text) ?? 0,
                    });
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      showDesaSnack(context, 'Kelompok Dasawisma ditambahkan.');
                      _load();
                    } else {
                      setModalState(() => saving = false);
                      showDesaSnack(context, (res['error'] ?? 'Gagal menyimpan').toString(), isError: true);
                    }
                  },
            child: Text(saving ? 'Menyimpan...' : 'Simpan Dasawisma'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('PKK & Dasawisma Desa'),
        actions: [IconButton(icon: const Icon(Icons.refresh_rounded), onPressed: _load)],
        bottom: TabBar(
          controller: _tabCtrl,
          labelColor: Colors.white,
          unselectedLabelColor: const Color(0xFFD8F3DC),
          indicatorColor: Colors.white,
          tabs: [
            Tab(text: 'Kegiatan (${_kegiatan.length})'),
            Tab(text: 'Kader (${_kader.length})'),
            Tab(text: 'Dasawisma (${_dasawisma.length})'),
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
                      padding: const EdgeInsets.fromLTRB(16, 12, 16, 88),
                      children: _kegiatan.isEmpty
                          ? [const DesaEmptyState(icon: Icons.groups_rounded, title: 'Belum Ada Kegiatan PKK', subtitle: 'Agenda dan laporan kegiatan PKK desa akan tampil di sini.')]
                          : _kegiatan.map((raw) {
                              final k = Map<String, dynamic>.from(raw as Map);
                              return Padding(
                                padding: const EdgeInsets.only(bottom: 10),
                                child: DesaCard(
                                  child: Row(
                                    children: [
                                      Expanded(
                                        child: Column(
                                          crossAxisAlignment: CrossAxisAlignment.start,
                                          children: [
                                            DesaStatusBadge(label: (k['kategori'] ?? 'PKK').toString(), color: DesaColors.goTealDark, bgColor: DesaColors.goTealSoft),
                                            const SizedBox(height: 6),
                                            Text((k['nama'] ?? '-').toString(), style: const TextStyle(fontSize: 14.5, fontWeight: FontWeight.w800)),
                                            Text('${k['tanggal']} • ${k['lokasi']} • ${k['jumlahHadir'] ?? 0} hadir', style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk)),
                                          ],
                                        ),
                                      ),
                                      if (_isStaff)
                                        IconButton(
                                          icon: const Icon(Icons.delete_outline_rounded, color: DesaColors.goRed),
                                          onPressed: () async {
                                            final ok = await confirmDesaDelete(context, title: 'Hapus Kegiatan?', message: '${k['nama']} akan dihapus.');
                                            if (!ok) return;
                                            final res = await ApiService.deleteJson('/api/mobile/pkk?entity=kegiatan&id=${k['id']}');
                                            if (!mounted) return;
                                            if (res['success'] == true) _load();
                                          },
                                        ),
                                    ],
                                  ),
                                ),
                              );
                            }).toList(),
                    ),
                    ListView(
                      primary: false,
                      padding: const EdgeInsets.fromLTRB(16, 12, 16, 88),
                      children: _kader.map((raw) {
                        final k = Map<String, dynamic>.from(raw as Map);
                        return Padding(
                          padding: const EdgeInsets.only(bottom: 10),
                          child: DesaCard(
                            child: Row(
                              children: [
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Text((k['nama'] ?? '-').toString(), style: const TextStyle(fontSize: 14.5, fontWeight: FontWeight.w800)),
                                      Text('${k['jabatan'] ?? 'Kader'} • ${k['areaTugas'] ?? 'Desa Kediren'}', style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk)),
                                    ],
                                  ),
                                ),
                                if (_isStaff)
                                  IconButton(
                                    icon: const Icon(Icons.delete_outline_rounded, color: DesaColors.goRed),
                                    onPressed: () async {
                                      final ok = await confirmDesaDelete(context, title: 'Hapus Kader?', message: '${k['nama']} akan dihapus.');
                                      if (!ok) return;
                                      final res = await ApiService.deleteJson('/api/mobile/pkk?entity=kader&id=${k['id']}');
                                      if (!mounted) return;
                                      if (res['success'] == true) _load();
                                    },
                                  ),
                              ],
                            ),
                          ),
                        );
                      }).toList(),
                    ),
                    ListView(
                      primary: false,
                      padding: const EdgeInsets.fromLTRB(16, 12, 16, 88),
                      children: _dasawisma.map((raw) {
                        final d = Map<String, dynamic>.from(raw as Map);
                        return Padding(
                          padding: const EdgeInsets.only(bottom: 10),
                          child: DesaCard(
                            child: Row(
                              children: [
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Text((d['nama'] ?? '-').toString(), style: const TextStyle(fontSize: 14.5, fontWeight: FontWeight.w800)),
                                      Text('Ketua: ${d['ketua']} • Dusun ${d['dusun']} RT ${d['rt']} • ${d['jumlahKk']} KK', style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk)),
                                    ],
                                  ),
                                ),
                                if (_isStaff)
                                  IconButton(
                                    icon: const Icon(Icons.delete_outline_rounded, color: DesaColors.goRed),
                                    onPressed: () async {
                                      final ok = await confirmDesaDelete(context, title: 'Hapus Dasawisma?', message: '${d['nama']} akan dihapus.');
                                      if (!ok) return;
                                      final res = await ApiService.deleteJson('/api/mobile/pkk?entity=dasawisma&id=${d['id']}');
                                      if (!mounted) return;
                                      if (res['success'] == true) _load();
                                    },
                                  ),
                              ],
                            ),
                          ),
                        );
                      }).toList(),
                    ),
                  ],
                ),
      floatingActionButton: _isStaff
          ? FloatingActionButton.extended(
              backgroundColor: DesaColors.goGreen,
              foregroundColor: Colors.white,
              onPressed: () {
                if (_tabCtrl.index == 0) _openAddKegiatan();
                else if (_tabCtrl.index == 1) _openAddKader();
                else _openAddDasawisma();
              },
              icon: const Icon(Icons.add_rounded),
              label: const Text('Tambah', style: TextStyle(fontWeight: FontWeight.w800)),
            )
          : null,
    );
  }
}
