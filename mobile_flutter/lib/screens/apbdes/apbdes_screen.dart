import 'package:flutter/material.dart';
import '../../services/api_service.dart';
import '../../theme/desa_theme.dart';
import '../../widgets/crud_widgets.dart';
import '../../widgets/desa_smooth_charts.dart';

class ApbdesScreen extends StatefulWidget {
  final MobileUser user;

  const ApbdesScreen({super.key, required this.user});

  @override
  State<ApbdesScreen> createState() => _ApbdesScreenState();
}

class _ApbdesScreenState extends State<ApbdesScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabCtrl;
  bool _loading = true;
  String? _error;
  int _tahun = DateTime.now().year;
  Map<String, dynamic> _summary = {};
  List<dynamic> _items = [];
  List<dynamic> _programs = [];

  bool get _isStaff => widget.user.isPengurus;

  @override
  void initState() {
    super.initState();
    _tabCtrl = TabController(length: 2, vsync: this);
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
    final res = await ApiService.getJson('/api/mobile/apbdes?tahun=$_tahun');
    if (!mounted) return;
    if (res['success'] == false && res['items'] == null) {
      setState(() {
        _error = (res['error'] ?? 'Gagal memuat APBDes.').toString();
        _loading = false;
      });
      return;
    }
    setState(() {
      _summary = Map<String, dynamic>.from((res['summary'] as Map?) ?? {});
      _items = (res['items'] as List?) ?? [];
      _programs = (res['programs'] as List?) ?? [];
      _loading = false;
    });
  }

  void _openItemSheet({Map<String, dynamic>? existing}) {
    final namaCtrl = TextEditingController(text: (existing?['namaItem'] ?? '').toString());
    final angCtrl = TextEditingController(text: existing != null ? '${(existing['anggaran'] as num?)?.toInt() ?? 0}' : '');
    final realCtrl = TextEditingController(text: existing != null ? '${(existing['realisasi'] as num?)?.toInt() ?? 0}' : '0');
    final sumberCtrl = TextEditingController(text: (existing?['sumberDana'] ?? 'Dana Desa').toString());
    String jenis = (existing?['jenis'] ?? 'BELANJA').toString();
    bool saving = false;

    showDesaFormSheet<void>(
      context,
      title: existing == null ? 'Tambah Pos APBDes $_tahun' : 'Edit Pos APBDes',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (existing == null) ...[
            DropdownButtonFormField<String>(
              initialValue: jenis,
              decoration: const InputDecoration(labelText: 'Kelompok Anggaran'),
              items: const [
                DropdownMenuItem(value: 'PENDAPATAN', child: Text('Pendapatan Desa')),
                DropdownMenuItem(value: 'BELANJA', child: Text('Belanja Desa')),
                DropdownMenuItem(value: 'PEMBIAYAAN', child: Text('Pembiayaan Desa')),
              ],
              onChanged: (v) {
                if (v != null) setModalState(() => jenis = v);
              },
            ),
            const SizedBox(height: 10),
          ],
          TextField(controller: namaCtrl, decoration: const InputDecoration(labelText: 'Nama Uraian Pos APBDes *')),
          const SizedBox(height: 10),
          TextField(controller: angCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Anggaran (Rp) *')),
          const SizedBox(height: 10),
          TextField(controller: realCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Realisasi (Rp)')),
          const SizedBox(height: 10),
          TextField(controller: sumberCtrl, decoration: const InputDecoration(labelText: 'Sumber Dana (DD, ADD, PADes)')),
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: saving
                ? null
                : () async {
                    if (namaCtrl.text.trim().isEmpty) return;
                    setModalState(() => saving = true);
                    final body = {
                      'entity': 'item',
                      if (existing != null) 'id': existing['id'],
                      'tahun': _tahun,
                      'jenis': jenis,
                      'namaItem': namaCtrl.text.trim(),
                      'anggaran': double.tryParse(angCtrl.text) ?? 0,
                      'realisasi': double.tryParse(realCtrl.text) ?? 0,
                      'sumberDana': sumberCtrl.text.trim(),
                    };
                    final res = existing == null
                        ? await ApiService.postJson('/api/mobile/apbdes', body)
                        : await ApiService.putJson('/api/mobile/apbdes', body);
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      showDesaSnack(context, 'Pos APBDes tersimpan.');
                      _load();
                    } else {
                      setModalState(() => saving = false);
                      showDesaSnack(context, (res['error'] ?? 'Gagal menyimpan').toString(), isError: true);
                    }
                  },
            child: Text(saving ? 'Menyimpan...' : 'Simpan Pos APBDes'),
          ),
        ],
      ),
    );
  }

  void _openProgramSheet({Map<String, dynamic>? existing}) {
    final namaCtrl = TextEditingController(text: (existing?['namaProgram'] ?? '').toString());
    final lokasiCtrl = TextEditingController(text: (existing?['lokasi'] ?? '').toString());
    final angCtrl = TextEditingController(text: existing != null ? '${(existing['anggaran'] as num?)?.toInt() ?? 0}' : '');
    String status = (existing?['status'] ?? 'Rencana').toString();
    bool saving = false;

    showDesaFormSheet<void>(
      context,
      title: existing == null ? 'Tambah Program Kerja $_tahun' : 'Edit Program Kerja',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          TextField(controller: namaCtrl, decoration: const InputDecoration(labelText: 'Nama Program Kerja *')),
          const SizedBox(height: 10),
          TextField(controller: lokasiCtrl, decoration: const InputDecoration(labelText: 'Lokasi / Dusun')),
          const SizedBox(height: 10),
          TextField(controller: angCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Anggaran (Rp)')),
          const SizedBox(height: 10),
          DropdownButtonFormField<String>(
            initialValue: ['Rencana', 'Berjalan', 'Selesai'].contains(status) ? status : 'Rencana',
            decoration: const InputDecoration(labelText: 'Status Pelaksanaan'),
            items: const ['Rencana', 'Berjalan', 'Selesai']
                .map((s) => DropdownMenuItem(value: s, child: Text(s)))
                .toList(),
            onChanged: (v) {
              if (v != null) setModalState(() => status = v);
            },
          ),
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: saving
                ? null
                : () async {
                    if (namaCtrl.text.trim().isEmpty) return;
                    setModalState(() => saving = true);
                    final body = {
                      'entity': 'program',
                      if (existing != null) 'id': existing['id'],
                      'tahun': _tahun,
                      'namaProgram': namaCtrl.text.trim(),
                      'lokasi': lokasiCtrl.text.trim(),
                      'anggaran': double.tryParse(angCtrl.text) ?? 0,
                      'status': status,
                    };
                    final res = existing == null
                        ? await ApiService.postJson('/api/mobile/apbdes', body)
                        : await ApiService.putJson('/api/mobile/apbdes', body);
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      showDesaSnack(context, 'Program kerja tersimpan.');
                      _load();
                    } else {
                      setModalState(() => saving = false);
                      showDesaSnack(context, (res['error'] ?? 'Gagal menyimpan').toString(), isError: true);
                    }
                  },
            child: Text(saving ? 'Menyimpan...' : 'Simpan Program Kerja'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('Transparansi APBDes $_tahun'),
        actions: [
          PopupMenuButton<int>(
            icon: const Icon(Icons.calendar_today_rounded),
            onSelected: (yr) {
              setState(() => _tahun = yr);
              _load();
            },
            itemBuilder: (_) => [DateTime.now().year, DateTime.now().year - 1, DateTime.now().year + 1]
                .map((y) => PopupMenuItem(value: y, child: Text('Tahun $y')))
                .toList(),
          ),
          IconButton(icon: const Icon(Icons.refresh_rounded), onPressed: _load),
        ],
        bottom: TabBar(
          controller: _tabCtrl,
          labelColor: Colors.white,
          unselectedLabelColor: const Color(0xFFD8F3DC),
          indicatorColor: Colors.white,
          tabs: [
            Tab(text: 'APBDes (${_items.length})'),
            Tab(text: 'Program Kerja (${_programs.length})'),
          ],
        ),
      ),
      body: _loading
          ? const DesaShimmerList()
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
                        children: [
                          Container(
                            padding: const EdgeInsets.all(16),
                            decoration: BoxDecoration(
                              color: DesaColors.goGreen,
                              borderRadius: BorderRadius.circular(20),
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text('RINGKASAN APBDes $_tahun', style: const TextStyle(color: Color(0xFFD8F3DC), fontSize: 11, fontWeight: FontWeight.w800)),
                                const SizedBox(height: 8),
                                Row(
                                  children: [
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          const Text('Pendapatan', style: TextStyle(color: Color(0xFFD8F3DC), fontSize: 11)),
                                          Text(formatRupiah(_summary['totalPendapatan']), style: const TextStyle(color: Colors.white, fontSize: 13.5, fontWeight: FontWeight.w900)),
                                        ],
                                      ),
                                    ),
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          const Text('Belanja', style: TextStyle(color: Color(0xFFD8F3DC), fontSize: 11)),
                                          Text(formatRupiah(_summary['totalBelanja']), style: const TextStyle(color: Colors.white, fontSize: 13.5, fontWeight: FontWeight.w900)),
                                        ],
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 8),
                                Text(
                                  'Realisasi Belanja: ${formatRupiah(_summary['totalRealisasi'])}',
                                  style: const TextStyle(color: Color(0xFFFFE599), fontSize: 12.5, fontWeight: FontWeight.w800),
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(height: 12),
                          Builder(builder: (_) {
                            final pend = ((_summary['totalPendapatan'] as num?) ?? 0).toDouble();
                            final bel = ((_summary['totalBelanja'] as num?) ?? 0).toDouble();
                            final real = ((_summary['totalRealisasi'] as num?) ?? 0).toDouble();
                            final pct = bel > 0 ? ((real / bel) * 100).clamp(0, 100).toStringAsFixed(0) : '0';
                            return DesaCard(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    'Grafik Komposisi APBDes $_tahun',
                                    style: TextStyle(fontSize: 14, fontWeight: FontWeight.w800, color: context.desaInk),
                                  ),
                                  const SizedBox(height: 12),
                                  DesaSmoothDonutChart(
                                    centerTitle: '$pct%',
                                    centerSubtitle: 'Realisasi',
                                    segments: [
                                      DonutSegment(
                                        label: 'Pendapatan',
                                        value: pend > 0 ? pend : 1,
                                        color: DesaColors.goGreen,
                                        valueText: formatRupiah(pend),
                                      ),
                                      DonutSegment(
                                        label: 'Belanja',
                                        value: bel > 0 ? bel : 1,
                                        color: DesaColors.goTeal,
                                        valueText: formatRupiah(bel),
                                      ),
                                      DonutSegment(
                                        label: 'Realisasi',
                                        value: real,
                                        color: DesaColors.goGold,
                                        valueText: formatRupiah(real),
                                      ),
                                    ],
                                  ),
                                ],
                              ),
                            );
                          }),
                          const SizedBox(height: 12),
                          if (_items.isEmpty)
                            const DesaEmptyState(
                              icon: Icons.bar_chart_rounded,
                              title: 'Belum Ada Pos APBDes',
                              subtitle: 'Data pendapatan dan belanja desa akan ditampilkan di sini.',
                            )
                          else
                            ..._items.map((raw) {
                              final item = Map<String, dynamic>.from(raw as Map);
                              final ang = ((item['anggaran'] as num?) ?? 0).toDouble();
                              final real = ((item['realisasi'] as num?) ?? 0).toDouble();
                              final pct = ang > 0 ? (real / ang).clamp(0.0, 1.0) : 0.0;
                              return Padding(
                                padding: const EdgeInsets.only(bottom: 10),
                                child: DesaCard(
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Row(
                                        children: [
                                          DesaStatusBadge(
                                            label: (item['jenis'] ?? 'BELANJA').toString(),
                                            color: item['jenis'] == 'PENDAPATAN' ? DesaColors.goGreen : DesaColors.goOrange,
                                            bgColor: item['jenis'] == 'PENDAPATAN' ? DesaColors.goGreenSoft : DesaColors.goOrangeSoft,
                                          ),
                                          const Spacer(),
                                          Text('${(pct * 100).toStringAsFixed(0)}%', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w900, color: DesaColors.goGreen)),
                                        ],
                                      ),
                                      const SizedBox(height: 6),
                                      Text((item['namaItem'] ?? '-').toString(), style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w800)),
                                      const SizedBox(height: 6),
                                      ClipRRect(
                                        borderRadius: BorderRadius.circular(99),
                                        child: LinearProgressIndicator(
                                          value: pct,
                                          minHeight: 7,
                                          backgroundColor: DesaColors.borderLight,
                                          color: DesaColors.goGreen,
                                        ),
                                      ),
                                      const SizedBox(height: 6),
                                      Text(
                                        'Anggaran: ${formatRupiah(ang)} • Realisasi: ${formatRupiah(real)}',
                                        style: const TextStyle(fontSize: 11.5, color: DesaColors.mutedInk, fontWeight: FontWeight.w600),
                                      ),
                                      if (_isStaff) ...[
                                        const SizedBox(height: 6),
                                        Wrap(
                                          spacing: 8,
                                          children: [
                                            OutlinedButton.icon(
                                              style: OutlinedButton.styleFrom(minimumSize: const Size(0, 32), padding: const EdgeInsets.symmetric(horizontal: 10)),
                                              onPressed: () => _openItemSheet(existing: item),
                                              icon: const Icon(Icons.edit_rounded, size: 14),
                                              label: const Text('Edit', style: TextStyle(fontSize: 11.5)),
                                            ),
                                            TextButton.icon(
                                              style: TextButton.styleFrom(foregroundColor: DesaColors.goRed, minimumSize: const Size(0, 32)),
                                              onPressed: () async {
                                                final ok = await confirmDesaDelete(context, title: 'Hapus Pos APBDes?', message: 'Pos "${item['namaItem']}" akan dihapus.');
                                                if (!ok) return;
                                                final res = await ApiService.deleteJson('/api/mobile/apbdes?entity=item&id=${item['id']}');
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
                            }),
                        ],
                      ),
                    ),
                    RefreshIndicator(
                      color: DesaColors.goGreen,
                      onRefresh: _load,
                      child: ListView(
                        primary: false,
                        padding: const EdgeInsets.fromLTRB(16, 12, 16, 88),
                        children: [
                          if (_isStaff) ...[
                            ElevatedButton.icon(
                              onPressed: () => _openProgramSheet(),
                              icon: const Icon(Icons.add_task_rounded, size: 18),
                              label: const Text('Tambah Program Kerja Baru'),
                            ),
                            const SizedBox(height: 12),
                          ],
                          if (_programs.isEmpty)
                            const DesaEmptyState(
                              icon: Icons.engineering_outlined,
                              title: 'Belum Ada Program Kerja',
                              subtitle: 'Daftar pembangunan dan kegiatan desa akan ditampilkan di sini.',
                            )
                          else
                            ..._programs.map((raw) {
                              final p = Map<String, dynamic>.from(raw as Map);
                              return Padding(
                                padding: const EdgeInsets.only(bottom: 10),
                                child: DesaCard(
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Row(
                                        children: [
                                          Expanded(child: Text((p['namaProgram'] ?? '-').toString(), style: const TextStyle(fontSize: 14.5, fontWeight: FontWeight.w800))),
                                          DesaStatusBadge.fromStatus((p['status'] ?? 'Rencana').toString()),
                                        ],
                                      ),
                                      const SizedBox(height: 4),
                                      Text(
                                        'Lokasi: ${p['lokasi'] ?? 'Desa Kediren'} • ${formatRupiah(p['anggaran'])}',
                                        style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk, fontWeight: FontWeight.w600),
                                      ),
                                      if (_isStaff) ...[
                                        const SizedBox(height: 6),
                                        Wrap(
                                          spacing: 8,
                                          children: [
                                            OutlinedButton.icon(
                                              style: OutlinedButton.styleFrom(minimumSize: const Size(0, 32), padding: const EdgeInsets.symmetric(horizontal: 10)),
                                              onPressed: () => _openProgramSheet(existing: p),
                                              icon: const Icon(Icons.edit_rounded, size: 14),
                                              label: const Text('Edit', style: TextStyle(fontSize: 11.5)),
                                            ),
                                            TextButton.icon(
                                              style: TextButton.styleFrom(foregroundColor: DesaColors.goRed, minimumSize: const Size(0, 32)),
                                              onPressed: () async {
                                                final ok = await confirmDesaDelete(context, title: 'Hapus Program Kerja?', message: 'Program "${p['namaProgram']}" akan dihapus.');
                                                if (!ok) return;
                                                final res = await ApiService.deleteJson('/api/mobile/apbdes?entity=program&id=${p['id']}');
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
                            }),
                        ],
                      ),
                    ),
                  ],
                ),
      floatingActionButton: _isStaff
          ? FloatingActionButton.extended(
              backgroundColor: DesaColors.goGreen,
              foregroundColor: Colors.white,
              onPressed: () => _tabCtrl.index == 0 ? _openItemSheet() : _openProgramSheet(),
              icon: const Icon(Icons.add_rounded),
              label: const Text('Tambah', style: TextStyle(fontWeight: FontWeight.w800)),
            )
          : null,
    );
  }
}
