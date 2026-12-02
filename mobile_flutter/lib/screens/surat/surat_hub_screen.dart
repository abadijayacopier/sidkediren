import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../services/api_service.dart';
import '../../theme/desa_theme.dart';
import '../../widgets/crud_widgets.dart';

class SuratHubScreen extends StatefulWidget {
  final MobileUser user;
  final int initialTab;
  final bool embedded;

  const SuratHubScreen({
    super.key,
    required this.user,
    this.initialTab = 0,
    this.embedded = false,
  });

  @override
  State<SuratHubScreen> createState() => SuratHubScreenState();
}

class SuratHubScreenState extends State<SuratHubScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabCtrl;
  bool _loading = true;
  String? _error;

  List<dynamic> _templates = [];
  List<dynamic> _permohonan = [];
  List<dynamic> _riwayat = [];
  List<dynamic> _suratMasuk = [];
  List<dynamic> _klasifikasi = [];

  final _searchCtrl = TextEditingController();
  String _statusFilter = 'Semua';

  bool get _isStaff => widget.user.isPengurus;

  @override
  void initState() {
    super.initState();
    final tabCount = _isStaff ? 4 : 2;
    _tabCtrl = TabController(
      length: tabCount,
      vsync: this,
      initialIndex: widget.initialTab.clamp(0, tabCount - 1),
    );
    _loadAll();
  }

  @override
  void dispose() {
    _tabCtrl.dispose();
    _searchCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadAll() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final futures = <Future<Map<String, dynamic>>>[
        ApiService.getJson('/api/mobile/surat'),
        ApiService.getJson('/api/mobile/surat/riwayat'),
        if (_isStaff) ApiService.getJson('/api/mobile/surat/masuk'),
      ];
      final results = await Future.wait(futures);
      if (!mounted) return;
      final suratRes = results[0];
      final riwayatRes = results[1];
      final masukRes = _isStaff && results.length > 2 ? results[2] : null;

      if (suratRes['success'] == false && suratRes['templates'] == null) {
        setState(() {
          _error = (suratRes['error'] ?? 'Gagal memuat layanan surat.').toString();
          _loading = false;
        });
        return;
      }

      setState(() {
        _templates = (suratRes['templates'] as List?) ?? [];
        _permohonan = (suratRes['permohonan'] as List?) ?? [];
        _klasifikasi = (suratRes['klasifikasiList'] as List?) ?? [];
        _riwayat = (riwayatRes['data'] as List?) ?? [];
        _suratMasuk = (masukRes?['data'] as List?) ?? [];
        _loading = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _error = 'Gagal memuat data persuratan: $e';
        _loading = false;
      });
    }
  }

  List<Map<String, dynamic>> _parseFormSchema(dynamic raw) {
    if (raw == null) return [];
    try {
      final decoded = raw is String ? jsonDecode(raw) : raw;
      if (decoded is List) {
        return decoded
            .whereType<Map>()
            .map((e) => Map<String, dynamic>.from(e))
            .toList();
      }
    } catch (_) {}
    return [];
  }

  void openAjukanSuratSheet({Map<String, dynamic>? presetTemplate}) {
    if (_templates.isEmpty) {
      showDesaSnack(context, 'Template surat belum tersedia.', isError: true);
      return;
    }
    int selectedId = (presetTemplate?['id'] as num?)?.toInt() ??
        ((_templates.first as Map)['id'] as num).toInt();
    final nikCtrl = TextEditingController(text: widget.user.nik ?? '');
    final keperluanCtrl = TextEditingController();
    final dynamicCtrls = <String, TextEditingController>{};
    bool submitting = false;
    String? formError;

    Map<String, dynamic> currentTpl() {
      for (final t in _templates) {
        if ((t['id'] as num).toInt() == selectedId) {
          return Map<String, dynamic>.from(t as Map);
        }
      }
      return Map<String, dynamic>.from(_templates.first as Map);
    }

    showDesaFormSheet<void>(
      context,
      title: 'Ajukan Permohonan Surat',
      subtitle: 'Terhubung langsung ke database 14 Surat Nasional Desa Kediren',
      builder: (ctx, setModalState) {
        final tpl = currentTpl();
        final fields = _parseFormSchema(tpl['formSchema']);
        for (final f in fields) {
          final name = (f['name'] ?? f['key'] ?? '').toString();
          if (name.isNotEmpty) {
            dynamicCtrls.putIfAbsent(name, () => TextEditingController());
          }
        }

        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            if (formError != null) ...[
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: DesaColors.goRedSoft,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Text(
                  formError!,
                  style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: DesaColors.goRed),
                ),
              ),
              const SizedBox(height: 12),
            ],
            if (_isStaff) ...[
              TextField(
                controller: nikCtrl,
                keyboardType: TextInputType.number,
                maxLength: 16,
                decoration: const InputDecoration(
                  labelText: 'NIK Pemohon (16 Digit) *',
                  counterText: '',
                ),
              ),
              const SizedBox(height: 12),
            ],
            DropdownButtonFormField<int>(
              initialValue: selectedId,
              isExpanded: true,
              decoration: const InputDecoration(labelText: 'Jenis Surat *'),
              items: _templates
                  .map(
                    (t) => DropdownMenuItem<int>(
                      value: (t['id'] as num).toInt(),
                      child: Text(
                        '${t['kodeSurat']} — ${t['namaSurat']}',
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                  )
                  .toList(),
              onChanged: (v) {
                if (v != null) setModalState(() => selectedId = v);
              },
            ),
            const SizedBox(height: 12),
            TextField(
              controller: keperluanCtrl,
              maxLines: 2,
              decoration: const InputDecoration(
                labelText: 'Keperluan Pengajuan *',
                hintText: 'Contoh: Persyaratan pendaftaran sekolah / bank',
              ),
            ),
            for (final f in fields) ...[
              const SizedBox(height: 12),
              Builder(builder: (_) {
                final key = (f['name'] ?? f['key'] ?? '').toString();
                final label = (f['label'] ?? key).toString();
                final ctrl = dynamicCtrls[key]!;
                return TextField(
                  controller: ctrl,
                  decoration: InputDecoration(
                    labelText: label,
                    hintText: (f['placeholder'] ?? '').toString(),
                  ),
                );
              }),
            ],
            const SizedBox(height: 16),
            ElevatedButton.icon(
              onPressed: submitting
                  ? null
                  : () async {
                      if (keperluanCtrl.text.trim().isEmpty ||
                          (_isStaff && nikCtrl.text.trim().length != 16)) {
                        setModalState(() => formError = _isStaff
                            ? 'NIK Pemohon 16 digit dan Keperluan wajib diisi.'
                            : 'Keperluan pengajuan surat wajib diisi.');
                        return;
                      }
                      setModalState(() {
                        submitting = true;
                        formError = null;
                      });
                      final meta = <String, dynamic>{};
                      for (final f in fields) {
                        final key = (f['name'] ?? f['key'] ?? '').toString();
                        if (key.isNotEmpty && dynamicCtrls[key] != null) {
                          meta[key] = dynamicCtrls[key]!.text.trim();
                        }
                      }
                      final res = await ApiService.postJson('/api/mobile/surat', {
                        'masterSuratId': selectedId,
                        'keperluan': keperluanCtrl.text.trim(),
                        'metaData': meta,
                        if (_isStaff) 'nikPemohon': nikCtrl.text.trim(),
                      });
                      if (!ctx.mounted) return;
                      if (res['success'] == true) {
                        Navigator.pop(ctx);
                        showDesaSnack(context, 'Permohonan surat berhasil dikirim!');
                        _loadAll();
                      } else {
                        setModalState(() {
                          submitting = false;
                          formError = (res['error'] ?? 'Gagal mengirim permohonan.').toString();
                        });
                      }
                    },
              icon: submitting
                  ? const SizedBox(
                      width: 16,
                      height: 16,
                      child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                    )
                  : const Icon(Icons.send_rounded, size: 18),
              label: Text(submitting ? 'Mengirim...' : 'Kirim Permohonan Surat'),
            ),
          ],
        );
      },
    );
  }

  void _openEditPermohonanWarga(Map<String, dynamic> item) {
    final keperluanCtrl = TextEditingController(text: (item['keperluan'] ?? '').toString());
    bool saving = false;
    showDesaFormSheet<void>(
      context,
      title: 'Edit Permohonan Surat',
      subtitle: (item['namaSurat'] ?? '').toString(),
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          TextField(
            controller: keperluanCtrl,
            maxLines: 3,
            decoration: const InputDecoration(labelText: 'Keperluan Surat *'),
          ),
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: saving
                ? null
                : () async {
                    if (keperluanCtrl.text.trim().isEmpty) return;
                    setModalState(() => saving = true);
                    final res = await ApiService.patchJson(
                      '/api/mobile/surat/permohonan/${item['id']}',
                      {'keperluan': keperluanCtrl.text.trim()},
                    );
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      showDesaSnack(context, 'Permohonan diperbarui.');
                      _loadAll();
                    } else {
                      setModalState(() => saving = false);
                      showDesaSnack(context, (res['error'] ?? 'Gagal memperbarui').toString(), isError: true);
                    }
                  },
            child: Text(saving ? 'Menyimpan...' : 'Simpan Perubahan'),
          ),
        ],
      ),
    );
  }

  void _openProcessPermohonanSheet(Map<String, dynamic> item) {
    String status = 'Selesai';
    final catatanCtrl = TextEditingController(text: (item['keteranganBatal'] ?? '').toString());
    bool saving = false;

    showDesaFormSheet<void>(
      context,
      title: 'Proses Permohonan Surat',
      subtitle: '${item['namaSurat']} — ${item['pemohon']}',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          DesaCard(
            padding: const EdgeInsets.all(12),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('NIK: ${item['nikPemohon']}', style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk)),
                const SizedBox(height: 4),
                Text('Keperluan: ${item['keperluan']}', style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700)),
              ],
            ),
          ),
          const SizedBox(height: 12),
          DropdownButtonFormField<String>(
            initialValue: status,
            decoration: const InputDecoration(labelText: 'Keputusan Proses'),
            items: const [
              DropdownMenuItem(value: 'Selesai', child: Text('Setujui & Terbitkan Nomor Surat')),
              DropdownMenuItem(value: 'Diproses', child: Text('Tandai Sedang Diproses')),
              DropdownMenuItem(value: 'Ditolak', child: Text('Tolak Permohonan')),
            ],
            onChanged: (v) {
              if (v != null) setModalState(() => status = v);
            },
          ),
          const SizedBox(height: 12),
          TextField(
            controller: catatanCtrl,
            maxLines: 2,
            decoration: InputDecoration(
              labelText: status == 'Ditolak' ? 'Alasan Penolakan *' : 'Catatan Petugas (opsional)',
            ),
          ),
          const SizedBox(height: 16),
          ElevatedButton.icon(
            onPressed: saving
                ? null
                : () async {
                    setModalState(() => saving = true);
                    final res = await ApiService.patchJson(
                      '/api/mobile/surat/permohonan/${item['id']}',
                      {
                        'status': status,
                        'keteranganBatal': catatanCtrl.text.trim(),
                      },
                    );
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      final nomor = res['riwayat']?['nomorSurat'];
                      showDesaSnack(
                        context,
                        nomor != null
                            ? 'Surat disetujui! Nomor: $nomor'
                            : 'Status permohonan diperbarui ke $status.',
                      );
                      _loadAll();
                    } else {
                      setModalState(() => saving = false);
                      showDesaSnack(context, (res['error'] ?? 'Gagal memproses').toString(), isError: true);
                    }
                  },
            icon: const Icon(Icons.verified_rounded, size: 18),
            label: Text(saving ? 'Memproses...' : 'Simpan Keputusan'),
          ),
        ],
      ),
    );
  }

  void _openDirectIssueSuratSheet() {
    if (_templates.isEmpty) {
      showDesaSnack(context, 'Sinkronkan Master Surat terlebih dahulu.', isError: true);
      return;
    }
    int selectedId = ((_templates.first as Map)['id'] as num).toInt();
    final nikCtrl = TextEditingController();
    final nomorCtrl = TextEditingController();
    final ketCtrl = TextEditingController();
    bool saving = false;
    String? formError;

    showDesaFormSheet<void>(
      context,
      title: 'Terbitkan Surat Langsung',
      subtitle: 'Langsung masuk ke Arsip Surat Keluar + Nomor Otomatis',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (formError != null) ...[
            Text(formError!, style: const TextStyle(fontSize: 12, color: DesaColors.goRed, fontWeight: FontWeight.w700)),
            const SizedBox(height: 10),
          ],
          TextField(
            controller: nikCtrl,
            keyboardType: TextInputType.number,
            maxLength: 16,
            decoration: const InputDecoration(labelText: 'NIK Pemohon (16 Digit) *', counterText: ''),
          ),
          const SizedBox(height: 12),
          DropdownButtonFormField<int>(
            initialValue: selectedId,
            isExpanded: true,
            decoration: const InputDecoration(labelText: 'Template Surat *'),
            items: _templates
                .map(
                  (t) => DropdownMenuItem<int>(
                    value: (t['id'] as num).toInt(),
                    child: Text('${t['kodeSurat']} — ${t['namaSurat']}', overflow: TextOverflow.ellipsis),
                  ),
                )
                .toList(),
            onChanged: (v) {
              if (v != null) setModalState(() => selectedId = v);
            },
          ),
          const SizedBox(height: 12),
          TextField(
            controller: nomorCtrl,
            decoration: const InputDecoration(
              labelText: 'Nomor Surat (kosongkan untuk otomatis)',
            ),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: ketCtrl,
            maxLines: 2,
            decoration: const InputDecoration(labelText: 'Keperluan / Keterangan'),
          ),
          const SizedBox(height: 16),
          ElevatedButton.icon(
            onPressed: saving
                ? null
                : () async {
                    if (nikCtrl.text.trim().length != 16) {
                      setModalState(() => formError = 'NIK pemohon harus 16 digit.');
                      return;
                    }
                    setModalState(() {
                      saving = true;
                      formError = null;
                    });
                    final res = await ApiService.postJson('/api/mobile/surat/riwayat', {
                      'nikPemohon': nikCtrl.text.trim(),
                      'masterSuratId': selectedId,
                      'nomorSurat': nomorCtrl.text.trim(),
                      'keterangan': ketCtrl.text.trim(),
                    });
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      showDesaSnack(context, 'Surat diterbitkan: ${res['data']?['nomorSurat'] ?? ''}');
                      _loadAll();
                    } else {
                      setModalState(() {
                        saving = false;
                        formError = (res['error'] ?? 'Gagal menerbitkan surat.').toString();
                      });
                    }
                  },
            icon: const Icon(Icons.print_rounded, size: 18),
            label: Text(saving ? 'Menerbitkan...' : 'Terbitkan Surat'),
          ),
        ],
      ),
    );
  }

  void _openSuratMasukSheet({Map<String, dynamic>? existing}) {
    final nomorCtrl = TextEditingController(text: (existing?['nomorSurat'] ?? '').toString());
    final pengirimCtrl = TextEditingController(text: (existing?['pengirim'] ?? '').toString());
    final perihalCtrl = TextEditingController(text: (existing?['perihal'] ?? '').toString());
    final dispKepadaCtrl = TextEditingController(text: (existing?['disposisiKepada'] ?? '').toString());
    final catatanCtrl = TextEditingController(text: (existing?['catatanDisposisi'] ?? '').toString());
    String status = (existing?['statusDisposisi'] ?? 'Belum Diproses').toString();
    bool saving = false;

    showDesaFormSheet<void>(
      context,
      title: existing == null ? 'Registrasi Surat Masuk' : 'Edit & Disposisi Surat Masuk',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          TextField(controller: nomorCtrl, decoration: const InputDecoration(labelText: 'Nomor Surat *')),
          const SizedBox(height: 10),
          TextField(controller: pengirimCtrl, decoration: const InputDecoration(labelText: 'Instansi / Pengirim *')),
          const SizedBox(height: 10),
          TextField(controller: perihalCtrl, maxLines: 2, decoration: const InputDecoration(labelText: 'Perihal *')),
          const SizedBox(height: 10),
          TextField(controller: dispKepadaCtrl, decoration: const InputDecoration(labelText: 'Disposisi Kepada (Kaur/Kasi)')),
          const SizedBox(height: 10),
          TextField(controller: catatanCtrl, maxLines: 2, decoration: const InputDecoration(labelText: 'Catatan Disposisi')),
          const SizedBox(height: 10),
          DropdownButtonFormField<String>(
            initialValue: ['Belum Diproses', 'Didisposisikan', 'Selesai'].contains(status) ? status : 'Belum Diproses',
            decoration: const InputDecoration(labelText: 'Status Disposisi'),
            items: const [
              DropdownMenuItem(value: 'Belum Diproses', child: Text('Belum Diproses')),
              DropdownMenuItem(value: 'Didisposisikan', child: Text('Didisposisikan')),
              DropdownMenuItem(value: 'Selesai', child: Text('Selesai')),
            ],
            onChanged: (v) {
              if (v != null) setModalState(() => status = v);
            },
          ),
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: saving
                ? null
                : () async {
                    if (nomorCtrl.text.trim().isEmpty || pengirimCtrl.text.trim().isEmpty || perihalCtrl.text.trim().isEmpty) {
                      showDesaSnack(context, 'Nomor, pengirim, dan perihal wajib diisi.', isError: true);
                      return;
                    }
                    setModalState(() => saving = true);
                    final body = {
                      if (existing != null) 'id': existing['id'],
                      'nomorSurat': nomorCtrl.text.trim(),
                      'pengirim': pengirimCtrl.text.trim(),
                      'perihal': perihalCtrl.text.trim(),
                      'disposisiKepada': dispKepadaCtrl.text.trim(),
                      'catatanDisposisi': catatanCtrl.text.trim(),
                      'statusDisposisi': status,
                    };
                    final res = existing == null
                        ? await ApiService.postJson('/api/mobile/surat/masuk', body)
                        : await ApiService.patchJson('/api/mobile/surat/masuk', body);
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      showDesaSnack(context, existing == null ? 'Surat masuk tercatat.' : 'Disposisi diperbarui.');
                      _loadAll();
                    } else {
                      setModalState(() => saving = false);
                      showDesaSnack(context, (res['error'] ?? 'Gagal menyimpan').toString(), isError: true);
                    }
                  },
            child: Text(saving ? 'Menyimpan...' : 'Simpan Surat Masuk'),
          ),
        ],
      ),
    );
  }

  void _openMasterTemplateSheet({Map<String, dynamic>? existing}) {
    final kodeCtrl = TextEditingController(text: (existing?['kodeSurat'] ?? '').toString());
    final namaCtrl = TextEditingController(text: (existing?['namaSurat'] ?? '').toString());
    final formatCtrl = TextEditingController(
      text: (existing?['formatNomor'] ?? '{KODE}/{NO}/403.05.08/{BLN}/{THN}').toString(),
    );
    bool isActive = existing == null ? true : existing['isActive'] != false;
    bool saving = false;

    showDesaFormSheet<void>(
      context,
      title: existing == null ? 'Tambah Template Surat' : 'Edit Template Surat',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          TextField(
            controller: kodeCtrl,
            enabled: existing == null,
            decoration: const InputDecoration(labelText: 'Kode Surat (cth: SKU, SKTM) *'),
          ),
          const SizedBox(height: 10),
          TextField(controller: namaCtrl, decoration: const InputDecoration(labelText: 'Nama Surat *')),
          const SizedBox(height: 10),
          TextField(controller: formatCtrl, decoration: const InputDecoration(labelText: 'Format Nomor')),
          const SizedBox(height: 8),
          SwitchListTile(
            contentPadding: EdgeInsets.zero,
            title: const Text('Aktif untuk Pengajuan Warga', style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w700)),
            value: isActive,
            activeThumbColor: DesaColors.goGreen,
            onChanged: (v) => setModalState(() => isActive = v),
          ),
          const SizedBox(height: 14),
          ElevatedButton(
            onPressed: saving
                ? null
                : () async {
                    if (kodeCtrl.text.trim().isEmpty || namaCtrl.text.trim().isEmpty) return;
                    setModalState(() => saving = true);
                    final res = existing == null
                        ? await ApiService.postJson('/api/mobile/surat/master', {
                            'kodeSurat': kodeCtrl.text.trim().toUpperCase(),
                            'namaSurat': namaCtrl.text.trim(),
                            'formatNomor': formatCtrl.text.trim(),
                            'isActive': isActive,
                            if (_klasifikasi.isNotEmpty) 'klasifikasiId': _klasifikasi.first['id'],
                          })
                        : await ApiService.putJson('/api/mobile/surat/master', {
                            'id': existing['id'],
                            'namaSurat': namaCtrl.text.trim(),
                            'formatNomor': formatCtrl.text.trim(),
                            'isActive': isActive,
                          });
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      showDesaSnack(context, 'Template surat berhasil disimpan.');
                      _loadAll();
                    } else {
                      setModalState(() => saving = false);
                      showDesaSnack(context, (res['error'] ?? 'Gagal menyimpan').toString(), isError: true);
                    }
                  },
            child: Text(saving ? 'Menyimpan...' : 'Simpan Template'),
          ),
        ],
      ),
    );
  }

  Future<void> _seed14Nasional() async {
    final res = await ApiService.postJson('/api/mobile/surat/master', {'action': 'seed'});
    if (!mounted) return;
    if (res['success'] == true) {
      showDesaSnack(context, 'Berhasil sinkronisasi ${res['seeded'] ?? 14} Template Surat Nasional!');
      _loadAll();
    } else {
      showDesaSnack(context, (res['error'] ?? 'Gagal sinkronisasi template.').toString(), isError: true);
    }
  }

  Widget _buildPermohonanTab() {
    final q = _searchCtrl.text.trim().toLowerCase();
    final filtered = _permohonan.where((item) {
      final st = (item['status'] ?? '').toString();
      if (_statusFilter != 'Semua' && st != _statusFilter) return false;
      if (q.isEmpty) return true;
      return (item['namaSurat'] ?? '').toString().toLowerCase().contains(q) ||
          (item['pemohon'] ?? '').toString().toLowerCase().contains(q) ||
          (item['keperluan'] ?? '').toString().toLowerCase().contains(q);
    }).toList();

    return RefreshIndicator(
      color: DesaColors.goGreen,
      onRefresh: _loadAll,
      child: ListView(
        primary: false,
        padding: EdgeInsets.fromLTRB(16, 12, 16, widget.embedded ? 108 : 88),
        children: [
          DesaSearchBar(
            controller: _searchCtrl,
            hintText: 'Cari jenis surat, pemohon, keperluan...',
            onChanged: (_) => setState(() {}),
          ),
          const SizedBox(height: 10),
          DesaChipFilter(
            options: const ['Semua', 'Pending', 'Diproses', 'Selesai', 'Ditolak'],
            selected: _statusFilter,
            onSelected: (v) => setState(() => _statusFilter = v),
          ),
          const SizedBox(height: 12),
          if (filtered.isEmpty)
            DesaEmptyState(
              icon: Icons.description_outlined,
              title: 'Belum Ada Permohonan Surat',
              subtitle: _isStaff
                  ? 'Antrean permohonan warga akan tampil di sini secara real-time.'
                  : 'Ajukan 14 jenis surat standar desa langsung dari HP Anda.',
              actionLabel: 'Ajukan Surat Baru',
              onAction: () => openAjukanSuratSheet(),
            )
          else
            ...filtered.map((raw) {
              final item = Map<String, dynamic>.from(raw as Map);
              final status = (item['status'] ?? 'Pending').toString();
              final isPending = status == 'Pending';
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
                              (item['namaSurat'] ?? 'Surat Desa').toString(),
                              style: const TextStyle(fontSize: 14.5, fontWeight: FontWeight.w800, color: DesaColors.ink),
                            ),
                          ),
                          const SizedBox(width: 8),
                          DesaStatusBadge.fromStatus(status),
                        ],
                      ),
                      const SizedBox(height: 6),
                      Text(
                        '${item['pemohon'] ?? '-'} • ${formatShortDate(item['tanggalAjuan'])}',
                        style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk, fontWeight: FontWeight.w600),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        (item['keperluan'] ?? '-').toString(),
                        style: const TextStyle(fontSize: 13, color: DesaColors.ink, height: 1.35),
                      ),
                      if (item['keteranganBatal'] != null && item['keteranganBatal'].toString().isNotEmpty) ...[
                        const SizedBox(height: 6),
                        Container(
                          padding: const EdgeInsets.all(8),
                          decoration: BoxDecoration(
                            color: DesaColors.goRedSoft,
                            borderRadius: BorderRadius.circular(10),
                          ),
                          child: Text(
                            'Catatan: ${item['keteranganBatal']}',
                            style: const TextStyle(fontSize: 12, color: DesaColors.goRed, fontWeight: FontWeight.w600),
                          ),
                        ),
                      ],
                      const SizedBox(height: 10),
                      Wrap(
                        spacing: 8,
                        runSpacing: 6,
                        children: [
                          if (_isStaff)
                            ElevatedButton.icon(
                              style: ElevatedButton.styleFrom(
                                minimumSize: const Size(0, 36),
                                padding: const EdgeInsets.symmetric(horizontal: 14),
                              ),
                              onPressed: () => _openProcessPermohonanSheet(item),
                              icon: const Icon(Icons.task_alt_rounded, size: 16),
                              label: const Text('Proses', style: TextStyle(fontSize: 12)),
                            ),
                          if (!_isStaff && isPending)
                            OutlinedButton.icon(
                              style: OutlinedButton.styleFrom(
                                minimumSize: const Size(0, 36),
                                padding: const EdgeInsets.symmetric(horizontal: 12),
                              ),
                              onPressed: () => _openEditPermohonanWarga(item),
                              icon: const Icon(Icons.edit_rounded, size: 15),
                              label: const Text('Edit', style: TextStyle(fontSize: 12)),
                            ),
                          if (_isStaff || isPending)
                            TextButton.icon(
                              style: TextButton.styleFrom(
                                foregroundColor: DesaColors.goRed,
                                minimumSize: const Size(0, 36),
                              ),
                              onPressed: () async {
                                final ok = await confirmDesaDelete(
                                  context,
                                  title: _isStaff ? 'Hapus Permohonan?' : 'Batalkan Permohonan?',
                                  message: 'Permohonan ${item['namaSurat']} akan dihapus permanen.',
                                  confirmLabel: _isStaff ? 'Hapus' : 'Batalkan',
                                );
                                if (!ok) return;
                                final res = await ApiService.deleteJson('/api/mobile/surat/permohonan/${item['id']}');
                                if (!mounted) return;
                                if (res['success'] == true) {
                                  showDesaSnack(context, 'Permohonan dihapus.');
                                  _loadAll();
                                } else {
                                  showDesaSnack(context, (res['error'] ?? 'Gagal menghapus').toString(), isError: true);
                                }
                              },
                              icon: const Icon(Icons.delete_outline_rounded, size: 16),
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

  Widget _buildRiwayatTab() {
    return RefreshIndicator(
      color: DesaColors.goGreen,
      onRefresh: _loadAll,
      child: ListView(
        primary: false,
        padding: EdgeInsets.fromLTRB(16, 12, 16, widget.embedded ? 108 : 88),
        children: [
          if (_isStaff) ...[
            ElevatedButton.icon(
              onPressed: _openDirectIssueSuratSheet,
              icon: const Icon(Icons.add_circle_outline_rounded, size: 18),
              label: const Text('Terbitkan Surat Keluar Baru'),
            ),
            const SizedBox(height: 12),
          ],
          if (_riwayat.isEmpty)
            const DesaEmptyState(
              icon: Icons.inventory_2_outlined,
              title: 'Belum Ada Surat Terbit',
              subtitle: 'Surat yang sudah disetujui dan memiliki nomor surat resmi akan tersimpan di sini.',
            )
          else
            ..._riwayat.map((raw) {
              final item = Map<String, dynamic>.from(raw as Map);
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
                              (item['namaSurat'] ?? 'Surat Resmi').toString(),
                              style: const TextStyle(fontSize: 14.5, fontWeight: FontWeight.w800),
                            ),
                          ),
                          DesaStatusBadge.fromStatus((item['statusSurat'] ?? 'Selesai').toString()),
                        ],
                      ),
                      const SizedBox(height: 6),
                      InkWell(
                        onTap: () {
                          Clipboard.setData(ClipboardData(text: (item['nomorSurat'] ?? '').toString()));
                          showDesaSnack(context, 'Nomor surat disalin: ${item['nomorSurat']}');
                        },
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                          decoration: BoxDecoration(
                            color: DesaColors.goGreenSoft,
                            borderRadius: BorderRadius.circular(10),
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              const Icon(Icons.numbers_rounded, size: 15, color: DesaColors.goGreen),
                              const SizedBox(width: 6),
                              Flexible(
                                child: Text(
                                  (item['nomorSurat'] ?? '-').toString(),
                                  style: const TextStyle(
                                    fontSize: 12.5,
                                    fontWeight: FontWeight.w800,
                                    color: DesaColors.goGreenDeep,
                                  ),
                                ),
                              ),
                              const SizedBox(width: 6),
                              const Icon(Icons.copy_rounded, size: 14, color: DesaColors.goGreen),
                            ],
                          ),
                        ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        'Pemohon: ${item['namaPemohon'] ?? '-'} • ${formatShortDate(item['tanggalSurat'])}',
                        style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk),
                      ),
                      if (item['keterangan'] != null && item['keterangan'].toString().isNotEmpty) ...[
                        const SizedBox(height: 4),
                        Text((item['keterangan']).toString(), style: const TextStyle(fontSize: 12.5)),
                      ],
                      if (_isStaff) ...[
                        const SizedBox(height: 8),
                        Align(
                          alignment: Alignment.centerRight,
                          child: TextButton.icon(
                            style: TextButton.styleFrom(foregroundColor: DesaColors.goRed, minimumSize: const Size(0, 34)),
                            onPressed: () async {
                              final ok = await confirmDesaDelete(
                                context,
                                title: 'Hapus Arsip Surat?',
                                message: 'Arsip surat ${item['nomorSurat']} akan dihapus permanen.',
                              );
                              if (!ok) return;
                              final res = await ApiService.deleteJson('/api/mobile/surat/riwayat/${item['id']}');
                              if (!mounted) return;
                              if (res['success'] == true) {
                                showDesaSnack(context, 'Arsip surat dihapus.');
                                _loadAll();
                              } else {
                                showDesaSnack(context, (res['error'] ?? 'Gagal menghapus').toString(), isError: true);
                              }
                            },
                            icon: const Icon(Icons.delete_outline_rounded, size: 16),
                            label: const Text('Hapus', style: TextStyle(fontSize: 12)),
                          ),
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

  Widget _buildSuratMasukTab() {
    return RefreshIndicator(
      color: DesaColors.goGreen,
      onRefresh: _loadAll,
      child: ListView(
        primary: false,
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 88),
        children: [
          ElevatedButton.icon(
            onPressed: () => _openSuratMasukSheet(),
            icon: const Icon(Icons.move_to_inbox_rounded, size: 18),
            label: const Text('Catat Surat Masuk Baru'),
          ),
          const SizedBox(height: 12),
          if (_suratMasuk.isEmpty)
            const DesaEmptyState(
              icon: Icons.inbox_outlined,
              title: 'Belum Ada Surat Masuk',
              subtitle: 'Registrasi surat masuk dari instansi dan kelola disposisi langsung dari HP.',
            )
          else
            ..._suratMasuk.map((raw) {
              final item = Map<String, dynamic>.from(raw as Map);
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
                              (item['perihal'] ?? '-').toString(),
                              style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w800),
                            ),
                          ),
                          DesaStatusBadge.fromStatus((item['statusDisposisi'] ?? 'Belum Diproses').toString()),
                        ],
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'No: ${item['nomorSurat']} • Dari: ${item['pengirim']}',
                        style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk, fontWeight: FontWeight.w600),
                      ),
                      if (item['disposisiKepada'] != null && item['disposisiKepada'].toString().isNotEmpty) ...[
                        const SizedBox(height: 4),
                        Text(
                          'Disposisi: ${item['disposisiKepada']}',
                          style: const TextStyle(fontSize: 12.5, color: DesaColors.goTealDark, fontWeight: FontWeight.w700),
                        ),
                      ],
                      const SizedBox(height: 8),
                      Wrap(
                        spacing: 8,
                        children: [
                          OutlinedButton.icon(
                            style: OutlinedButton.styleFrom(minimumSize: const Size(0, 34), padding: const EdgeInsets.symmetric(horizontal: 12)),
                            onPressed: () => _openSuratMasukSheet(existing: item),
                            icon: const Icon(Icons.edit_rounded, size: 15),
                            label: const Text('Disposisi / Edit', style: TextStyle(fontSize: 12)),
                          ),
                          TextButton.icon(
                            style: TextButton.styleFrom(foregroundColor: DesaColors.goRed, minimumSize: const Size(0, 34)),
                            onPressed: () async {
                              final ok = await confirmDesaDelete(
                                context,
                                title: 'Hapus Surat Masuk?',
                                message: 'Surat masuk ${item['nomorSurat']} akan dihapus.',
                              );
                              if (!ok) return;
                              final res = await ApiService.deleteJson('/api/mobile/surat/masuk?id=${item['id']}');
                              if (!mounted) return;
                              if (res['success'] == true) {
                                showDesaSnack(context, 'Surat masuk dihapus.');
                                _loadAll();
                              }
                            },
                            icon: const Icon(Icons.delete_outline_rounded, size: 15),
                            label: const Text('Hapus', style: TextStyle(fontSize: 12)),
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

  Widget _buildMasterTab() {
    return RefreshIndicator(
      color: DesaColors.goGreen,
      onRefresh: _loadAll,
      child: ListView(
        primary: false,
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 88),
        children: [
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              ElevatedButton.icon(
                onPressed: () => _openMasterTemplateSheet(),
                icon: const Icon(Icons.add_rounded, size: 18),
                label: const Text('Tambah Template'),
              ),
              OutlinedButton.icon(
                onPressed: _seed14Nasional,
                icon: const Icon(Icons.auto_fix_high_rounded, size: 18),
                label: const Text('Sinkron 14 Surat Nasional'),
              ),
            ],
          ),
          const SizedBox(height: 12),
          ..._templates.map((raw) {
            final item = Map<String, dynamic>.from(raw as Map);
            return Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: DesaCard(
                child: Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                      decoration: BoxDecoration(
                        color: DesaColors.goGreenSoft,
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Text(
                        (item['kodeSurat'] ?? '-').toString(),
                        style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w900, color: DesaColors.goGreenDeep),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            (item['namaSurat'] ?? '-').toString(),
                            style: const TextStyle(fontSize: 13.5, fontWeight: FontWeight.w800),
                          ),
                          Text(
                            (item['formatNomor'] ?? '').toString(),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(fontSize: 11.5, color: DesaColors.mutedInk),
                          ),
                        ],
                      ),
                    ),
                    IconButton(
                      icon: const Icon(Icons.edit_outlined, size: 19, color: DesaColors.goTealDark),
                      onPressed: () => _openMasterTemplateSheet(existing: item),
                    ),
                    IconButton(
                      icon: const Icon(Icons.delete_outline_rounded, size: 19, color: DesaColors.goRed),
                      onPressed: () async {
                        final ok = await confirmDesaDelete(
                          context,
                          title: 'Hapus Template Surat?',
                          message: 'Template ${item['namaSurat']} akan dihapus.',
                        );
                        if (!ok) return;
                        final res = await ApiService.deleteJson('/api/mobile/surat/master?id=${item['id']}');
                        if (!mounted) return;
                        if (res['success'] == true) {
                          showDesaSnack(context, 'Template dihapus.');
                          _loadAll();
                        } else {
                          showDesaSnack(context, (res['error'] ?? 'Gagal menghapus').toString(), isError: true);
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

  @override
  Widget build(BuildContext context) {
    final tabBar = TabBar(
      controller: _tabCtrl,
      isScrollable: _isStaff,
      tabAlignment: _isStaff ? TabAlignment.start : TabAlignment.fill,
      labelColor: DesaColors.goGreen,
      unselectedLabelColor: DesaColors.mutedInk,
      indicatorColor: DesaColors.goGreen,
      labelStyle: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w800),
      tabs: _isStaff
          ? [
              Tab(text: 'Antrean (${_permohonan.length})'),
              Tab(text: 'Arsip Keluar (${_riwayat.length})'),
              Tab(text: 'Surat Masuk (${_suratMasuk.length})'),
              Tab(text: 'Master (${_templates.length})'),
            ]
          : [
              Tab(text: 'Permohonan (${_permohonan.length})'),
              Tab(text: 'Surat Terbit (${_riwayat.length})'),
            ],
    );

    final body = Column(
      children: [
        Container(
          color: DesaColors.surfaceWhite,
          child: tabBar,
        ),
        Expanded(
          child: _loading
              ? const Center(child: CircularProgressIndicator(color: DesaColors.goGreen))
              : _error != null
                  ? DesaErrorState(message: _error!, onRetry: _loadAll)
                  : TabBarView(
                      controller: _tabCtrl,
                      children: _isStaff
                          ? [
                              _buildPermohonanTab(),
                              _buildRiwayatTab(),
                              _buildSuratMasukTab(),
                              _buildMasterTab(),
                            ]
                          : [
                              _buildPermohonanTab(),
                              _buildRiwayatTab(),
                            ],
                    ),
        ),
      ],
    );

    if (widget.embedded) return body;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Layanan Persuratan Desa'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh_rounded),
            onPressed: _loadAll,
            tooltip: 'Muat Ulang',
          ),
        ],
      ),
      body: body,
      floatingActionButton: FloatingActionButton.extended(
        backgroundColor: DesaColors.goGreen,
        foregroundColor: Colors.white,
        onPressed: () => openAjukanSuratSheet(),
        icon: const Icon(Icons.add_rounded),
        label: const Text('Ajukan Surat', style: TextStyle(fontWeight: FontWeight.w800)),
      ),
    );
  }
}
