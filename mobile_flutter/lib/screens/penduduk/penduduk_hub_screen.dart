import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../services/api_service.dart';
import '../../theme/desa_theme.dart';
import '../../widgets/crud_widgets.dart';
import 'kk_preview_screen.dart';

class PendudukHubScreen extends StatefulWidget {
  final MobileUser user;
  final int initialTab;

  const PendudukHubScreen({
    super.key,
    required this.user,
    this.initialTab = 0,
  });

  @override
  State<PendudukHubScreen> createState() => _PendudukHubScreenState();
}

class _PendudukHubScreenState extends State<PendudukHubScreen>
    with SingleTickerProviderStateMixin {
  TabController? _tabCtrl;
  bool _loading = true;
  String? _error;

  List<dynamic> _penduduk = [];
  List<dynamic> _keluarga = [];
  List<dynamic> _mutasi = [];
  List<dynamic> _wilayah = [];
  int _totalPenduduk = 0;

  final _searchCtrl = TextEditingController();

  bool get _isStaff => widget.user.isPengurus;

  @override
  void initState() {
    super.initState();
    if (_isStaff) {
      _tabCtrl = TabController(
        length: 4,
        vsync: this,
        initialIndex: widget.initialTab.clamp(0, 3),
      );
    }
    _loadAll();
  }

  @override
  void dispose() {
    _tabCtrl?.dispose();
    _searchCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadAll() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      if (!_isStaff) {
        final kkRes = await ApiService.getJson('/api/mobile/keluarga?mine=1');
        if (!mounted) return;
        if (kkRes['success'] == false) {
          setState(() {
            _error = (kkRes['error'] ?? 'Gagal memuat Kartu Keluarga.').toString();
            _loading = false;
          });
          return;
        }
        setState(() {
          _keluarga = (kkRes['data'] as List?) ?? [];
          _loading = false;
        });
        return;
      }

      final q = _searchCtrl.text.trim();
      final qParam = q.isEmpty ? '' : '?q=${Uri.encodeQueryComponent(q)}';
      final results = await Future.wait([
        ApiService.getJson('/api/mobile/penduduk$qParam'),
        ApiService.getJson('/api/mobile/keluarga$qParam'),
        ApiService.getJson('/api/mobile/mutasi'),
        ApiService.getJson('/api/mobile/wilayah'),
      ]);
      if (!mounted) return;

      final pRes = results[0];
      if (pRes['success'] == false && pRes['data'] == null) {
        setState(() {
          _error = (pRes['error'] ?? 'Gagal memuat data kependudukan.').toString();
          _loading = false;
        });
        return;
      }
      setState(() {
        _penduduk = (pRes['data'] as List?) ?? [];
        _totalPenduduk = ((pRes['meta']?['total'] as num?)?.toInt()) ?? _penduduk.length;
        _keluarga = (results[1]['data'] as List?) ?? [];
        _mutasi = (results[2]['data'] as List?) ?? [];
        _wilayah = (results[3]['data'] as List?) ?? [];
        _loading = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _error = 'Gagal memuat data: $e';
        _loading = false;
      });
    }
  }

  void _openPendudukSheet({Map<String, dynamic>? existing}) {
    final nikCtrl = TextEditingController(text: (existing?['nik'] ?? '').toString());
    final kkCtrl = TextEditingController(text: (existing?['noKk'] ?? '').toString());
    final namaCtrl = TextEditingController(text: (existing?['namaLengkap'] ?? '').toString());
    final tempatCtrl = TextEditingController(text: (existing?['tempatLahir'] ?? '').toString());
    final pekerjaanCtrl = TextEditingController(text: (existing?['pekerjaan'] ?? '').toString());
    final dusunCtrl = TextEditingController(text: (existing?['dusun'] ?? 'Kediren').toString());
    final rtCtrl = TextEditingController(text: (existing?['rt'] ?? '01').toString());
    final rwCtrl = TextEditingController(text: (existing?['rw'] ?? '01').toString());
    String jk = (existing?['jenisKelamin'] ?? 'L').toString() == 'P' ? 'P' : 'L';
    String agama = (existing?['agama'] ?? 'Islam').toString();
    String shdk = (existing?['statusDalamKeluarga'] ?? 'Kepala Keluarga').toString();
    bool saving = false;
    String? formError;

    showDesaFormSheet<void>(
      context,
      title: existing == null ? 'Tambah Penduduk Baru' : 'Edit Data Penduduk',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (formError != null) ...[
            Text(formError!, style: const TextStyle(fontSize: 12, color: DesaColors.goRed, fontWeight: FontWeight.w700)),
            const SizedBox(height: 10),
          ],
          TextField(
            controller: nikCtrl,
            enabled: existing == null,
            keyboardType: TextInputType.number,
            maxLength: 16,
            decoration: const InputDecoration(labelText: 'NIK (16 Digit) *', counterText: ''),
          ),
          const SizedBox(height: 10),
          TextField(
            controller: kkCtrl,
            enabled: existing == null,
            keyboardType: TextInputType.number,
            maxLength: 16,
            decoration: const InputDecoration(labelText: 'No. Kartu Keluarga (16 Digit) *', counterText: ''),
          ),
          const SizedBox(height: 10),
          TextField(controller: namaCtrl, decoration: const InputDecoration(labelText: 'Nama Lengkap *')),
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
              const SizedBox(width: 10),
              Expanded(
                child: DropdownButtonFormField<String>(
                  initialValue: ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu'].contains(agama)
                      ? agama
                      : 'Islam',
                  decoration: const InputDecoration(labelText: 'Agama'),
                  items: const ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu']
                      .map((a) => DropdownMenuItem(value: a, child: Text(a)))
                      .toList(),
                  onChanged: (v) {
                    if (v != null) setModalState(() => agama = v);
                  },
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          TextField(controller: tempatCtrl, decoration: const InputDecoration(labelText: 'Tempat Lahir')),
          const SizedBox(height: 10),
          TextField(controller: pekerjaanCtrl, decoration: const InputDecoration(labelText: 'Pekerjaan')),
          const SizedBox(height: 10),
          DropdownButtonFormField<String>(
            initialValue: ['Kepala Keluarga', 'Istri', 'Anak', 'Famili Lain', 'Anggota'].contains(shdk)
                ? shdk
                : 'Anggota',
            decoration: const InputDecoration(labelText: 'Status Hubungan Dalam Keluarga'),
            items: const ['Kepala Keluarga', 'Istri', 'Anak', 'Famili Lain', 'Anggota']
                .map((s) => DropdownMenuItem(value: s, child: Text(s)))
                .toList(),
            onChanged: (v) {
              if (v != null) setModalState(() => shdk = v);
            },
          ),
          if (existing == null) ...[
            const SizedBox(height: 10),
            Row(
              children: [
                Expanded(flex: 2, child: TextField(controller: dusunCtrl, decoration: const InputDecoration(labelText: 'Dusun'))),
                const SizedBox(width: 8),
                Expanded(child: TextField(controller: rtCtrl, decoration: const InputDecoration(labelText: 'RT'))),
                const SizedBox(width: 8),
                Expanded(child: TextField(controller: rwCtrl, decoration: const InputDecoration(labelText: 'RW'))),
              ],
            ),
          ],
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: saving
                ? null
                : () async {
                    if (namaCtrl.text.trim().isEmpty ||
                        (existing == null && (nikCtrl.text.trim().length != 16 || kkCtrl.text.trim().length != 16))) {
                      setModalState(() => formError = 'NIK (16 digit), No KK (16 digit), dan Nama wajib diisi.');
                      return;
                    }
                    setModalState(() {
                      saving = true;
                      formError = null;
                    });
                    final body = {
                      'nik': nikCtrl.text.trim(),
                      'noKk': kkCtrl.text.trim(),
                      'namaLengkap': namaCtrl.text.trim(),
                      'jenisKelamin': jk,
                      'agama': agama,
                      'tempatLahir': tempatCtrl.text.trim(),
                      'pekerjaan': pekerjaanCtrl.text.trim(),
                      'statusDalamKeluarga': shdk,
                      'dusun': dusunCtrl.text.trim(),
                      'rt': rtCtrl.text.trim(),
                      'rw': rwCtrl.text.trim(),
                    };
                    final res = existing == null
                        ? await ApiService.postJson('/api/mobile/penduduk', body)
                        : await ApiService.putJson('/api/mobile/penduduk', body);
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      showDesaSnack(context, 'Data penduduk disimpan.');
                      _loadAll();
                    } else {
                      setModalState(() {
                        saving = false;
                        formError = (res['error'] ?? 'Gagal menyimpan data.').toString();
                      });
                    }
                  },
            child: Text(saving ? 'Menyimpan...' : 'Simpan Data Penduduk'),
          ),
        ],
      ),
    );
  }

  Future<void> _generatePinWarga(Map<String, dynamic> p) async {
    final res = await ApiService.patchJson('/api/mobile/penduduk', {'nik': p['nik']});
    if (!mounted) return;
    if (res['success'] == true) {
      final pin = (res['pin'] ?? '').toString();
      await showDialog<void>(
        context: context,
        builder: (ctx) => AlertDialog(
          backgroundColor: DesaColors.surfaceWhite,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
          title: const Text('PIN Akses Warga Dibuat', style: TextStyle(fontSize: 16.5, fontWeight: FontWeight.w800)),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Nama: ${p['namaLengkap']}', style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700)),
              Text('NIK: ${p['nik']}', style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk)),
              const SizedBox(height: 12),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: DesaColors.goGreenSoft,
                  borderRadius: BorderRadius.circular(14),
                ),
                child: Column(
                  children: [
                    const Text('PIN 6 DIGIT BARU', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: DesaColors.goGreenDeep)),
                    const SizedBox(height: 4),
                    Text(
                      pin,
                      style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w900, letterSpacing: 6, color: DesaColors.goGreenDeep),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 8),
              const Text(
                'Catat atau salin PIN ini untuk diberikan kepada warga. PIN disimpan terenkripsi di database.',
                style: TextStyle(fontSize: 11.5, color: DesaColors.mutedInk),
              ),
            ],
          ),
          actions: [
            TextButton.icon(
              onPressed: () {
                Clipboard.setData(ClipboardData(text: 'NIK: ${p['nik']}\nPIN Smart Desa: $pin'));
                showDesaSnack(context, 'NIK & PIN disalin ke clipboard.');
              },
              icon: const Icon(Icons.copy_rounded, size: 16),
              label: const Text('Salin'),
            ),
            ElevatedButton(
              onPressed: () => Navigator.pop(ctx),
              child: const Text('Selesai'),
            ),
          ],
        ),
      );
      _loadAll();
    } else {
      showDesaSnack(context, (res['error'] ?? 'Gagal generate PIN').toString(), isError: true);
    }
  }

  void _openKeluargaSheet({Map<String, dynamic>? existing}) {
    final kkCtrl = TextEditingController(text: (existing?['noKk'] ?? '').toString());
    final nikCtrl = TextEditingController(text: (existing?['kepalaKeluargaNik'] ?? '').toString());
    final alamatCtrl = TextEditingController(text: (existing?['alamat'] ?? 'Desa Kediren').toString());
    final dusunCtrl = TextEditingController(text: (existing?['dusun'] ?? 'Kediren').toString());
    final rtCtrl = TextEditingController(text: (existing?['rt'] ?? '01').toString());
    final rwCtrl = TextEditingController(text: (existing?['rw'] ?? '01').toString());
    bool saving = false;

    showDesaFormSheet<void>(
      context,
      title: existing == null ? 'Tambah Kartu Keluarga' : 'Edit Kartu Keluarga',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          TextField(
            controller: kkCtrl,
            enabled: existing == null,
            keyboardType: TextInputType.number,
            maxLength: 16,
            decoration: const InputDecoration(labelText: 'No. KK (16 Digit) *', counterText: ''),
          ),
          const SizedBox(height: 10),
          TextField(
            controller: nikCtrl,
            keyboardType: TextInputType.number,
            maxLength: 16,
            decoration: const InputDecoration(labelText: 'NIK Kepala Keluarga (16 Digit) *', counterText: ''),
          ),
          const SizedBox(height: 10),
          TextField(controller: alamatCtrl, decoration: const InputDecoration(labelText: 'Alamat')),
          const SizedBox(height: 10),
          Row(
            children: [
              Expanded(flex: 2, child: TextField(controller: dusunCtrl, decoration: const InputDecoration(labelText: 'Dusun'))),
              const SizedBox(width: 8),
              Expanded(child: TextField(controller: rtCtrl, decoration: const InputDecoration(labelText: 'RT'))),
              const SizedBox(width: 8),
              Expanded(child: TextField(controller: rwCtrl, decoration: const InputDecoration(labelText: 'RW'))),
            ],
          ),
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: saving
                ? null
                : () async {
                    setModalState(() => saving = true);
                    final body = {
                      'noKk': kkCtrl.text.trim(),
                      'kepalaKeluargaNik': nikCtrl.text.trim(),
                      'alamat': alamatCtrl.text.trim(),
                      'dusun': dusunCtrl.text.trim(),
                      'rt': rtCtrl.text.trim(),
                      'rw': rwCtrl.text.trim(),
                    };
                    final res = existing == null
                        ? await ApiService.postJson('/api/mobile/keluarga', body)
                        : await ApiService.putJson('/api/mobile/keluarga', body);
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      showDesaSnack(context, 'Kartu Keluarga disimpan.');
                      _loadAll();
                    } else {
                      setModalState(() => saving = false);
                      showDesaSnack(context, (res['error'] ?? 'Gagal menyimpan').toString(), isError: true);
                    }
                  },
            child: Text(saving ? 'Menyimpan...' : 'Simpan KK'),
          ),
        ],
      ),
    );
  }

  void _openMutasiSheet() {
    final nikCtrl = TextEditingController();
    final ketCtrl = TextEditingController();
    String jenis = 'Kelahiran';
    bool saving = false;

    showDesaFormSheet<void>(
      context,
      title: 'Catat Mutasi LAMPID',
      subtitle: 'Lahir, Mati, Pindah Keluar, atau Pendatang Baru',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          TextField(
            controller: nikCtrl,
            keyboardType: TextInputType.number,
            maxLength: 16,
            decoration: const InputDecoration(labelText: 'NIK Penduduk (16 Digit) *', counterText: ''),
          ),
          const SizedBox(height: 10),
          DropdownButtonFormField<String>(
            initialValue: jenis,
            decoration: const InputDecoration(labelText: 'Jenis Mutasi *'),
            items: const ['Kelahiran', 'Kematian', 'Pindah Keluar', 'Pendatang']
                .map((j) => DropdownMenuItem(value: j, child: Text(j)))
                .toList(),
            onChanged: (v) {
              if (v != null) setModalState(() => jenis = v);
            },
          ),
          const SizedBox(height: 10),
          TextField(controller: ketCtrl, maxLines: 2, decoration: const InputDecoration(labelText: 'Keterangan Mutasi')),
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: saving
                ? null
                : () async {
                    if (nikCtrl.text.trim().length != 16) return;
                    setModalState(() => saving = true);
                    final res = await ApiService.postJson('/api/mobile/mutasi', {
                      'nik': nikCtrl.text.trim(),
                      'jenisMutasi': jenis,
                      'keterangan': ketCtrl.text.trim(),
                    });
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      showDesaSnack(context, 'Mutasi $jenis berhasil dicatat.');
                      _loadAll();
                    } else {
                      setModalState(() => saving = false);
                      showDesaSnack(context, (res['error'] ?? 'Gagal mencatat mutasi').toString(), isError: true);
                    }
                  },
            child: Text(saving ? 'Menyimpan...' : 'Catat Mutasi'),
          ),
        ],
      ),
    );
  }

  void _openWilayahSheet({String type = 'dusun', int? dusunId}) {
    final namaCtrl = TextEditingController();
    final rtCtrl = TextEditingController();
    final rwCtrl = TextEditingController(text: '01');
    final ketuaCtrl = TextEditingController();
    bool saving = false;

    showDesaFormSheet<void>(
      context,
      title: type == 'rt' ? 'Tambah RT/RW Baru' : 'Tambah Dusun Baru',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (type == 'dusun') ...[
            TextField(controller: namaCtrl, decoration: const InputDecoration(labelText: 'Nama Dusun *')),
            const SizedBox(height: 10),
            TextField(controller: ketuaCtrl, decoration: const InputDecoration(labelText: 'Nama Kepala Dusun')),
          ] else ...[
            Row(
              children: [
                Expanded(child: TextField(controller: rtCtrl, decoration: const InputDecoration(labelText: 'Nomor RT *'))),
                const SizedBox(width: 10),
                Expanded(child: TextField(controller: rwCtrl, decoration: const InputDecoration(labelText: 'Nomor RW *'))),
              ],
            ),
            const SizedBox(height: 10),
            TextField(controller: ketuaCtrl, decoration: const InputDecoration(labelText: 'Nama Ketua RT')),
          ],
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: saving
                ? null
                : () async {
                    setModalState(() => saving = true);
                    final body = type == 'rt'
                        ? {
                            'type': 'rt',
                            'dusunId': dusunId,
                            'rt': rtCtrl.text.trim(),
                            'rw': rwCtrl.text.trim(),
                            'ketuaRtNama': ketuaCtrl.text.trim(),
                          }
                        : {
                            'type': 'dusun',
                            'nama': namaCtrl.text.trim(),
                            'kepalaDusunNama': ketuaCtrl.text.trim(),
                          };
                    final res = await ApiService.postJson('/api/mobile/wilayah', body);
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      showDesaSnack(context, 'Wilayah berhasil ditambahkan.');
                      _loadAll();
                    } else {
                      setModalState(() => saving = false);
                      showDesaSnack(context, (res['error'] ?? 'Gagal menambah wilayah').toString(), isError: true);
                    }
                  },
            child: Text(saving ? 'Menyimpan...' : 'Simpan Wilayah'),
          ),
        ],
      ),
    );
  }

  Widget _buildWargaKkView() {
    if (_keluarga.isEmpty) {
      return const DesaEmptyState(
        icon: Icons.family_restroom_rounded,
        title: 'Data Kartu Keluarga Tidak Ditemukan',
        subtitle: 'Hubungi Operator Desa Kediren untuk memverifikasi No. KK akun Anda.',
      );
    }
    final kk = Map<String, dynamic>.from(_keluarga.first as Map);
    final members = (kk['penduduk'] as List?) ?? [];

    return RefreshIndicator(
      color: DesaColors.goGreen,
      onRefresh: _loadAll,
      child: ListView(
        primary: false,
        padding: const EdgeInsets.all(16),
        children: [
          DesaOfficialDocCard(
            eyebrow: 'Kartu Keluarga Digital',
            title: 'Pemerintah Desa Kediren',
            docNumber: 'No. KK: ${kk['noKk'] ?? '-'}',
            subtitle: 'Dusun ${kk['dusun'] ?? '-'} • RT ${kk['rt'] ?? '-'} / RW ${kk['rw'] ?? '-'}',
            footer: (kk['alamat'] ?? 'Desa Kediren, Kec. Lembeyan, Kab. Magetan').toString(),
            icon: Icons.family_restroom_rounded,
            onCopyNumber: () {
              Clipboard.setData(ClipboardData(text: (kk['noKk'] ?? '').toString()));
              showDesaSnack(context, 'No. KK disalin: ${kk['noKk']}');
            },
          ),
          const SizedBox(height: 12),
          ElevatedButton.icon(
            onPressed: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => KkNationalPreviewScreen(keluarga: kk)),
            ),
            icon: const Icon(Icons.preview_rounded, size: 19),
            label: const Text('Lihat Mode Preview KK Nasional'),
          ),
          const SizedBox(height: 16),
          Text(
            'Anggota Keluarga (${members.length} Jiwa)',
            style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w800, color: DesaColors.ink),
          ),
          const SizedBox(height: 10),
          ...members.map((raw) {
            final m = Map<String, dynamic>.from(raw as Map);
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
                            (m['namaLengkap'] ?? '-').toString(),
                            style: const TextStyle(fontSize: 14.5, fontWeight: FontWeight.w800),
                          ),
                        ),
                        DesaStatusBadge(
                          label: (m['statusDalamKeluarga'] ?? 'Anggota').toString(),
                          color: DesaColors.goGreen,
                          bgColor: DesaColors.goGreenSoft,
                        ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Text('NIK: ${m['nik'] ?? '-'}', style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk, fontWeight: FontWeight.w600)),
                    const SizedBox(height: 4),
                    Text(
                      '${m['jenisKelamin'] == 'P' ? 'Perempuan' : 'Laki-laki'} • ${m['agama'] ?? '-'} • ${m['pekerjaan'] ?? '-'}',
                      style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk),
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

  Widget _buildPendudukTab() {
    return RefreshIndicator(
      color: DesaColors.goGreen,
      onRefresh: _loadAll,
      child: ListView(
        primary: false,
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 88),
        children: [
          DesaSearchBar(
            controller: _searchCtrl,
            hintText: 'Cari NIK, No. KK, atau Nama Penduduk...',
            onSubmitted: _loadAll,
          ),
          const SizedBox(height: 10),
          Row(
            children: [
              Expanded(
                child: Text(
                  'Menampilkan ${_penduduk.length} dari $_totalPenduduk jiwa',
                  style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk, fontWeight: FontWeight.w700),
                ),
              ),
              TextButton.icon(
                onPressed: _loadAll,
                icon: const Icon(Icons.search_rounded, size: 16),
                label: const Text('Cari'),
              ),
            ],
          ),
          if (_penduduk.isEmpty)
            DesaEmptyState(
              icon: Icons.people_outline_rounded,
              title: 'Data Penduduk Kosong',
              subtitle: 'Tambahkan data penduduk baru atau ubah kata kunci pencarian.',
              actionLabel: 'Tambah Penduduk',
              onAction: () => _openPendudukSheet(),
            )
          else
            ..._penduduk.map((raw) {
              final p = Map<String, dynamic>.from(raw as Map);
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
                              (p['namaLengkap'] ?? '-').toString(),
                              style: const TextStyle(fontSize: 14.5, fontWeight: FontWeight.w800),
                            ),
                          ),
                          DesaStatusBadge(
                            label: p['hasPin'] == true ? 'PIN Aktif' : 'Belum PIN',
                            color: p['hasPin'] == true ? DesaColors.goGreen : DesaColors.goGold,
                            bgColor: p['hasPin'] == true ? DesaColors.goGreenSoft : DesaColors.goGoldSoft,
                          ),
                        ],
                      ),
                      const SizedBox(height: 4),
                      Text('NIK: ${p['nik']} • KK: ${p['noKk']}', style: const TextStyle(fontSize: 11.5, color: DesaColors.mutedInk, fontWeight: FontWeight.w600)),
                      Text(
                        'Dusun ${p['dusun']} RT ${p['rt']}/RW ${p['rw']} • ${p['pekerjaan'] ?? '-'}',
                        style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk),
                      ),
                      const SizedBox(height: 8),
                      Wrap(
                        spacing: 8,
                        runSpacing: 6,
                        children: [
                          OutlinedButton.icon(
                            style: OutlinedButton.styleFrom(minimumSize: const Size(0, 34), padding: const EdgeInsets.symmetric(horizontal: 10)),
                            onPressed: () => _generatePinWarga(p),
                            icon: const Icon(Icons.vpn_key_rounded, size: 14),
                            label: const Text('Reset PIN', style: TextStyle(fontSize: 11.5)),
                          ),
                          OutlinedButton.icon(
                            style: OutlinedButton.styleFrom(minimumSize: const Size(0, 34), padding: const EdgeInsets.symmetric(horizontal: 10)),
                            onPressed: () => _openPendudukSheet(existing: p),
                            icon: const Icon(Icons.edit_rounded, size: 14),
                            label: const Text('Edit', style: TextStyle(fontSize: 11.5)),
                          ),
                          TextButton.icon(
                            style: TextButton.styleFrom(foregroundColor: DesaColors.goRed, minimumSize: const Size(0, 34)),
                            onPressed: () async {
                              final ok = await confirmDesaDelete(
                                context,
                                title: 'Hapus Data Penduduk?',
                                message: 'Data ${p['namaLengkap']} (${p['nik']}) akan dihapus permanen.',
                              );
                              if (!ok) return;
                              final res = await ApiService.deleteJson('/api/mobile/penduduk?nik=${p['nik']}');
                              if (!mounted) return;
                              if (res['success'] == true) {
                                showDesaSnack(context, 'Penduduk dihapus.');
                                _loadAll();
                              } else {
                                showDesaSnack(context, (res['error'] ?? 'Gagal menghapus').toString(), isError: true);
                              }
                            },
                            icon: const Icon(Icons.delete_outline_rounded, size: 15),
                            label: const Text('Hapus', style: TextStyle(fontSize: 11.5)),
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

  Widget _buildKeluargaTab() {
    return RefreshIndicator(
      color: DesaColors.goGreen,
      onRefresh: _loadAll,
      child: ListView(
        primary: false,
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 88),
        children: [
          ElevatedButton.icon(
            onPressed: () => _openKeluargaSheet(),
            icon: const Icon(Icons.add_home_rounded, size: 18),
            label: const Text('Tambah Kartu Keluarga Baru'),
          ),
          const SizedBox(height: 12),
          ..._keluarga.map((raw) {
            final k = Map<String, dynamic>.from(raw as Map);
            final members = (k['penduduk'] as List?) ?? [];
            return Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: DesaCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Text('KK: ${k['noKk']}', style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w800)),
                        ),
                        DesaStatusBadge(label: '${members.length} Jiwa', color: DesaColors.goTealDark, bgColor: DesaColors.goTealSoft),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Text('Dusun ${k['dusun'] ?? '-'} RT ${k['rt'] ?? '-'}/RW ${k['rw'] ?? '-'}', style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk)),
                    if (members.isNotEmpty) ...[
                      const SizedBox(height: 6),
                      Text(
                        members.map((m) => m['namaLengkap']).join(', '),
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
                      ),
                    ],
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      runSpacing: 6,
                      children: [
                        ElevatedButton.icon(
                          style: ElevatedButton.styleFrom(minimumSize: const Size(0, 34), padding: const EdgeInsets.symmetric(horizontal: 10)),
                          onPressed: () => Navigator.push(
                            context,
                            MaterialPageRoute(builder: (_) => KkNationalPreviewScreen(keluarga: k)),
                          ),
                          icon: const Icon(Icons.preview_rounded, size: 15),
                          label: const Text('Preview KK', style: TextStyle(fontSize: 11.5)),
                        ),
                        OutlinedButton.icon(
                          style: OutlinedButton.styleFrom(minimumSize: const Size(0, 34), padding: const EdgeInsets.symmetric(horizontal: 10)),
                          onPressed: () => _openKeluargaSheet(existing: k),
                          icon: const Icon(Icons.edit_rounded, size: 14),
                          label: const Text('Edit KK', style: TextStyle(fontSize: 11.5)),
                        ),
                        TextButton.icon(
                          style: TextButton.styleFrom(foregroundColor: DesaColors.goRed, minimumSize: const Size(0, 34)),
                          onPressed: () async {
                            final ok = await confirmDesaDelete(
                              context,
                              title: 'Hapus Kartu Keluarga?',
                              message: 'KK ${k['noKk']} akan dihapus.',
                            );
                            if (!ok) return;
                            final res = await ApiService.deleteJson('/api/mobile/keluarga?noKk=${k['noKk']}');
                            if (!mounted) return;
                            if (res['success'] == true) {
                              showDesaSnack(context, 'Kartu Keluarga dihapus.');
                              _loadAll();
                            } else {
                              showDesaSnack(context, (res['error'] ?? 'Gagal menghapus').toString(), isError: true);
                            }
                          },
                          icon: const Icon(Icons.delete_outline_rounded, size: 15),
                          label: const Text('Hapus', style: TextStyle(fontSize: 11.5)),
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

  Widget _buildMutasiTab() {
    return RefreshIndicator(
      color: DesaColors.goGreen,
      onRefresh: _loadAll,
      child: ListView(
        primary: false,
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 88),
        children: [
          ElevatedButton.icon(
            onPressed: _openMutasiSheet,
            icon: const Icon(Icons.swap_horiz_rounded, size: 18),
            label: const Text('Catat Mutasi LAMPID'),
          ),
          const SizedBox(height: 12),
          if (_mutasi.isEmpty)
            const DesaEmptyState(
              icon: Icons.sync_alt_rounded,
              title: 'Belum Ada Catatan Mutasi',
              subtitle: 'Catat peristiwa Kelahiran, Kematian, Pindah, dan Pendatang secara langsung.',
            )
          else
            ..._mutasi.map((raw) {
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
                            Wrap(
                              spacing: 8,
                              crossAxisAlignment: WrapCrossAlignment.center,
                              children: [
                                Text((m['namaLengkap'] ?? '-').toString(), style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w800)),
                                DesaStatusBadge.fromStatus((m['jenisMutasi'] ?? '-').toString()),
                              ],
                            ),
                            const SizedBox(height: 4),
                            Text('NIK: ${m['nik']} • ${m['tanggalMutasi'] ?? '-'}', style: const TextStyle(fontSize: 11.5, color: DesaColors.mutedInk)),
                            if (m['keterangan'] != null && m['keterangan'].toString().isNotEmpty)
                              Text((m['keterangan']).toString(), style: const TextStyle(fontSize: 12)),
                          ],
                        ),
                      ),
                      IconButton(
                        icon: const Icon(Icons.delete_outline_rounded, color: DesaColors.goRed, size: 20),
                        onPressed: () async {
                          final ok = await confirmDesaDelete(context, title: 'Hapus Mutasi?', message: 'Catatan mutasi akan dihapus.');
                          if (!ok) return;
                          final res = await ApiService.deleteJson('/api/mobile/mutasi?id=${m['id']}');
                          if (!mounted) return;
                          if (res['success'] == true) {
                            showDesaSnack(context, 'Mutasi dihapus.');
                            _loadAll();
                          }
                        },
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

  Widget _buildWilayahTab() {
    return RefreshIndicator(
      color: DesaColors.goGreen,
      onRefresh: _loadAll,
      child: ListView(
        primary: false,
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 88),
        children: [
          ElevatedButton.icon(
            onPressed: () => _openWilayahSheet(type: 'dusun'),
            icon: const Icon(Icons.add_location_alt_rounded, size: 18),
            label: const Text('Tambah Dusun Baru'),
          ),
          const SizedBox(height: 12),
          ..._wilayah.map((raw) {
            final d = Map<String, dynamic>.from(raw as Map);
            final rts = (d['rtRwList'] as List?) ?? [];
            return Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: DesaCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text('Dusun ${d['nama']}', style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w800)),
                              Text('Kasun: ${d['kepalaDusunNama'] ?? 'Belum diatur'}', style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk)),
                            ],
                          ),
                        ),
                        IconButton(
                          icon: const Icon(Icons.add_circle_outline_rounded, color: DesaColors.goGreen),
                          tooltip: 'Tambah RT',
                          onPressed: () => _openWilayahSheet(type: 'rt', dusunId: (d['id'] as num).toInt()),
                        ),
                        IconButton(
                          icon: const Icon(Icons.delete_outline_rounded, color: DesaColors.goRed),
                          onPressed: () async {
                            final ok = await confirmDesaDelete(context, title: 'Hapus Dusun?', message: 'Dusun ${d['nama']} beserta RT-nya akan dihapus.');
                            if (!ok) return;
                            final res = await ApiService.deleteJson('/api/mobile/wilayah?type=dusun&id=${d['id']}');
                            if (!mounted) return;
                            if (res['success'] == true) {
                              showDesaSnack(context, 'Dusun dihapus.');
                              _loadAll();
                            }
                          },
                        ),
                      ],
                    ),
                    if (rts.isNotEmpty) ...[
                      const Divider(height: 16),
                      Wrap(
                        spacing: 8,
                        runSpacing: 8,
                        children: rts.map((rtRaw) {
                          final rt = Map<String, dynamic>.from(rtRaw as Map);
                          return Chip(
                            backgroundColor: DesaColors.goGreenSoft,
                            label: Text(
                              'RT ${rt['rt']}/RW ${rt['rw']} (${rt['ketuaRtNama'] ?? '-'})',
                              style: const TextStyle(fontSize: 11.5, fontWeight: FontWeight.w700, color: DesaColors.goGreenDeep),
                            ),
                            deleteIcon: const Icon(Icons.close_rounded, size: 15, color: DesaColors.goRed),
                            onDeleted: () async {
                              final res = await ApiService.deleteJson('/api/mobile/wilayah?type=rt&id=${rt['id']}');
                              if (!mounted) return;
                              if (res['success'] == true) _loadAll();
                            },
                          );
                        }).toList(),
                      ),
                    ],
                  ],
                ),
              ),
            );
          }),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(_isStaff ? 'Kependudukan & Wilayah' : 'Kartu Keluarga Saya'),
        actions: [
          IconButton(icon: const Icon(Icons.refresh_rounded), onPressed: _loadAll),
        ],
        bottom: _isStaff && _tabCtrl != null
            ? TabBar(
                controller: _tabCtrl,
                isScrollable: true,
                tabAlignment: TabAlignment.start,
                labelColor: Colors.white,
                unselectedLabelColor: const Color(0xFFD8F3DC),
                indicatorColor: Colors.white,
                labelStyle: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w800),
                tabs: [
                  Tab(text: 'Penduduk ($_totalPenduduk)'),
                  Tab(text: 'Kartu Keluarga (${_keluarga.length})'),
                  Tab(text: 'Mutasi (${_mutasi.length})'),
                  Tab(text: 'Wilayah (${_wilayah.length})'),
                ],
              )
            : null,
      ),
      body: _loading
          ? const DesaShimmerList()
          : _error != null
              ? DesaErrorState(message: _error!, onRetry: _loadAll)
              : !_isStaff
                  ? _buildWargaKkView()
                  : TabBarView(
                      controller: _tabCtrl,
                      children: [
                        _buildPendudukTab(),
                        _buildKeluargaTab(),
                        _buildMutasiTab(),
                        _buildWilayahTab(),
                      ],
                    ),
      floatingActionButton: _isStaff
          ? FloatingActionButton.extended(
              backgroundColor: DesaColors.goGreen,
              foregroundColor: Colors.white,
              onPressed: () => _openPendudukSheet(),
              icon: const Icon(Icons.person_add_alt_1_rounded),
              label: const Text('Penduduk', style: TextStyle(fontWeight: FontWeight.w800)),
            )
          : null,
    );
  }
}
