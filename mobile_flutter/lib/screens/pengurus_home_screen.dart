import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../services/api_service.dart';
import '../theme/desa_theme.dart';
import '../widgets/notification_bell.dart';
import '../widgets/update_dialog.dart';
import 'lapor_screen.dart';
import 'chat_ai_screen.dart';
import 'tentang_screen.dart';

class PengurusHomeScreen extends StatefulWidget {
  final MobileUser user;

  const PengurusHomeScreen({super.key, required this.user});

  @override
  State<PengurusHomeScreen> createState() => _PengurusHomeScreenState();
}

class _PengurusHomeScreenState extends State<PengurusHomeScreen> {
  int _tabIndex = 0;
  bool _loading = true;
  Map<String, dynamic> _stats = {};
  List<dynamic> _kasItems = [];
  Map<String, dynamic> _kasSummary = {};
  List<dynamic> _permohonan = [];

  final _rp = NumberFormat.currency(locale: 'id_ID', symbol: 'Rp ', decimalDigits: 0);

  @override
  void initState() {
    super.initState();
    _loadData();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) {
        UpdateDialog.checkAndPrompt(
          context,
          silentIfUpToDate: true,
          markStartupChecked: true,
        );
      }
    });
  }

  Future<void> _loadData() async {
    setState(() => _loading = true);
    try {
      final results = await Future.wait([
        ApiService.fetchDashboard(),
        ApiService.fetchKeuangan(),
        ApiService.fetchSurat(),
      ]);
      if (mounted) {
        setState(() {
          _stats = (results[0]['stats'] as Map<String, dynamic>?) ?? {};
          _kasItems = (results[1]['items'] as List<dynamic>?) ?? [];
          _kasSummary = (results[1]['summary'] as Map<String, dynamic>?) ?? {};
          _permohonan = (results[2]['permohonan'] as List<dynamic>?) ?? [];
          _loading = false;
        });
      }
    } catch (_) {
      if (mounted) setState(() => _loading = false);
    }
  }

  void _openCatatKasSheet() {
    String unitKas = widget.user.role.toLowerCase().contains('rt') ? 'RT' : 'DESA';
    String jenis = 'MASUK';
    final kategoriCtrl = TextEditingController(text: 'Operasional');
    final uraianCtrl = TextEditingController();
    final nominalCtrl = TextEditingController();
    final wilayahCtrl = TextEditingController(text: widget.user.rt ?? widget.user.dusun ?? '');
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
                      'Catat Transaksi Kas Unit',
                      style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800),
                    ),
                    const SizedBox(height: 14),
                    DropdownButtonFormField<String>(
                      initialValue: unitKas,
                      decoration: const InputDecoration(labelText: 'Unit Kas'),
                      items: const [
                        DropdownMenuItem(value: 'DESA', child: Text('Kas Desa (BKU)')),
                        DropdownMenuItem(value: 'RT', child: Text('Kas RT / Dusun')),
                        DropdownMenuItem(value: 'PKK', child: Text('Kas TP PKK')),
                        DropdownMenuItem(value: 'POSYANDU', child: Text('Kas Posyandu')),
                        DropdownMenuItem(value: 'KARANG_TARUNA', child: Text('Karang Taruna')),
                        DropdownMenuItem(value: 'BUMDES', child: Text('Kas BUMDes')),
                      ],
                      onChanged: (v) {
                        if (v != null) setModalState(() => unitKas = v);
                      },
                    ),
                    const SizedBox(height: 10),
                    SegmentedButton<String>(
                      segments: const [
                        ButtonSegment(value: 'MASUK', label: Text('Pemasukan (+)')),
                        ButtonSegment(value: 'KELUAR', label: Text('Pengeluaran (-)')),
                      ],
                      selected: {jenis},
                      onSelectionChanged: (s) => setModalState(() => jenis = s.first),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: wilayahCtrl,
                      decoration: const InputDecoration(labelText: 'Wilayah / RT / Pokja'),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: kategoriCtrl,
                      decoration: const InputDecoration(labelText: 'Kategori'),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: uraianCtrl,
                      decoration: const InputDecoration(labelText: 'Uraian Transaksi'),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: nominalCtrl,
                      keyboardType: TextInputType.number,
                      decoration: const InputDecoration(labelText: 'Nominal (Rp)'),
                    ),
                    const SizedBox(height: 16),
                    ElevatedButton.icon(
                      onPressed: submitting
                          ? null
                          : () async {
                              final nominal = double.tryParse(nominalCtrl.text.trim()) ?? 0;
                              if (uraianCtrl.text.trim().isEmpty || nominal <= 0) return;
                              setModalState(() => submitting = true);
                              final res = await ApiService.submitKeuangan(
                                unitKas: unitKas,
                                jenis: jenis,
                                kategori: kategoriCtrl.text,
                                uraian: uraianCtrl.text,
                                nominal: nominal,
                                wilayahLabel: wilayahCtrl.text,
                              );
                              if (!ctx.mounted) return;
                              Navigator.pop(ctx);
                              if (res['success'] == true) {
                                ScaffoldMessenger.of(context).showSnackBar(
                                  const SnackBar(
                                    content: Text('Transaksi kas tercatat ke database Neon!'),
                                    backgroundColor: DesaColors.forest,
                                  ),
                                );
                                _loadData();
                              }
                            },
                      icon: const Icon(Icons.save_rounded),
                      label: Text(submitting ? 'Menyimpan...' : 'Simpan Transaksi Kas'),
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

  Widget _buildDashboardTab() {
    final saldoKas = (_stats['saldoKas'] as num?)?.toDouble() ?? 0;
    return RefreshIndicator(
      onRefresh: _loadData,
      color: DesaColors.forest,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // Header Card
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: DesaColors.forest,
              borderRadius: BorderRadius.circular(26),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  widget.user.role.toUpperCase(),
                  style: const TextStyle(
                    color: Color(0xFFE8B85C),
                    fontSize: 11,
                    fontWeight: FontWeight.w800,
                    letterSpacing: 1.3,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  widget.user.name,
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 20,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                if (widget.user.rt != null || widget.user.dusun != null) ...[
                  const SizedBox(height: 4),
                  Text(
                    'Wilayah: ${widget.user.rt ?? widget.user.dusun}',
                    style: const TextStyle(color: Color(0xFFD8E8DF), fontSize: 12),
                  ),
                ],
              ],
            ),
          ),

          const SizedBox(height: 16),

          if (_loading)
            const Padding(
              padding: EdgeInsets.all(32),
              child: Center(child: CircularProgressIndicator(color: DesaColors.forest)),
            )
          else ...[
            GridView.count(
              crossAxisCount: 2,
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              mainAxisSpacing: 10,
              crossAxisSpacing: 10,
              childAspectRatio: 1.55,
              children: [
                _kpiCard('Total Warga', '${_stats['totalPenduduk'] ?? 0}', Icons.people_rounded),
                _kpiCard('Kepala Keluarga', '${_stats['totalKeluarga'] ?? 0}', Icons.home_rounded),
                _kpiCard('Antrean Surat', '${_stats['pendingSurat'] ?? 0}', Icons.mail_outline_rounded),
                _kpiCard('Laporan Aktif', '${_stats['laporanAktif'] ?? 0}', Icons.campaign_rounded),
              ],
            ),

            const SizedBox(height: 12),

            Container(
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                color: DesaColors.harvestSoft,
                borderRadius: BorderRadius.circular(22),
                border: Border.all(color: DesaColors.harvestGold.withAlpha(90)),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'TOTAL SALDO KAS TERPADU',
                        style: TextStyle(
                          fontSize: 10.5,
                          fontWeight: FontWeight.w800,
                          color: DesaColors.harvestGold,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        _rp.format(saldoKas),
                        style: const TextStyle(
                          fontSize: 20,
                          fontWeight: FontWeight.w900,
                          color: DesaColors.ink,
                        ),
                      ),
                    ],
                  ),
                  FilledButton(
                    onPressed: () => setState(() => _tabIndex = 1),
                    style: FilledButton.styleFrom(backgroundColor: DesaColors.forest),
                    child: const Text('Buku Kas'),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 18),
            const Text(
              'Pengajuan Surat Warga Terbaru',
              style: TextStyle(fontSize: 15, fontWeight: FontWeight.w800),
            ),
            const SizedBox(height: 10),
            if (_permohonan.isEmpty)
              const Text(
                'Belum ada antrean permohonan surat warga.',
                style: TextStyle(fontSize: 12.5, color: DesaColors.mutedInk),
              )
            else
              ..._permohonan.take(6).map((p) {
                final item = p as Map<String, dynamic>;
                return Container(
                  margin: const EdgeInsets.only(bottom: 8),
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: DesaColors.ivorySurface,
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(color: DesaColors.border),
                  ),
                  child: Row(
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              (item['namaSurat'] ?? 'Surat').toString(),
                              style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13.5),
                            ),
                            Text(
                              'Pemohon: ${(item['pemohon'] ?? '-').toString()}',
                              style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk),
                            ),
                          ],
                        ),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
                        decoration: BoxDecoration(
                          color: DesaColors.sage,
                          borderRadius: BorderRadius.circular(14),
                        ),
                        child: Text(
                          (item['status'] ?? 'Pending').toString(),
                          style: const TextStyle(
                            fontSize: 10.5,
                            fontWeight: FontWeight.w800,
                            color: DesaColors.forest,
                          ),
                        ),
                      ),
                    ],
                  ),
                );
              }),
          ],
        ],
      ),
    );
  }

  Widget _buildKeuanganTab() {
    final saldo = (_kasSummary['saldo'] as num?)?.toDouble() ?? 0;
    return Scaffold(
      backgroundColor: DesaColors.creamBg,
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _openCatatKasSheet,
        backgroundColor: DesaColors.forest,
        foregroundColor: Colors.white,
        icon: const Icon(Icons.add_rounded),
        label: const Text('Catat Kas'),
      ),
      body: RefreshIndicator(
        onRefresh: _loadData,
        color: DesaColors.forest,
        child: ListView(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 90),
          children: [
            Container(
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                color: DesaColors.forest,
                borderRadius: BorderRadius.circular(22),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'SALDO BUKU KAS (DESA / RT / PKK / BUMDES)',
                    style: TextStyle(
                      color: Color(0xFFE8B85C),
                      fontSize: 10.5,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    _rp.format(saldo),
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 22,
                      fontWeight: FontWeight.w900,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 14),
            if (_kasItems.isEmpty)
              const Padding(
                padding: EdgeInsets.all(32),
                child: Text(
                  'Belum ada catatan transaksi kas.',
                  textAlign: TextAlign.center,
                  style: TextStyle(color: DesaColors.mutedInk),
                ),
              )
            else
              ..._kasItems.map((k) {
                final item = k as Map<String, dynamic>;
                final isMasuk = item['jenis'] == 'MASUK';
                final nom = (item['nominal'] as num?)?.toDouble() ?? 0;
                return Container(
                  margin: const EdgeInsets.only(bottom: 10),
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: DesaColors.ivorySurface,
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(color: DesaColors.border),
                  ),
                  child: Row(
                    children: [
                      CircleAvatar(
                        backgroundColor:
                            isMasuk ? DesaColors.sage : DesaColors.terracottaSoft,
                        child: Icon(
                          isMasuk ? Icons.south_west_rounded : Icons.north_east_rounded,
                          color: isMasuk ? DesaColors.forest : DesaColors.terracotta,
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              (item['uraian'] ?? '').toString(),
                              style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13.5),
                            ),
                            Text(
                              '${item['unitKas']} · ${item['kategori']}',
                              style: const TextStyle(fontSize: 11.5, color: DesaColors.mutedInk),
                            ),
                          ],
                        ),
                      ),
                      Text(
                        '${isMasuk ? '+' : '-'} ${_rp.format(nom)}',
                        style: TextStyle(
                          fontWeight: FontWeight.w900,
                          fontSize: 13,
                          color: isMasuk ? DesaColors.forest : DesaColors.terracotta,
                        ),
                      ),
                    ],
                  ),
                );
              }),
          ],
        ),
      ),
    );
  }

  Widget _kpiCard(String label, String value, IconData icon) {
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: DesaColors.ivorySurface,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: DesaColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                label,
                style: const TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.w700,
                  color: DesaColors.mutedInk,
                ),
              ),
              Icon(icon, size: 18, color: DesaColors.leaf),
            ],
          ),
          Text(
            value,
            style: const TextStyle(
              fontSize: 22,
              fontWeight: FontWeight.w900,
              color: DesaColors.ink,
            ),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final titles = [
      'Dashboard Pengurus / RT',
      'Keuangan Kas Unit',
      'Lapor Warga',
      'Asisten AI Desa',
      'Pengaturan & Tentang',
    ];

    final pages = [
      _buildDashboardTab(),
      _buildKeuanganTab(),
      LaporScreen(user: widget.user),
      ChatAiScreen(user: widget.user),
      TentangScreen(user: widget.user),
    ];

    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            if (_tabIndex == 0) ...[
              ClipRRect(
                borderRadius: BorderRadius.circular(8),
                child: Image.asset(
                  'assets/icon/app_icon.png',
                  width: 30,
                  height: 30,
                  fit: BoxFit.cover,
                ),
              ),
              const SizedBox(width: 10),
            ],
            Expanded(
              child: Text(
                titles[_tabIndex],
                overflow: TextOverflow.ellipsis,
              ),
            ),
          ],
        ),
        actions: [
          NotificationBell(
            onTapNotification: (type) {
              if (type == 'LAPOR') setState(() => _tabIndex = 2);
              if (type == 'SURAT' || type == 'BERITA') setState(() => _tabIndex = 0);
            },
          ),
          const SizedBox(width: 4),
        ],
      ),
      body: pages[_tabIndex],
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tabIndex,
        onDestinationSelected: (idx) => setState(() => _tabIndex = idx),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.dashboard_outlined), selectedIcon: Icon(Icons.dashboard_rounded), label: 'Beranda'),
          NavigationDestination(icon: Icon(Icons.account_balance_wallet_outlined), selectedIcon: Icon(Icons.account_balance_wallet_rounded), label: 'Kas'),
          NavigationDestination(icon: Icon(Icons.campaign_outlined), selectedIcon: Icon(Icons.campaign_rounded), label: 'Lapor'),
          NavigationDestination(icon: Icon(Icons.smart_toy_outlined), selectedIcon: Icon(Icons.smart_toy_rounded), label: 'AI Desa'),
          NavigationDestination(icon: Icon(Icons.settings_outlined), selectedIcon: Icon(Icons.settings_rounded), label: 'Pengaturan'),
        ],
      ),
    );
  }
}
