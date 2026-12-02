import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../services/api_service.dart';
import '../theme/desa_theme.dart';
import '../widgets/crud_widgets.dart';
import '../widgets/desa_menu_hub.dart';
import '../widgets/desa_smooth_charts.dart';
import '../widgets/gojek_widgets.dart';
import '../widgets/notification_bell.dart';
import '../widgets/update_dialog.dart';
import 'apbdes/apbdes_screen.dart';
import 'berita/berita_screen.dart';
import 'chat_ai_screen.dart';
import 'keuangan/keuangan_screen.dart';
import 'lapor_screen.dart';
import 'pemberdayaan/chat_admin_screen.dart';
import 'pemberdayaan/pkk_screen.dart';
import 'pemberdayaan/posyandu_screen.dart';
import 'pemberdayaan/potensi_screen.dart';
import 'pemberdayaan/profil_gis_screen.dart';
import 'penduduk/penduduk_hub_screen.dart';
import 'surat/surat_hub_screen.dart';
import 'tentang_screen.dart';

class PengurusHomeScreen extends StatefulWidget {
  final MobileUser user;

  const PengurusHomeScreen({super.key, required this.user});

  @override
  State<PengurusHomeScreen> createState() => _PengurusHomeScreenState();
}

class _PengurusHomeScreenState extends State<PengurusHomeScreen> {
  final _laporKey = GlobalKey<LaporScreenState>();
  final _keuanganKey = GlobalKey<KeuanganScreenState>();
  int _tabIndex = 0;
  bool _loading = true;
  Map<String, dynamic> _stats = {};
  Map<String, dynamic> _charts = {};
  List<dynamic> _kasItems = [];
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
          _charts = (results[0]['charts'] as Map<String, dynamic>?) ?? {};
          _kasItems = (results[1]['items'] as List<dynamic>?) ?? [];
          _permohonan = (results[2]['permohonan'] as List<dynamic>?) ?? [];
          _loading = false;
        });
      }
    } catch (_) {
      if (mounted) setState(() => _loading = false);
    }
  }

  void _openNative(Widget screen) {
    Navigator.push(context, MaterialPageRoute(builder: (_) => screen));
  }

  void _openQuickSearchSheet() {
    final searchCtrl = TextEditingController();
    final allShortcuts = [
      (title: 'Persuratan 14 Nasional (CRUD)', sub: 'Antrean Setujui/Tolak, Arsip, Surat Masuk & Master', icon: Icons.description_rounded, color: DesaColors.goGreenDeep, action: () => _openNative(SuratHubScreen(user: widget.user))),
      (title: 'Kependudukan, KK, PIN & Wilayah', sub: 'CRUD Penduduk, Reset PIN Warga, Mutasi LAMPID & RT', icon: Icons.people_alt_rounded, color: DesaColors.goTealDark, action: () => _openNative(PendudukHubScreen(user: widget.user))),
      (title: 'Catat Buku Kas Unit (6 Unit)', sub: 'Kas Desa, RT, PKK, Posyandu & BUMDes', icon: Icons.account_balance_wallet_rounded, color: DesaColors.goGreen, action: _openCatatKasSheet),
      (title: 'Kelola Laporan Warga', sub: 'Cek laporan masuk & tanggapi tiket warga', icon: Icons.campaign_rounded, color: DesaColors.goRed, action: () => setState(() => _tabIndex = 2)),
      (title: 'APBDes & Program Kerja', sub: 'CRUD anggaran, realisasi & pembangunan desa', icon: Icons.pie_chart_rounded, color: DesaColors.goTeal, action: () => _openNative(ApbdesScreen(user: widget.user))),
      (title: 'Berita Smart Desa (CRUD)', sub: 'Tulis, edit & publikasikan kabar desa', icon: Icons.newspaper_rounded, color: DesaColors.goOrange, action: () => _openNative(BeritaScreen(user: widget.user))),
      (title: 'Posyandu & e-KMS Balita', sub: 'Jadwal Posyandu & catat timbang balita', icon: Icons.child_care_rounded, color: DesaColors.goCoral, action: () => _openNative(PosyanduScreen(user: widget.user))),
      (title: 'PKK & Dasawisma', sub: 'Kegiatan PKK, Kader & Kelompok Dasawisma', icon: Icons.groups_rounded, color: DesaColors.goOrange, action: () => _openNative(PkkScreen(user: widget.user))),
      (title: 'Potensi Wisata & UMKM', sub: 'Kelola katalog produk warga & wisata desa', icon: Icons.storefront_rounded, color: DesaColors.goGold, action: () => _openNative(PotensiScreen(user: widget.user))),
      (title: 'Inbox Eskalasi Chat AI Admin', sub: 'Balas langsung chat warga dari aplikasi', icon: Icons.support_agent_rounded, color: DesaColors.goGreenBright, action: () => _openNative(ChatAdminScreen(user: widget.user))),
      (title: 'Profil Desa & Peta GIS', sub: 'Struktur organisasi & marker peta desa', icon: Icons.map_rounded, color: DesaColors.goSlate, action: () => _openNative(ProfilGisScreen(user: widget.user))),
      (title: 'Semua Layanan Smart Desa', sub: 'Buka seluruh modul native CRUD desa', icon: Icons.grid_view_rounded, color: DesaColors.goGreen, action: () => _openNative(DesaMenuHubScreen(user: widget.user))),
      (title: 'Pusat Pengaturan Setara Web', sub: 'Profil, Struktur, RBAC, Cloud, Log & Update APK', icon: Icons.settings_rounded, color: DesaColors.goSlate, action: () => setState(() => _tabIndex = 4)),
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

            final availableHeight =
                MediaQuery.sizeOf(ctx).height - MediaQuery.viewInsetsOf(ctx).bottom;
            final listMaxHeight = (availableHeight * 0.45).clamp(140.0, 340.0);

            return SafeArea(
              top: false,
              child: Padding(
                padding: EdgeInsets.only(
                  left: 18,
                  right: 18,
                  top: 14,
                  bottom: MediaQuery.viewInsetsOf(ctx).bottom + 18,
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
                      constraints: BoxConstraints(maxHeight: listMaxHeight),
                      child: filtered.isEmpty
                          ? const Padding(
                              padding: EdgeInsets.symmetric(vertical: 28),
                              child: Text(
                                'Tidak ada fitur yang cocok dengan pencarian Anda.',
                                textAlign: TextAlign.center,
                                style: TextStyle(fontSize: 12.5, color: DesaColors.mutedInk),
                              ),
                            )
                          : ListView.separated(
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
              ),
            );
          },
        );
      },
    ).whenComplete(searchCtrl.dispose);
  }

  void _openCatatKasSheet() {
    String unitKas = widget.user.role.toLowerCase().contains('rt') ? 'RT' : 'DESA';
    String jenis = 'MASUK';
    final kategoriCtrl = TextEditingController(text: 'Operasional');
    final uraianCtrl = TextEditingController();
    final nominalCtrl = TextEditingController();
    final wilayahCtrl = TextEditingController(text: widget.user.rt ?? widget.user.dusun ?? '');
    bool submitting = false;
    String? formError;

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
            return SafeArea(
              top: false,
              child: Padding(
                padding: EdgeInsets.only(
                  left: 20,
                  right: 20,
                  top: 20,
                  bottom: MediaQuery.viewInsetsOf(ctx).bottom + 20,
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
                      if (formError != null) ...[
                        Container(
                          padding: const EdgeInsets.all(11),
                          decoration: BoxDecoration(
                            color: DesaColors.goRedSoft,
                            borderRadius: BorderRadius.circular(14),
                          ),
                          child: Text(
                            formError!,
                            style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w700,
                              color: DesaColors.goRed,
                            ),
                          ),
                        ),
                        const SizedBox(height: 12),
                      ],
                      DropdownButtonFormField<String>(
                        initialValue: unitKas,
                        isExpanded: true,
                        decoration: const InputDecoration(labelText: 'Unit Kas'),
                        items: const [
                          DropdownMenuItem(value: 'DESA', child: Text('Kas Desa (BKU)', overflow: TextOverflow.ellipsis)),
                          DropdownMenuItem(value: 'RT', child: Text('Kas RT / Dusun', overflow: TextOverflow.ellipsis)),
                          DropdownMenuItem(value: 'PKK', child: Text('Kas TP PKK', overflow: TextOverflow.ellipsis)),
                          DropdownMenuItem(value: 'POSYANDU', child: Text('Kas Posyandu', overflow: TextOverflow.ellipsis)),
                          DropdownMenuItem(value: 'KARANG_TARUNA', child: Text('Karang Taruna', overflow: TextOverflow.ellipsis)),
                          DropdownMenuItem(value: 'BUMDES', child: Text('Kas BUMDes', overflow: TextOverflow.ellipsis)),
                        ],
                        onChanged: (v) {
                          if (v != null) setModalState(() => unitKas = v);
                        },
                      ),
                      const SizedBox(height: 10),
                      SegmentedButton<String>(
                        showSelectedIcon: false,
                        segments: const [
                          ButtonSegment(
                            value: 'MASUK',
                            label: Text('Masuk (+)', maxLines: 1, overflow: TextOverflow.ellipsis),
                          ),
                          ButtonSegment(
                            value: 'KELUAR',
                            label: Text('Keluar (-)', maxLines: 1, overflow: TextOverflow.ellipsis),
                          ),
                        ],
                        selected: {jenis},
                        onSelectionChanged: (s) => setModalState(() => jenis = s.first),
                      ),
                      const SizedBox(height: 10),
                      TextField(
                        controller: wilayahCtrl,
                        textInputAction: TextInputAction.next,
                        decoration: const InputDecoration(labelText: 'Wilayah / RT / Pokja'),
                      ),
                      const SizedBox(height: 10),
                      TextField(
                        controller: kategoriCtrl,
                        textInputAction: TextInputAction.next,
                        decoration: const InputDecoration(labelText: 'Kategori'),
                      ),
                      const SizedBox(height: 10),
                      TextField(
                        controller: uraianCtrl,
                        textInputAction: TextInputAction.next,
                        decoration: const InputDecoration(labelText: 'Uraian Transaksi *'),
                      ),
                      const SizedBox(height: 10),
                      TextField(
                        controller: nominalCtrl,
                        keyboardType: TextInputType.number,
                        decoration: const InputDecoration(
                          labelText: 'Nominal (Rp) *',
                          hintText: 'Contoh: 250000',
                        ),
                      ),
                      const SizedBox(height: 16),
                      ElevatedButton.icon(
                        onPressed: submitting
                            ? null
                            : () async {
                                final digitsOnly = nominalCtrl.text.replaceAll(RegExp(r'[^0-9]'), '');
                                final nominal = double.tryParse(digitsOnly) ?? 0;
                                if (uraianCtrl.text.trim().isEmpty || nominal <= 0) {
                                  setModalState(
                                    () => formError = 'Isi uraian transaksi dan nominal lebih dari Rp 0.',
                                  );
                                  return;
                                }
                                setModalState(() {
                                  submitting = true;
                                  formError = null;
                                });
                                try {
                                  final res = await ApiService.submitKeuangan(
                                    unitKas: unitKas,
                                    jenis: jenis,
                                    kategori: kategoriCtrl.text,
                                    uraian: uraianCtrl.text,
                                    nominal: nominal,
                                    wilayahLabel: wilayahCtrl.text,
                                  );
                                  if (!ctx.mounted) return;
                                  if (res['success'] == true) {
                                    Navigator.pop(ctx);
                                    if (mounted) {
                                      ScaffoldMessenger.of(context).showSnackBar(
                                        const SnackBar(
                                          content: Text('Transaksi kas tercatat ke database Neon!'),
                                          backgroundColor: DesaColors.goGreen,
                                        ),
                                      );
                                      _loadData();
                                    }
                                  } else {
                                    setModalState(() {
                                      formError = (res['error'] ?? 'Gagal menyimpan transaksi kas.').toString();
                                    });
                                  }
                                } catch (e) {
                                  if (ctx.mounted) {
                                    setModalState(() => formError = 'Koneksi gagal: $e');
                                  }
                                } finally {
                                  if (ctx.mounted) {
                                    setModalState(() => submitting = false);
                                  }
                                }
                              },
                        icon: submitting
                            ? const SizedBox(
                                width: 16,
                                height: 16,
                                child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                              )
                            : const Icon(Icons.save_rounded),
                        label: Text(submitting ? 'Menyimpan...' : 'Simpan Transaksi Kas'),
                      ),
                    ],
                  ),
                ),
              ),
            );
          },
        );
      },
    ).whenComplete(() {
      kategoriCtrl.dispose();
      uraianCtrl.dispose();
      nominalCtrl.dispose();
      wilayahCtrl.dispose();
    });
  }

  Widget _buildGojekPengurusHome() {
    final saldoKas = (_stats['saldoKas'] as num?)?.toDouble() ?? 0;
    final pendingSurat = (_stats['pendingSurat'] as num?)?.toInt() ?? 0;
    final laporanAktif = (_stats['laporanAktif'] as num?)?.toInt() ?? 0;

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
        label: 'Penduduk',
        icon: Icons.people_alt_rounded,
        color: DesaColors.goTealDark,
        softBg: DesaColors.goTealSoft,
        onTap: () => _openNative(PendudukHubScreen(user: widget.user)),
      ),
      GoServiceItem(
        label: 'Persuratan',
        icon: Icons.description_rounded,
        color: DesaColors.goGreenDeep,
        softBg: DesaColors.goGreenSoft,
        badge: pendingSurat > 0 ? '$pendingSurat' : null,
        onTap: () => _openNative(SuratHubScreen(user: widget.user)),
      ),
      GoServiceItem(
        label: 'APBDes',
        icon: Icons.pie_chart_rounded,
        color: DesaColors.goTeal,
        softBg: DesaColors.goTealSoft,
        onTap: () => _openNative(ApbdesScreen(user: widget.user)),
      ),
      GoServiceItem(
        label: 'Berita',
        icon: Icons.newspaper_rounded,
        color: DesaColors.goOrange,
        softBg: DesaColors.goOrangeSoft,
        onTap: () => _openNative(BeritaScreen(user: widget.user)),
      ),
      GoServiceItem(
        label: 'Lainnya',
        icon: Icons.grid_view_rounded,
        color: DesaColors.goSlate,
        softBg: DesaColors.goTealSoft,
        onTap: () => _openNative(DesaMenuHubScreen(user: widget.user)),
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
        tag: 'SURAT NATIVE',
        title: '$pendingSurat Antrean Surat Warga',
        subtitle: 'Setujui, terbitkan nomor surat otomatis, atau kelola 14 Surat Nasional.',
        cta: 'Buka Surat',
        startColor: DesaColors.goTealDark,
        endColor: DesaColors.goTeal,
        icon: Icons.mark_email_unread_rounded,
        onTap: () => _openNative(SuratHubScreen(user: widget.user)),
      ),
    ];

    return RefreshIndicator(
      onRefresh: _loadData,
      color: DesaColors.goGreen,
      child: CustomScrollView(
        primary: false,
        slivers: [
          // Curved Gojek Green Header + Search Pill + GoPay-Style Saldo Kas Bar
          SliverToBoxAdapter(
            child: Stack(
              children: [
                Positioned.fill(
                  bottom: 48,
                  child: Container(
                    decoration: const BoxDecoration(
                      gradient: LinearGradient(
                        colors: [DesaColors.goGreenDeep, DesaColors.goGreen, DesaColors.goGreenBright],
                        begin: Alignment.topLeft,
                        end: Alignment.bottomRight,
                      ),
                      borderRadius: BorderRadius.vertical(bottom: Radius.circular(32)),
                    ),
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
                            Material(
                              color: Colors.transparent,
                              child: InkWell(
                                onTap: () => setState(() => _tabIndex = 4),
                                borderRadius: BorderRadius.circular(20),
                                child: Container(
                                  width: 40,
                                  height: 40,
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
                            ),
                          ],
                        ),

                        const SizedBox(height: 14),

                        // Gojek White Pill Search Bar
                        Material(
                          color: Colors.transparent,
                          child: InkWell(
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
                              label: 'Surat',
                              icon: Icons.description_rounded,
                              onTap: () => _openNative(SuratHubScreen(user: widget.user)),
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
                  : Builder(
                      builder: (ctx) {
                        final kpiExtent =
                            (64 + MediaQuery.textScalerOf(ctx).scale(22)).clamp(84.0, 122.0);
                        return GridView(
                          shrinkWrap: true,
                          physics: const NeverScrollableScrollPhysics(),
                          gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                            crossAxisCount: 2,
                            mainAxisSpacing: 10,
                            crossAxisSpacing: 10,
                            mainAxisExtent: kpiExtent,
                          ),
                          children: [
                            _kpiTile('Penduduk Aktif', '${_stats['totalPenduduk'] ?? 0}', Icons.people_rounded, DesaColors.goGreen),
                            _kpiTile('Kartu Keluarga', '${_stats['totalKeluarga'] ?? 0}', Icons.home_rounded, DesaColors.goTealDark),
                            _kpiTile('Antrean Surat', '$pendingSurat', Icons.mail_outline_rounded, DesaColors.goOrange),
                            _kpiTile('Laporan Aktif', '$laporanAktif', Icons.campaign_rounded, DesaColors.goRed),
                          ],
                        );
                      },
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

          // Grafik Smooth Dashboard: APBDes & Arus Kas 6 Bulan
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(16, 18, 16, 0),
            sliver: SliverToBoxAdapter(
              child: Builder(builder: (ctx) {
                final apb = Map<String, dynamic>.from((_charts['apbdes'] as Map?) ?? {});
                final pend = ((apb['pendapatan'] as num?) ?? 0).toDouble();
                final bel = ((apb['belanja'] as num?) ?? 0).toDouble();
                final real = ((apb['realisasi'] as num?) ?? 0).toDouble();
                final tahun = apb['tahun'] ?? DateTime.now().year;
                final pct = bel > 0 ? ((real / bel) * 100).clamp(0, 100).toStringAsFixed(0) : '0';

                final kasBulanan = (_charts['kasBulanan'] as List?) ?? [];
                final labels = kasBulanan.map((e) => (e['label'] ?? '').toString()).toList();
                final masukVals = kasBulanan.map((e) => ((e['masuk'] as num?) ?? 0).toDouble()).toList();
                final keluarVals = kasBulanan.map((e) => ((e['keluar'] as num?) ?? 0).toDouble()).toList();

                return Column(
                  children: [
                    DesaCard(
                      onTap: () => _openNative(ApbdesScreen(user: widget.user)),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Expanded(
                                child: Text(
                                  'Grafik APBDes $tahun',
                                  style: TextStyle(fontSize: 14.5, fontWeight: FontWeight.w900, color: ctx.desaInk),
                                ),
                              ),
                              Text('Detail →', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: ctx.desaPrimary)),
                            ],
                          ),
                          const SizedBox(height: 12),
                          DesaSmoothDonutChart(
                            size: 116,
                            centerTitle: '$pct%',
                            centerSubtitle: 'Realisasi',
                            segments: [
                              DonutSegment(label: 'Pendapatan', value: pend > 0 ? pend : 1, color: DesaColors.goGreen, valueText: formatRupiah(pend)),
                              DonutSegment(label: 'Belanja', value: bel > 0 ? bel : 1, color: DesaColors.goTeal, valueText: formatRupiah(bel)),
                              DonutSegment(label: 'Realisasi', value: real, color: DesaColors.goGold, valueText: formatRupiah(real)),
                            ],
                          ),
                        ],
                      ),
                    ),
                    if (labels.isNotEmpty) ...[
                      const SizedBox(height: 12),
                      DesaCard(
                        onTap: () => setState(() => _tabIndex = 1),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                Expanded(
                                  child: Text(
                                    'Tren Arus Kas 6 Bulan Terakhir',
                                    style: TextStyle(fontSize: 14.5, fontWeight: FontWeight.w900, color: ctx.desaInk),
                                  ),
                                ),
                                Text('Buku Kas →', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: ctx.desaPrimary)),
                              ],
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
                      ),
                    ],
                  ],
                );
              }),
            ),
          ),

          // Antrean Surat Warga
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(16, 22, 16, 10),
            sliver: SliverToBoxAdapter(
              child: Text(
                'Pengajuan Surat Warga Terbaru',
                style: TextStyle(
                  fontSize: 16.5,
                  fontWeight: FontWeight.w900,
                  color: context.desaInk,
                ),
              ),
            ),
          ),
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 104),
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
                                      maxLines: 2,
                                      overflow: TextOverflow.ellipsis,
                                      style: const TextStyle(
                                        fontWeight: FontWeight.w800,
                                        fontSize: 13.5,
                                      ),
                                    ),
                                    Text(
                                      'Pemohon: ${(item['pemohon'] ?? '-').toString()}',
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                      style: const TextStyle(
                                        fontSize: 12,
                                        color: DesaColors.mutedInk,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              const SizedBox(width: 8),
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
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: DesaColors.borderLight),
      ),
      child: Row(
        children: [
          Container(
            width: 38,
            height: 38,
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
                FittedBox(
                  fit: BoxFit.scaleDown,
                  alignment: Alignment.centerLeft,
                  child: Text(
                    value,
                    maxLines: 1,
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.w900,
                      color: DesaColors.ink,
                    ),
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

  Widget? _buildTabFab(bool keyboardOpen) {
    if (keyboardOpen) return null;
    if (_tabIndex == 1) {
      return FloatingActionButton.extended(
        onPressed: () => _keuanganKey.currentState?.openCreateSheet(),
        backgroundColor: DesaColors.goGreen,
        foregroundColor: Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(28)),
        icon: const Icon(Icons.add_rounded),
        label: const Text('Catat Kas', style: TextStyle(fontWeight: FontWeight.w800)),
      );
    }
    if (_tabIndex == 2) {
      return FloatingActionButton.extended(
        onPressed: () => _laporKey.currentState?.openCreateSheet(),
        backgroundColor: DesaColors.goGreen,
        foregroundColor: Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(28)),
        icon: const Icon(Icons.campaign_rounded),
        label: const Text('Buat Laporan', style: TextStyle(fontWeight: FontWeight.w800)),
      );
    }
    return null;
  }

  @override
  Widget build(BuildContext context) {
    final keyboardOpen = MediaQuery.viewInsetsOf(context).bottom > 0;
    final titles = [
      'Dashboard Pengurus / RT',
      'Keuangan Kas Unit',
      'Lapor Warga',
      'Asisten AI Desa',
      'Pengaturan & Tentang',
    ];

    final pages = [
      _buildGojekPengurusHome(),
      KeuanganScreen(key: _keuanganKey, user: widget.user, embedded: true),
      LaporScreen(key: _laporKey, user: widget.user),
      ChatAiScreen(user: widget.user),
      TentangScreen(user: widget.user),
    ];

    return Scaffold(
      backgroundColor: context.desaCanvas,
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
      body: IndexedStack(
        index: _tabIndex,
        children: pages,
      ),
      floatingActionButton: _buildTabFab(keyboardOpen),
      bottomNavigationBar: keyboardOpen
          ? null
          : GoFloatingBottomBar(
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
