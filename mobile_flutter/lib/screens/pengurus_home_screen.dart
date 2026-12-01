import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:url_launcher/url_launcher.dart';
import '../services/api_service.dart';
import '../theme/desa_theme.dart';
import '../widgets/gojek_widgets.dart';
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

  Future<void> _openWebPath(String path) async {
    try {
      final base = await ApiService.getBaseUrl();
      await launchUrl(
        Uri.parse('$base$path'),
        mode: LaunchMode.externalApplication,
      );
    } catch (_) {}
  }

  void _openQuickSearchSheet() {
    final searchCtrl = TextEditingController();
    final allShortcuts = [
      (title: 'Catat Buku Kas Unit', sub: 'Kas Desa, RT, PKK, Posyandu & BUMDes', icon: Icons.account_balance_wallet_rounded, color: DesaColors.goGreen, action: _openCatatKasSheet),
      (title: 'Kelola Laporan Warga', sub: 'Cek laporan masuk & tanggapi tiket warga', icon: Icons.campaign_rounded, color: DesaColors.goRed, action: () => setState(() => _tabIndex = 2)),
      (title: 'Asisten AI Smart Desa', sub: 'Tanya data desa & informasi administrasi', icon: Icons.smart_toy_rounded, color: DesaColors.goGold, action: () => setState(() => _tabIndex = 3)),
      (title: 'Buka Panel Web Admin / RT', sub: 'Kelola kependudukan, surat & laporan PDF', icon: Icons.admin_panel_settings_rounded, color: DesaColors.goTealDark, action: () => _openWebPath(widget.user.role.toLowerCase().contains('rt') ? '/rt' : '/admin')),
      (title: 'Transparansi APBDes', sub: 'Anggaran & realisasi keuangan desa', icon: Icons.pie_chart_rounded, color: DesaColors.goTeal, action: () => _openWebPath('/transparansi')),
      (title: 'Cek Pembaruan & Pengaturan', sub: 'Versi aplikasi, Apa yang Baru & kontak dev', icon: Icons.settings_rounded, color: DesaColors.goSlate, action: () => setState(() => _tabIndex = 4)),
    ];

    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
      ),
      builder: (ctx) {
        String query = '';
        return StatefulBuilder(
          builder: (ctx, setModalState) {
            final filtered = allShortcuts.where((item) {
              if (query.isEmpty) return true;
              final q = query.toLowerCase();
              return item.title.toLowerCase().contains(q) ||
                  item.sub.toLowerCase().contains(q);
            }).toList();

            return Padding(
              padding: EdgeInsets.only(
                left: 18,
                right: 18,
                top: 14,
                bottom: MediaQuery.of(ctx).viewInsets.bottom + 18,
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Container(
                    width: 40,
                    height: 4,
                    decoration: BoxDecoration(
                      color: DesaColors.borderLight,
                      borderRadius: BorderRadius.circular(10),
                    ),
                  ),
                  const SizedBox(height: 14),
                  TextField(
                    controller: searchCtrl,
                    autofocus: true,
                    onChanged: (v) => setModalState(() => query = v),
                    decoration: const InputDecoration(
                      hintText: 'Cari fitur pengurus, kas RT/Desa, laporan...',
                      prefixIcon: Icon(Icons.search_rounded, color: DesaColors.goGreen),
                    ),
                  ),
                  const SizedBox(height: 12),
                  ConstrainedBox(
                    constraints: const BoxConstraints(maxHeight: 340),
                    child: ListView.separated(
                      shrinkWrap: true,
                      itemCount: filtered.length,
                      separatorBuilder: (_, __) => const Divider(height: 1, color: DesaColors.borderLight),
                      itemBuilder: (_, i) {
                        final item = filtered[i];
                        return ListTile(
                          contentPadding: const EdgeInsets.symmetric(horizontal: 4, vertical: 2),
                          leading: CircleAvatar(
                            backgroundColor: item.color.withAlpha(30),
                            child: Icon(item.icon, color: item.color, size: 20),
                          ),
                          title: Text(
                            item.title,
                            style: const TextStyle(fontSize: 13.5, fontWeight: FontWeight.w800),
                          ),
                          subtitle: Text(
                            item.sub,
                            style: const TextStyle(fontSize: 11.5, color: DesaColors.mutedInk),
                          ),
                          trailing: const Icon(Icons.chevron_right_rounded, color: DesaColors.mutedInk),
                          onTap: () {
                            Navigator.pop(ctx);
                            item.action();
                          },
                        );
                      },
                    ),
                  ),
                ],
              ),
            );
          },
        );
      },
    );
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
      backgroundColor: Colors.white,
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
                      style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800),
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
                                    backgroundColor: DesaColors.goGreen,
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

  Widget _buildGojekPengurusHome() {
    final saldoKas = (_stats['saldoKas'] as num?)?.toDouble() ?? 0;
    final pendingSurat = (_stats['pendingSurat'] as num?)?.toInt() ?? 0;
    final laporanAktif = (_stats['laporanAktif'] as num?)?.toInt() ?? 0;
    final isRtRole = widget.user.role.toLowerCase().contains('rt') ||
        widget.user.role.toLowerCase().contains('dusun');

    final services = [
      GoServiceItem(
        label: 'Buku Kas',
        icon: Icons.account_balance_wallet_rounded,
        color: DesaColors.goGreenBright,
        softBg: DesaColors.goGreenSoft,
        onTap: () => setState(() => _tabIndex = 1),
      ),
      GoServiceItem(
        label: 'Lapor',
        icon: Icons.campaign_rounded,
        color: DesaColors.goRed,
        softBg: DesaColors.goRedSoft,
        badge: laporanAktif > 0 ? '$laporanAktif' : null,
        onTap: () => setState(() => _tabIndex = 2),
      ),
      GoServiceItem(
        label: 'AI Desa',
        icon: Icons.smart_toy_rounded,
        color: DesaColors.goGold,
        softBg: DesaColors.goGoldSoft,
        onTap: () => setState(() => _tabIndex = 3),
      ),
      GoServiceItem(
        label: isRtRole ? 'Portal RT' : 'Web Admin',
        icon: Icons.admin_panel_settings_rounded,
        color: DesaColors.goTealDark,
        softBg: DesaColors.goTealSoft,
        onTap: () => _openWebPath(isRtRole ? '/rt' : '/admin'),
      ),
      GoServiceItem(
        label: 'Surat Web',
        icon: Icons.description_rounded,
        color: DesaColors.goGreenDeep,
        softBg: DesaColors.goGreenSoft,
        badge: pendingSurat > 0 ? '$pendingSurat' : null,
        onTap: () => _openWebPath('/admin/surat'),
      ),
      GoServiceItem(
        label: 'APBDes',
        icon: Icons.pie_chart_rounded,
        color: DesaColors.goTeal,
        softBg: DesaColors.goTealSoft,
        onTap: () => _openWebPath('/transparansi'),
      ),
      GoServiceItem(
        label: 'Berita',
        icon: Icons.newspaper_rounded,
        color: DesaColors.goOrange,
        softBg: DesaColors.goOrangeSoft,
        onTap: () => _openWebPath('/berita'),
      ),
      GoServiceItem(
        label: 'Pengaturan',
        icon: Icons.settings_rounded,
        color: DesaColors.goSlate,
        softBg: DesaColors.goTealSoft,
        onTap: () => setState(() => _tabIndex = 4),
      ),
    ];

    final banners = [
      GoBannerItem(
        tag: 'KAS UNIT BKU',
        title: 'Catat Kas RT / Desa Cepat',
        subtitle: 'Pembukuan standar Permendagri 20/2018 tersinkron langsung ke Neon.',
        cta: 'Catat Kas',
        startColor: DesaColors.goGreen,
        endColor: DesaColors.goGreenBright,
        icon: Icons.account_balance_wallet_rounded,
        onTap: _openCatatKasSheet,
      ),
      GoBannerItem(
        tag: 'PENGADUAN',
        title: '$laporanAktif Laporan Warga Aktif',
        subtitle: 'Pantau & tanggapi aspirasi warga Desa Kediren secara real-time.',
        cta: 'Buka Lapor',
        startColor: const Color(0xFFD91E2A),
        endColor: DesaColors.goOrange,
        icon: Icons.campaign_rounded,
        onTap: () => setState(() => _tabIndex = 2),
      ),
      GoBannerItem(
        tag: 'SURAT ONLINE',
        title: '$pendingSurat Antrean Surat Warga',
        subtitle: 'Verifikasi permohonan surat warga di panel Web Balai Desa.',
        cta: 'Buka Web',
        startColor: DesaColors.goTealDark,
        endColor: DesaColors.goTeal,
        icon: Icons.mark_email_unread_rounded,
        onTap: () => _openWebPath('/admin/surat/antrean'),
      ),
    ];

    return RefreshIndicator(
      onRefresh: _loadData,
      color: DesaColors.goGreen,
      child: CustomScrollView(
        slivers: [
          // Curved Gojek Green Header + Search Pill + GoPay-Style Saldo Kas Bar
          SliverToBoxAdapter(
            child: Stack(
              children: [
                Container(
                  height: 215,
                  decoration: const BoxDecoration(
                    gradient: LinearGradient(
                      colors: [DesaColors.goGreenDeep, DesaColors.goGreen, DesaColors.goGreenBright],
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                    ),
                    borderRadius: BorderRadius.vertical(bottom: Radius.circular(32)),
                  ),
                ),
                SafeArea(
                  bottom: false,
                  child: Padding(
                    padding: const EdgeInsets.fromLTRB(16, 10, 16, 0),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        Row(
                          children: [
                            ClipRRect(
                              borderRadius: BorderRadius.circular(12),
                              child: Image.asset(
                                'assets/icon/app_icon.png',
                                width: 40,
                                height: 40,
                                fit: BoxFit.cover,
                              ),
                            ),
                            const SizedBox(width: 10),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    widget.user.name,
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: const TextStyle(
                                      color: Colors.white,
                                      fontSize: 16,
                                      fontWeight: FontWeight.w900,
                                    ),
                                  ),
                                  Text(
                                    '${widget.user.role}${widget.user.rt != null ? ' · ${widget.user.rt}' : widget.user.dusun != null ? ' · ${widget.user.dusun}' : ''}',
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: TextStyle(
                                      color: Colors.white.withAlpha(220),
                                      fontSize: 11.5,
                                      fontWeight: FontWeight.w600,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            NotificationBell(
                              onTapNotification: (type) {
                                if (type == 'LAPOR') setState(() => _tabIndex = 2);
                                if (type == 'SURAT' || type == 'BERITA') {
                                  setState(() => _tabIndex = 0);
                                }
                              },
                            ),
                            InkWell(
                              onTap: () => setState(() => _tabIndex = 4),
                              borderRadius: BorderRadius.circular(20),
                              child: Container(
                                width: 38,
                                height: 38,
                                decoration: BoxDecoration(
                                  color: Colors.white.withAlpha(40),
                                  shape: BoxShape.circle,
                                ),
                                child: const Icon(
                                  Icons.admin_panel_settings_rounded,
                                  color: Colors.white,
                                  size: 21,
                                ),
                              ),
                            ),
                          ],
                        ),

                        const SizedBox(height: 14),

                        // Gojek White Pill Search Bar
                        InkWell(
                          onTap: _openQuickSearchSheet,
                          borderRadius: BorderRadius.circular(26),
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                            decoration: BoxDecoration(
                              color: Colors.white,
                              borderRadius: BorderRadius.circular(26),
                              boxShadow: [
                                BoxShadow(
                                  color: Colors.black.withAlpha(22),
                                  blurRadius: 10,
                                  offset: const Offset(0, 4),
                                ),
                              ],
                            ),
                            child: const Row(
                              children: [
                                Icon(Icons.search_rounded, color: DesaColors.ink, size: 21),
                                SizedBox(width: 10),
                                Expanded(
                                  child: Text(
                                    'Cari fitur kas RT/Desa, surat, lapor...',
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: TextStyle(
                                      color: DesaColors.mutedInk,
                                      fontSize: 13,
                                      fontWeight: FontWeight.w600,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),

                        const SizedBox(height: 14),

                        // Iconic GoPay-style Saldo Kas Card
                        GoSummaryBarCard(
                          title: 'Kas Terpadu',
                          primaryValue: _rp.format(saldoKas),
                          subtitle: '${_kasItems.length} transaksi tercatat',
                          badgeIcon: Icons.account_balance_wallet_rounded,
                          actions: [
                            GoQuickAction(
                              label: 'Catat Kas',
                              icon: Icons.add_card_rounded,
                              onTap: _openCatatKasSheet,
                            ),
                            GoQuickAction(
                              label: 'Lapor',
                              icon: Icons.campaign_rounded,
                              onTap: () => setState(() => _tabIndex = 2),
                            ),
                            GoQuickAction(
                              label: 'Web',
                              icon: Icons.open_in_new_rounded,
                              onTap: () => _openWebPath(isRtRole ? '/rt' : '/admin'),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),

          // 8-Icon Gojek Service Grid
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(16, 16, 16, 0),
            sliver: SliverToBoxAdapter(
              child: GoServiceGrid(items: services),
            ),
          ),

          // Compact 4-Metric Strip
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(16, 16, 16, 0),
            sliver: SliverToBoxAdapter(
              child: _loading
                  ? const Padding(
                      padding: EdgeInsets.all(20),
                      child: Center(
                        child: CircularProgressIndicator(color: DesaColors.goGreen),
                      ),
                    )
                  : GridView.count(
                      crossAxisCount: 2,
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      mainAxisSpacing: 10,
                      crossAxisSpacing: 10,
                      childAspectRatio: 1.9,
                      children: [
                        _kpiTile('Penduduk Aktif', '${_stats['totalPenduduk'] ?? 0}', Icons.people_rounded, DesaColors.goGreen),
                        _kpiTile('Kartu Keluarga', '${_stats['totalKeluarga'] ?? 0}', Icons.home_rounded, DesaColors.goTealDark),
                        _kpiTile('Antrean Surat', '$pendingSurat', Icons.mail_outline_rounded, DesaColors.goOrange),
                        _kpiTile('Laporan Aktif', '$laporanAktif', Icons.campaign_rounded, DesaColors.goRed),
                      ],
                    ),
            ),
          ),

          // Banner Carousel
          const SliverPadding(
            padding: EdgeInsets.fromLTRB(16, 20, 16, 10),
            sliver: SliverToBoxAdapter(
              child: Text(
                'Aksi Cepat Perangkat Desa',
                style: TextStyle(
                  fontSize: 16.5,
                  fontWeight: FontWeight.w900,
                  color: DesaColors.ink,
                ),
              ),
            ),
          ),
          SliverToBoxAdapter(
            child: GoBannerCarousel(banners: banners),
          ),

          // Antrean Surat Warga
          const SliverPadding(
            padding: EdgeInsets.fromLTRB(16, 22, 16, 10),
            sliver: SliverToBoxAdapter(
              child: Text(
                'Pengajuan Surat Warga Terbaru',
                style: TextStyle(
                  fontSize: 16.5,
                  fontWeight: FontWeight.w900,
                  color: DesaColors.ink,
                ),
              ),
            ),
          ),
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 100),
            sliver: _permohonan.isEmpty
                ? SliverToBoxAdapter(
                    child: Container(
                      padding: const EdgeInsets.all(18),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(color: DesaColors.borderLight),
                      ),
                      child: const Text(
                        'Belum ada antrean permohonan surat warga.',
                        style: TextStyle(fontSize: 12.5, color: DesaColors.mutedInk),
                      ),
                    ),
                  )
                : SliverList(
                    delegate: SliverChildBuilderDelegate(
                      (ctx, idx) {
                        final item = _permohonan[idx] as Map<String, dynamic>;
                        return Container(
                          margin: const EdgeInsets.only(bottom: 10),
                          padding: const EdgeInsets.all(15),
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(20),
                            border: Border.all(color: DesaColors.borderLight),
                          ),
                          child: Row(
                            children: [
                              Container(
                                width: 42,
                                height: 42,
                                decoration: BoxDecoration(
                                  color: DesaColors.goGreenSoft,
                                  borderRadius: BorderRadius.circular(14),
                                ),
                                child: const Icon(
                                  Icons.description_rounded,
                                  color: DesaColors.goGreen,
                                ),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      (item['namaSurat'] ?? 'Surat').toString(),
                                      style: const TextStyle(
                                        fontWeight: FontWeight.w800,
                                        fontSize: 13.5,
                                      ),
                                    ),
                                    Text(
                                      'Pemohon: ${(item['pemohon'] ?? '-').toString()}',
                                      style: const TextStyle(
                                        fontSize: 12,
                                        color: DesaColors.mutedInk,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                decoration: BoxDecoration(
                                  color: DesaColors.goGoldSoft,
                                  borderRadius: BorderRadius.circular(14),
                                ),
                                child: Text(
                                  (item['status'] ?? 'Pending').toString(),
                                  style: const TextStyle(
                                    fontSize: 10.5,
                                    fontWeight: FontWeight.w800,
                                    color: DesaColors.goGold,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        );
                      },
                      childCount: _permohonan.length > 6 ? 6 : _permohonan.length,
                    ),
                  ),
          ),
        ],
      ),
    );
  }

  Widget _kpiTile(String label, String value, IconData icon, Color accent) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: DesaColors.borderLight),
      ),
      child: Row(
        children: [
          Container(
            width: 40,
            height: 40,
            decoration: BoxDecoration(
              color: accent.withAlpha(26),
              borderRadius: BorderRadius.circular(13),
            ),
            child: Icon(icon, size: 20, color: accent),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text(
                  value,
                  style: const TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w900,
                    color: DesaColors.ink,
                  ),
                ),
                Text(
                  label,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w600,
                    color: DesaColors.mutedInk,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildKeuanganTab() {
    final saldo = (_kasSummary['saldo'] as num?)?.toDouble() ?? 0;
    return Scaffold(
      backgroundColor: DesaColors.canvasGrey,
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _openCatatKasSheet,
        backgroundColor: DesaColors.goGreen,
        foregroundColor: Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(28)),
        icon: const Icon(Icons.add_rounded),
        label: const Text('Catat Kas', style: TextStyle(fontWeight: FontWeight.w800)),
      ),
      body: RefreshIndicator(
        onRefresh: _loadData,
        color: DesaColors.goGreen,
        child: ListView(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 100),
          children: [
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [DesaColors.goTealDark, DesaColors.goTealDeep],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.circular(24),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'SALDO BUKU KAS (DESA · RT · PKK · BUMDES)',
                    style: TextStyle(
                      color: Color(0xFFA7EBF8),
                      fontSize: 10.5,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    _rp.format(saldo),
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 24,
                      fontWeight: FontWeight.w900,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            if (_kasItems.isEmpty)
              Container(
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: DesaColors.borderLight),
                ),
                child: const Text(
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
                  padding: const EdgeInsets.all(15),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: DesaColors.borderLight),
                  ),
                  child: Row(
                    children: [
                      CircleAvatar(
                        backgroundColor:
                            isMasuk ? DesaColors.goGreenSoft : DesaColors.goRedSoft,
                        child: Icon(
                          isMasuk ? Icons.south_west_rounded : Icons.north_east_rounded,
                          color: isMasuk ? DesaColors.goGreen : DesaColors.goRed,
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
                          color: isMasuk ? DesaColors.goGreen : DesaColors.goRed,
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
      _buildGojekPengurusHome(),
      _buildKeuanganTab(),
      LaporScreen(user: widget.user),
      ChatAiScreen(user: widget.user),
      TentangScreen(user: widget.user),
    ];

    return Scaffold(
      backgroundColor: DesaColors.canvasGrey,
      appBar: _tabIndex == 0
          ? null
          : AppBar(
              title: Text(titles[_tabIndex]),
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
      bottomNavigationBar: GoFloatingBottomBar(
        currentIndex: _tabIndex,
        onTap: (idx) => setState(() => _tabIndex = idx),
        items: const [
          (label: 'Beranda', icon: Icons.dashboard_outlined, activeIcon: Icons.dashboard_rounded),
          (label: 'Kas', icon: Icons.account_balance_wallet_outlined, activeIcon: Icons.account_balance_wallet_rounded),
          (label: 'Lapor', icon: Icons.campaign_outlined, activeIcon: Icons.campaign_rounded),
          (label: 'AI Desa', icon: Icons.smart_toy_outlined, activeIcon: Icons.smart_toy_rounded),
          (label: 'Pengaturan', icon: Icons.settings_outlined, activeIcon: Icons.settings_rounded),
        ],
      ),
    );
  }
}
