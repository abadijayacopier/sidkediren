import 'package:flutter/material.dart';
import '../../services/api_service.dart';
import '../../theme/desa_theme.dart';
import '../../widgets/crud_widgets.dart';
import '../../widgets/desa_smooth_charts.dart';

class KeuanganScreen extends StatefulWidget {
  final MobileUser user;
  final bool embedded;

  const KeuanganScreen({
    super.key,
    required this.user,
    this.embedded = false,
  });

  @override
  State<KeuanganScreen> createState() => KeuanganScreenState();
}

class KeuanganScreenState extends State<KeuanganScreen> {
  bool _loading = true;
  String? _error;
  String _unitFilter = 'SEMUA';
  Map<String, dynamic> _summary = {'masuk': 0, 'keluar': 0, 'saldo': 0};
  List<dynamic> _items = [];

  static const List<String> _units = [
    'SEMUA',
    'DESA',
    'RT',
    'PKK',
    'POSYANDU',
    'KARANG_TARUNA',
    'BUMDES',
  ];

  bool get _isStaff => widget.user.isPengurus;
  bool get _isRtLocked => widget.user.isRtOrKadus && !widget.user.isSuperAdmin;

  @override
  void initState() {
    super.initState();
    if (_isRtLocked) _unitFilter = 'RT';
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    final res = await ApiService.fetchKeuangan(unitKas: _unitFilter);
    if (!mounted) return;
    if (res['success'] == false && res['items'] == null) {
      setState(() {
        _error = (res['error'] ?? 'Gagal memuat buku kas.').toString();
        _loading = false;
      });
      return;
    }
    setState(() {
      _summary = Map<String, dynamic>.from((res['summary'] as Map?) ?? {'masuk': 0, 'keluar': 0, 'saldo': 0});
      _items = (res['items'] as List?) ?? [];
      _loading = false;
    });
  }

  void openCreateSheet({Map<String, dynamic>? existing}) {
    String unitKas = _isRtLocked
        ? 'RT'
        : (existing?['unitKas'] ?? (_unitFilter == 'SEMUA' ? 'DESA' : _unitFilter)).toString();
    String jenis = (existing?['jenis'] ?? 'MASUK').toString();
    final kategoriCtrl = TextEditingController(text: (existing?['kategori'] ?? 'Operasional').toString());
    final uraianCtrl = TextEditingController(text: (existing?['uraian'] ?? '').toString());
    final nominalCtrl = TextEditingController(
      text: existing != null ? '${(existing['nominal'] as num?)?.toInt() ?? ''}' : '',
    );
    final wilayahCtrl = TextEditingController(
      text: (existing?['wilayahLabel'] ?? widget.user.rt ?? widget.user.dusun ?? '').toString(),
    );
    final rekCtrl = TextEditingController(text: (existing?['kodeRekening'] ?? '').toString());
    bool saving = false;

    showDesaFormSheet<void>(
      context,
      title: existing == null ? 'Catat Transaksi Buku Kas' : 'Edit Transaksi Kas',
      subtitle: _isRtLocked ? 'Terkunci khusus Unit Kas RT sesuai hak akses Anda' : '6 Unit Kas Standar Nasional',
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          DropdownButtonFormField<String>(
            initialValue: _units.skip(1).contains(unitKas) ? unitKas : 'RT',
            decoration: const InputDecoration(labelText: 'Unit Kas'),
            items: (_isRtLocked ? ['RT'] : _units.skip(1).toList())
                .map((u) => DropdownMenuItem(value: u, child: Text(u.replaceAll('_', ' '))))
                .toList(),
            onChanged: _isRtLocked
                ? null
                : (v) {
                    if (v != null) setModalState(() => unitKas = v);
                  },
          ),
          const SizedBox(height: 10),
          DropdownButtonFormField<String>(
            initialValue: jenis == 'KELUAR' ? 'KELUAR' : 'MASUK',
            decoration: const InputDecoration(labelText: 'Jenis Transaksi'),
            items: const [
              DropdownMenuItem(value: 'MASUK', child: Text('Pemasukan (Kas Masuk)')),
              DropdownMenuItem(value: 'KELUAR', child: Text('Pengeluaran (Kas Keluar)')),
            ],
            onChanged: (v) {
              if (v != null) setModalState(() => jenis = v);
            },
          ),
          const SizedBox(height: 10),
          TextField(
            controller: nominalCtrl,
            keyboardType: TextInputType.number,
            decoration: const InputDecoration(labelText: 'Nominal (Rp) *', hintText: 'Contoh: 250000'),
          ),
          const SizedBox(height: 10),
          TextField(controller: kategoriCtrl, decoration: const InputDecoration(labelText: 'Kategori')),
          const SizedBox(height: 10),
          TextField(controller: uraianCtrl, maxLines: 2, decoration: const InputDecoration(labelText: 'Uraian Transaksi *')),
          const SizedBox(height: 10),
          Row(
            children: [
              Expanded(child: TextField(controller: wilayahCtrl, decoration: const InputDecoration(labelText: 'Wilayah / RT'))),
              const SizedBox(width: 8),
              Expanded(child: TextField(controller: rekCtrl, decoration: const InputDecoration(labelText: 'Kode Rekening'))),
            ],
          ),
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: saving
                ? null
                : () async {
                    final nominal = double.tryParse(nominalCtrl.text.replaceAll(RegExp(r'[^0-9.]'), '')) ?? 0;
                    if (uraianCtrl.text.trim().isEmpty || nominal <= 0) {
                      showDesaSnack(context, 'Uraian dan nominal lebih dari 0 wajib diisi.', isError: true);
                      return;
                    }
                    setModalState(() => saving = true);
                    final body = {
                      if (existing != null) 'id': existing['id'],
                      'unitKas': unitKas,
                      'jenis': jenis,
                      'kategori': kategoriCtrl.text.trim(),
                      'uraian': uraianCtrl.text.trim(),
                      'nominal': nominal,
                      'wilayahLabel': wilayahCtrl.text.trim(),
                      'kodeRekening': rekCtrl.text.trim(),
                    };
                    final res = existing == null
                        ? await ApiService.postJson('/api/mobile/keuangan', body)
                        : await ApiService.putJson('/api/mobile/keuangan', body);
                    if (!ctx.mounted) return;
                    if (res['success'] == true) {
                      Navigator.pop(ctx);
                      showDesaSnack(context, 'Transaksi kas tersimpan.');
                      _load();
                    } else {
                      setModalState(() => saving = false);
                      showDesaSnack(context, (res['error'] ?? 'Gagal menyimpan').toString(), isError: true);
                    }
                  },
            child: Text(saving ? 'Menyimpan...' : 'Simpan Transaksi'),
          ),
        ],
      ),
    );
  }

  Widget _buildBody() {
    if (_loading) {
      return const DesaShimmerList();
    }
    if (_error != null) {
      return DesaErrorState(message: _error!, onRetry: _load);
    }

    return RefreshIndicator(
      color: DesaColors.goGreen,
      onRefresh: _load,
      child: ListView(
        primary: false,
        padding: EdgeInsets.fromLTRB(16, 12, 16, widget.embedded ? 108 : 88),
        children: [
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [DesaColors.goTealDeep, DesaColors.goTealDark],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              borderRadius: BorderRadius.circular(22),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'SALDO KAS ${_unitFilter.replaceAll('_', ' ')}',
                  style: const TextStyle(color: Color(0xFFCFF4FC), fontSize: 11, fontWeight: FontWeight.w800),
                ),
                const SizedBox(height: 4),
                Text(
                  formatRupiah(_summary['saldo']),
                  style: const TextStyle(color: Colors.white, fontSize: 22, fontWeight: FontWeight.w900),
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text('Pemasukan', style: TextStyle(color: Color(0xFFCFF4FC), fontSize: 11)),
                          Text(formatRupiah(_summary['masuk']), style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.w800)),
                        ],
                      ),
                    ),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text('Pengeluaran', style: TextStyle(color: Color(0xFFCFF4FC), fontSize: 11)),
                          Text(formatRupiah(_summary['keluar']), style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.w800)),
                        ],
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 12),
          DesaChipFilter(
            options: _units,
            selected: _unitFilter,
            labelBuilder: (u) => u.replaceAll('_', ' '),
            onSelected: (v) {
              setState(() => _unitFilter = v);
              _load();
            },
          ),
          if (_items.isNotEmpty) ...[
            const SizedBox(height: 12),
            Builder(builder: (_) {
              final recent = _items.take(6).toList().reversed.toList();
              final labels = recent
                  .map((e) => formatShortDate(e['tanggal']).split(' ').take(2).join(' '))
                  .toList();
              final masukVals = recent
                  .map((e) => e['jenis'] == 'MASUK' ? ((e['nominal'] as num?) ?? 0).toDouble() : 0.0)
                  .toList();
              final keluarVals = recent
                  .map((e) => e['jenis'] == 'KELUAR' ? ((e['nominal'] as num?) ?? 0).toDouble() : 0.0)
                  .toList();
              return DesaCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Grafik Smooth Arus Kas ${_unitFilter.replaceAll('_', ' ')}',
                      style: TextStyle(fontSize: 14, fontWeight: FontWeight.w800, color: context.desaInk),
                    ),
                    const SizedBox(height: 10),
                    DesaSmoothAreaChart(
                      height: 132,
                      xLabels: labels,
                      series: [
                        SmoothChartSeries(label: 'Kas Masuk', values: masukVals, color: DesaColors.goGreen),
                        SmoothChartSeries(label: 'Kas Keluar', values: keluarVals, color: DesaColors.goCoral),
                      ],
                    ),
                  ],
                ),
              );
            }),
          ],
          const SizedBox(height: 12),
          if (_items.isEmpty)
            DesaEmptyState(
              icon: Icons.account_balance_wallet_outlined,
              title: 'Belum Ada Transaksi Kas',
              subtitle: 'Catat pemasukan dan pengeluaran kas unit desa secara transparan.',
              actionLabel: _isStaff ? 'Catat Transaksi' : null,
              onAction: _isStaff ? () => openCreateSheet() : null,
            )
          else
            ..._items.map((raw) {
              final item = Map<String, dynamic>.from(raw as Map);
              final isMasuk = item['jenis'] == 'MASUK';
              final canEdit = _isStaff && (!_isRtLocked || item['unitKas'] == 'RT');
              return Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: DesaCard(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          DesaStatusBadge(
                            label: (item['unitKas'] ?? 'DESA').toString().replaceAll('_', ' '),
                            color: DesaColors.goTealDark,
                            bgColor: DesaColors.goTealSoft,
                          ),
                          const SizedBox(width: 6),
                          DesaStatusBadge.fromStatus(isMasuk ? 'MASUK' : 'KELUAR'),
                          const Spacer(),
                          Text(
                            formatShortDate(item['tanggal']),
                            style: const TextStyle(fontSize: 11, color: DesaColors.mutedInk),
                          ),
                        ],
                      ),
                      const SizedBox(height: 8),
                      Row(
                        children: [
                          Expanded(
                            child: Text(
                              (item['uraian'] ?? '-').toString(),
                              style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w800),
                            ),
                          ),
                          const SizedBox(width: 8),
                          Text(
                            '${isMasuk ? '+' : '-'} ${formatRupiah(item['nominal'])}',
                            style: TextStyle(
                              fontSize: 13.5,
                              fontWeight: FontWeight.w900,
                              color: isMasuk ? DesaColors.goGreen : DesaColors.goRed,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 4),
                      Text(
                        '${item['kategori'] ?? 'Umum'} • Petugas: ${item['petugas'] ?? '-'}',
                        style: const TextStyle(fontSize: 11.5, color: DesaColors.mutedInk),
                      ),
                      if (canEdit) ...[
                        const SizedBox(height: 8),
                        Wrap(
                          spacing: 8,
                          children: [
                            OutlinedButton.icon(
                              style: OutlinedButton.styleFrom(minimumSize: const Size(0, 32), padding: const EdgeInsets.symmetric(horizontal: 10)),
                              onPressed: () => openCreateSheet(existing: item),
                              icon: const Icon(Icons.edit_rounded, size: 14),
                              label: const Text('Edit', style: TextStyle(fontSize: 11.5)),
                            ),
                            TextButton.icon(
                              style: TextButton.styleFrom(foregroundColor: DesaColors.goRed, minimumSize: const Size(0, 32)),
                              onPressed: () async {
                                final ok = await confirmDesaDelete(
                                  context,
                                  title: 'Hapus Transaksi Kas?',
                                  message: 'Transaksi "${item['uraian']}" akan dihapus permanen.',
                                );
                                if (!ok) return;
                                final res = await ApiService.deleteJson('/api/mobile/keuangan?id=${item['id']}');
                                if (!mounted) return;
                                if (res['success'] == true) {
                                  showDesaSnack(context, 'Transaksi dihapus.');
                                  _load();
                                } else {
                                  showDesaSnack(context, (res['error'] ?? 'Gagal menghapus').toString(), isError: true);
                                }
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
    );
  }

  @override
  Widget build(BuildContext context) {
    if (widget.embedded) return _buildBody();
    return Scaffold(
      appBar: AppBar(
        title: const Text('Buku Kas & Keuangan Desa'),
        actions: [IconButton(icon: const Icon(Icons.refresh_rounded), onPressed: _load)],
      ),
      body: _buildBody(),
      floatingActionButton: _isStaff
          ? FloatingActionButton.extended(
              backgroundColor: DesaColors.goGreen,
              foregroundColor: Colors.white,
              onPressed: () => openCreateSheet(),
              icon: const Icon(Icons.add_rounded),
              label: const Text('Catat Kas', style: TextStyle(fontWeight: FontWeight.w800)),
            )
          : null,
    );
  }
}
