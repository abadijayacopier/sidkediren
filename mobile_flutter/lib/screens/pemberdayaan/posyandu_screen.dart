import 'package:flutter/material.dart';
import '../../services/api_service.dart';
import '../../theme/desa_theme.dart';
import '../../widgets/crud_widgets.dart';

class PosyanduScreen extends StatefulWidget {
  final MobileUser user;

  const PosyanduScreen({super.key, required this.user});

  @override
  State<PosyanduScreen> createState() => _PosyanduScreenState();
}

class _PosyanduScreenState extends State<PosyanduScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabCtrl;
  bool _loading = true;
  String? _error;

  List<dynamic> _jadwal = [];
  List<dynamic> _balita = [];
  List<dynamic> _posyandu = [];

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
    final res = await ApiService.getJson('/api/mobile/posyandu');
    if (!mounted) return;
    if (res['success'] == false) {
      setState(() {
        _error = (res['error'] ?? 'Gagal memuat data Posyandu.').toString();
        _loading = false;
      });
      return;
    }
    setState(() {
      _jadwal = (res['jadwalList'] as List?) ?? [];
      _balita = (res['balitaList'] as List?) ?? [];
      _posyandu = (res['posyanduList'] as List?) ?? [];
      _loading = false;
    });
  }

  void _openAddJadwal() {
    final waktuCtrl = TextEditingController(text: '08:00 - 11:00 WIB');
    final sasaranCtrl = TextEditingController(text: 'Balita, Ibu Hamil & Lansia');
    int? posyanduId = _posyandu.isNotEmpty ? (_posyandu.first['id'] as num).toInt() : null;
    bool saving = false;

    showDesaFormSheet<void>(
      context,
      title: 'Tambah Jadwal Posyandu',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (_posyandu.isNotEmpty) ...[
            DropdownButtonFormField<int>(
              initialValue: posyanduId,
              isExpanded: true,
              decoration: const InputDecoration(labelText: 'Posyandu'),
              items: _posyandu
                  .map((p) => DropdownMenuItem<int>(
                        value: (p['id'] as num).toInt(),
                        child: Text('${p['nama']} (${p['dusun']})', overflow: TextOverflow.ellipsis),
                      ))
                  .toList(),
              onChanged: (v) => setModalState(() => posyanduId = v),
            ),
            const SizedBox(height: 10),
          ],
          TextField(controller: waktuCtrl, decoration: const InputDecoration(labelText: 'Waktu Pelaksanaan')),
          const SizedBox(height: 10),
          TextField(controller: sasaranCtrl, decoration: const InputDecoration(labelText: 'Sasaran Kegiatan')),
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: saving
                ? null
                : () async {
                    setModalState(() => saving = true);
                    final res = await ApiService.postJson('/api/mobile/posyandu', {
                      'entity': 'jadwal',
                      if (posyanduId != null) 'posyanduId': posyanduId,
                      'waktu': waktuCtrl.text.trim(),
                      'sasaran': sasaranCtrl.text.trim(),
                    });
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      showDesaSnack(context, 'Jadwal Posyandu ditambahkan.');
                      _load();
                    } else {
                      setModalState(() => saving = false);
                      showDesaSnack(context, (res['error'] ?? 'Gagal menyimpan').toString(), isError: true);
                    }
                  },
            child: Text(saving ? 'Menyimpan...' : 'Simpan Jadwal'),
          ),
        ],
      ),
    );
  }

  void _openAddBalita() {
    final namaCtrl = TextEditingController();
    final ibuCtrl = TextEditingController();
    final usiaCtrl = TextEditingController(text: '12');
    final beratCtrl = TextEditingController(text: '9.0');
    final tinggiCtrl = TextEditingController(text: '74');
    String jk = 'L';
    String gizi = 'Gizi Baik';
    bool saving = false;

    showDesaFormSheet<void>(
      context,
      title: 'Tambah Balita e-KMS',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          TextField(controller: namaCtrl, decoration: const InputDecoration(labelText: 'Nama Balita *')),
          const SizedBox(height: 10),
          TextField(controller: ibuCtrl, decoration: const InputDecoration(labelText: 'Nama Ibu *')),
          const SizedBox(height: 10),
          Row(
            children: [
              Expanded(
                child: DropdownButtonFormField<String>(
                  initialValue: jk,
                  decoration: const InputDecoration(labelText: 'Kelamin'),
                  items: const [
                    DropdownMenuItem(value: 'L', child: Text('Laki-laki')),
                    DropdownMenuItem(value: 'P', child: Text('Perempuan')),
                  ],
                  onChanged: (v) {
                    if (v != null) setModalState(() => jk = v);
                  },
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: DropdownButtonFormField<String>(
                  initialValue: gizi,
                  decoration: const InputDecoration(labelText: 'Status Gizi'),
                  items: const ['Gizi Baik', 'Gizi Kurang', 'Stunting', 'Gizi Lebih']
                      .map((g) => DropdownMenuItem(value: g, child: Text(g)))
                      .toList(),
                  onChanged: (v) {
                    if (v != null) setModalState(() => gizi = v);
                  },
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          Row(
            children: [
              Expanded(child: TextField(controller: usiaCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Usia (bln)'))),
              const SizedBox(width: 8),
              Expanded(child: TextField(controller: beratCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'BB (kg)'))),
              const SizedBox(width: 8),
              Expanded(child: TextField(controller: tinggiCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'TB (cm)'))),
            ],
          ),
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: saving
                ? null
                : () async {
                    if (namaCtrl.text.trim().isEmpty || ibuCtrl.text.trim().isEmpty) return;
                    setModalState(() => saving = true);
                    final res = await ApiService.postJson('/api/mobile/posyandu', {
                      'entity': 'balita',
                      'nama': namaCtrl.text.trim(),
                      'namaIbu': ibuCtrl.text.trim(),
                      'jenisKelamin': jk,
                      'usiaBulan': int.tryParse(usiaCtrl.text) ?? 12,
                      'beratBadan': double.tryParse(beratCtrl.text) ?? 9.0,
                      'tinggiBadan': double.tryParse(tinggiCtrl.text) ?? 74.0,
                      'statusGizi': gizi,
                    });
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      showDesaSnack(context, 'Data balita e-KMS disimpan.');
                      _load();
                    } else {
                      setModalState(() => saving = false);
                      showDesaSnack(context, (res['error'] ?? 'Gagal menyimpan').toString(), isError: true);
                    }
                  },
            child: Text(saving ? 'Menyimpan...' : 'Simpan Balita'),
          ),
        ],
      ),
    );
  }

  void _openTimbangSheet(Map<String, dynamic> b) {
    final usiaCtrl = TextEditingController(text: '${b['usiaBulan'] ?? 12}');
    final beratCtrl = TextEditingController(text: '${b['beratBadan'] ?? 9.0}');
    final tinggiCtrl = TextEditingController(text: '${b['tinggiBadan'] ?? 74}');
    String gizi = (b['statusGizi'] ?? 'Gizi Baik').toString();
    bool saving = false;

    showDesaFormSheet<void>(
      context,
      title: 'Catat Timbang e-KMS',
      subtitle: '${b['nama']} (Ibu: ${b['namaIbu']})',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              Expanded(child: TextField(controller: usiaCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Usia (bln)'))),
              const SizedBox(width: 8),
              Expanded(child: TextField(controller: beratCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'BB (kg)'))),
              const SizedBox(width: 8),
              Expanded(child: TextField(controller: tinggiCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'TB (cm)'))),
            ],
          ),
          const SizedBox(height: 10),
          DropdownButtonFormField<String>(
            initialValue: ['Gizi Baik', 'Gizi Kurang', 'Stunting', 'Gizi Lebih'].contains(gizi) ? gizi : 'Gizi Baik',
            decoration: const InputDecoration(labelText: 'Status Gizi'),
            items: const ['Gizi Baik', 'Gizi Kurang', 'Stunting', 'Gizi Lebih']
                .map((g) => DropdownMenuItem(value: g, child: Text(g)))
                .toList(),
            onChanged: (v) {
              if (v != null) setModalState(() => gizi = v);
            },
          ),
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: saving
                ? null
                : () async {
                    setModalState(() => saving = true);
                    final res = await ApiService.postJson('/api/mobile/posyandu', {
                      'entity': 'pengukuran',
                      'balitaId': b['id'],
                      'usiaBulan': int.tryParse(usiaCtrl.text) ?? 12,
                      'beratBadan': double.tryParse(beratCtrl.text) ?? 9.0,
                      'tinggiBadan': double.tryParse(tinggiCtrl.text) ?? 74.0,
                      'statusGizi': gizi,
                    });
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      showDesaSnack(context, 'Hasil timbang e-KMS dicatat.');
                      _load();
                    } else {
                      setModalState(() => saving = false);
                      showDesaSnack(context, (res['error'] ?? 'Gagal mencatat').toString(), isError: true);
                    }
                  },
            child: Text(saving ? 'Menyimpan...' : 'Simpan Pengukuran'),
          ),
        ],
      ),
    );
  }

  void _openAddPosyandu() {
    final namaCtrl = TextEditingController();
    final dusunCtrl = TextEditingController(text: 'Kediren');
    bool saving = false;

    showDesaFormSheet<void>(
      context,
      title: 'Tambah Master Posyandu',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          TextField(controller: namaCtrl, decoration: const InputDecoration(labelText: 'Nama Posyandu *')),
          const SizedBox(height: 10),
          TextField(controller: dusunCtrl, decoration: const InputDecoration(labelText: 'Dusun *')),
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: saving
                ? null
                : () async {
                    if (namaCtrl.text.trim().isEmpty) return;
                    setModalState(() => saving = true);
                    final res = await ApiService.postJson('/api/mobile/posyandu', {
                      'entity': 'posyandu',
                      'nama': namaCtrl.text.trim(),
                      'dusun': dusunCtrl.text.trim(),
                    });
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      showDesaSnack(context, 'Master Posyandu ditambahkan.');
                      _load();
                    } else {
                      setModalState(() => saving = false);
                      showDesaSnack(context, (res['error'] ?? 'Gagal menyimpan').toString(), isError: true);
                    }
                  },
            child: Text(saving ? 'Menyimpan...' : 'Simpan Posyandu'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Posyandu & e-KMS Balita'),
        actions: [IconButton(icon: const Icon(Icons.refresh_rounded), onPressed: _load)],
        bottom: TabBar(
          controller: _tabCtrl,
          labelColor: Colors.white,
          unselectedLabelColor: const Color(0xFFD8F3DC),
          indicatorColor: Colors.white,
          tabs: [
            Tab(text: 'Jadwal (${_jadwal.length})'),
            Tab(text: 'e-KMS (${_balita.length})'),
            Tab(text: 'Posyandu (${_posyandu.length})'),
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
                    RefreshIndicator(
                      color: DesaColors.goGreen,
                      onRefresh: _load,
                      child: ListView(
                        primary: false,
                        padding: const EdgeInsets.fromLTRB(16, 12, 16, 88),
                        children: _jadwal.isEmpty
                            ? [
                                const DesaEmptyState(
                                  icon: Icons.event_available_rounded,
                                  title: 'Belum Ada Jadwal Posyandu',
                                  subtitle: 'Jadwal posyandu dusun akan tampil di sini.',
                                ),
                              ]
                            : _jadwal.map((raw) {
                                final j = Map<String, dynamic>.from(raw as Map);
                                return Padding(
                                  padding: const EdgeInsets.only(bottom: 10),
                                  child: DesaCard(
                                    child: Row(
                                      children: [
                                        Expanded(
                                          child: Column(
                                            crossAxisAlignment: CrossAxisAlignment.start,
                                            children: [
                                              Text('${j['posyanduNama']} (${j['dusun']})', style: const TextStyle(fontSize: 14.5, fontWeight: FontWeight.w800)),
                                              const SizedBox(height: 4),
                                              Text('${j['tanggal']} • ${j['waktu']}', style: const TextStyle(fontSize: 12, color: DesaColors.goGreen, fontWeight: FontWeight.w700)),
                                              Text('Sasaran: ${j['sasaran']} • Kader: ${j['kaderNama']}', style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk)),
                                            ],
                                          ),
                                        ),
                                        if (_isStaff)
                                          IconButton(
                                            icon: const Icon(Icons.delete_outline_rounded, color: DesaColors.goRed),
                                            onPressed: () async {
                                              final ok = await confirmDesaDelete(context, title: 'Hapus Jadwal?', message: 'Jadwal Posyandu ini akan dihapus.');
                                              if (!ok) return;
                                              final res = await ApiService.deleteJson('/api/mobile/posyandu?entity=jadwal&id=${j['id']}');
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
                    ),
                    RefreshIndicator(
                      color: DesaColors.goGreen,
                      onRefresh: _load,
                      child: ListView(
                        primary: false,
                        padding: const EdgeInsets.fromLTRB(16, 12, 16, 88),
                        children: _balita.isEmpty
                            ? [
                                const DesaEmptyState(
                                  icon: Icons.child_care_rounded,
                                  title: 'Belum Ada Data Balita e-KMS',
                                  subtitle: 'Pantau berat badan, tinggi badan, dan status gizi balita desa.',
                                ),
                              ]
                            : _balita.map((raw) {
                                final b = Map<String, dynamic>.from(raw as Map);
                                return Padding(
                                  padding: const EdgeInsets.only(bottom: 10),
                                  child: DesaCard(
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Row(
                                          children: [
                                            Expanded(child: Text((b['nama'] ?? '-').toString(), style: const TextStyle(fontSize: 14.5, fontWeight: FontWeight.w800))),
                                            DesaStatusBadge(
                                              label: (b['statusGizi'] ?? 'Gizi Baik').toString(),
                                              color: b['statusGizi'] == 'Gizi Baik' ? DesaColors.goGreen : DesaColors.goOrange,
                                              bgColor: b['statusGizi'] == 'Gizi Baik' ? DesaColors.goGreenSoft : DesaColors.goOrangeSoft,
                                            ),
                                          ],
                                        ),
                                        const SizedBox(height: 4),
                                        Text('Ibu: ${b['namaIbu']} • ${b['posyanduNama']}', style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk)),
                                        Text('Usia: ${b['usiaBulan']} bln • BB: ${b['beratBadan']} kg • TB: ${b['tinggiBadan']} cm', style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700)),
                                        if (_isStaff) ...[
                                          const SizedBox(height: 8),
                                          Wrap(
                                            spacing: 8,
                                            children: [
                                              OutlinedButton.icon(
                                                style: OutlinedButton.styleFrom(minimumSize: const Size(0, 32), padding: const EdgeInsets.symmetric(horizontal: 10)),
                                                onPressed: () => _openTimbangSheet(b),
                                                icon: const Icon(Icons.monitor_weight_outlined, size: 14),
                                                label: const Text('Catat Timbang', style: TextStyle(fontSize: 11.5)),
                                              ),
                                              TextButton.icon(
                                                style: TextButton.styleFrom(foregroundColor: DesaColors.goRed, minimumSize: const Size(0, 32)),
                                                onPressed: () async {
                                                  final ok = await confirmDesaDelete(context, title: 'Hapus Balita?', message: 'Data ${b['nama']} akan dihapus.');
                                                  if (!ok) return;
                                                  final res = await ApiService.deleteJson('/api/mobile/posyandu?entity=balita&id=${b['id']}');
                                                  if (!mounted) return;
                                                  if (res['success'] == true) _load();
                                                },
                                                icon: const Icon(Icons.delete_outline_rounded, size: 14),
                                                label: const Text('Hapus', style: TextStyle(fontSize: 11.5)),
                                              ),
                                            ],
                                          ),
                                        ],
                                      ],
                                    ),
                                  ),
                                );
                              }).toList(),
                      ),
                    ),
                    RefreshIndicator(
                      color: DesaColors.goGreen,
                      onRefresh: _load,
                      child: ListView(
                        primary: false,
                        padding: const EdgeInsets.fromLTRB(16, 12, 16, 88),
                        children: _posyandu.map((raw) {
                          final p = Map<String, dynamic>.from(raw as Map);
                          return Padding(
                            padding: const EdgeInsets.only(bottom: 10),
                            child: DesaCard(
                              child: Row(
                                children: [
                                  const Icon(Icons.local_hospital_rounded, color: DesaColors.goGreen),
                                  const SizedBox(width: 12),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Text((p['nama'] ?? '-').toString(), style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w800)),
                                        Text('Dusun ${p['dusun'] ?? '-'}', style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk)),
                                      ],
                                    ),
                                  ),
                                  if (_isStaff)
                                    IconButton(
                                      icon: const Icon(Icons.delete_outline_rounded, color: DesaColors.goRed),
                                      onPressed: () async {
                                        final ok = await confirmDesaDelete(context, title: 'Hapus Posyandu?', message: '${p['nama']} akan dihapus.');
                                        if (!ok) return;
                                        final res = await ApiService.deleteJson('/api/mobile/posyandu?entity=posyandu&id=${p['id']}');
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
                    ),
                  ],
                ),
      floatingActionButton: _isStaff
          ? FloatingActionButton.extended(
              backgroundColor: DesaColors.goGreen,
              foregroundColor: Colors.white,
              onPressed: () {
                if (_tabCtrl.index == 0) _openAddJadwal();
                else if (_tabCtrl.index == 1) _openAddBalita();
                else _openAddPosyandu();
              },
              icon: const Icon(Icons.add_rounded),
              label: const Text('Tambah', style: TextStyle(fontWeight: FontWeight.w800)),
            )
          : null,
    );
  }
}
