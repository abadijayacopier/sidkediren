import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../services/api_service.dart';
import '../theme/desa_theme.dart';
import '../widgets/gojek_widgets.dart';
import '../widgets/notification_bell.dart';
import '../widgets/update_dialog.dart';
import 'lapor_screen.dart';
import 'chat_ai_screen.dart';
import 'tentang_screen.dart';

class WargaHomeScreen extends StatefulWidget {
  final MobileUser user;

  const WargaHomeScreen({super.key, required this.user});

  @override
  State<WargaHomeScreen> createState() => _WargaHomeScreenState();
}

class _WargaHomeScreenState extends State<WargaHomeScreen> {
  final _laporKey = GlobalKey<LaporScreenState>();
  int _tabIndex = 0;
  bool _loading = true;
  List<dynamic> _berita = [];
  List<dynamic> _templates = [];
  List<dynamic> _permohonan = [];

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
        ApiService.fetchSurat(),
      ]);
      if (mounted) {
        setState(() {
          _berita = (results[0]['berita'] as List<dynamic>?) ?? [];
          _templates = (results[1]['templates'] as List<dynamic>?) ?? [];
          _permohonan = (results[1]['permohonan'] as List<dynamic>?) ?? [];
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
      final ok = await launchUrl(
        Uri.parse('$base$path'),
        mode: LaunchMode.externalApplication,
      );
      if (!ok && mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Tidak dapat membuka browser pada perangkat ini.'),
            backgroundColor: DesaColors.goRed,
          ),
        );
      }
    } catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Gagal membuka halaman web desa.'),
            backgroundColor: DesaColors.goRed,
          ),
        );
      }
    }
  }

  Future<void> _openWaDev() async {
    try {
      final ok = await launchUrl(
        Uri.parse('https://wa.me/6285655620979'),
        mode: LaunchMode.externalApplication,
      );
      if (!ok && mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Tidak dapat membuka WhatsApp.'),
            backgroundColor: DesaColors.goRed,
          ),
        );
      }
    } catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Gagal membuka WhatsApp.'),
            backgroundColor: DesaColors.goRed,
          ),
        );
      }
    }
  }

  void _openQuickSearchSheet() {
    final searchCtrl = TextEditingController();
    final allShortcuts = [
      (title: 'Ajukan Surat Mandiri (14 Jenis)', sub: 'SKTM, Domisili, SKU, Pengantar RT/RW', icon: Icons.description_rounded, color: DesaColors.goGreen, action: () => setState(() => _tabIndex = 1)),
      (title: 'Kirim Lapor Warga', sub: 'Pengaduan infrastruktur & aspirasi bertiket', icon: Icons.campaign_rounded, color: DesaColors.goRed, action: () => setState(() => _tabIndex = 2)),
      (title: 'Tanya Asisten AI Desa', sub: 'Chat 24 jam layanan & syarat administrasi', icon: Icons.smart_toy_rounded, color: DesaColors.goGold, action: () => setState(() => _tabIndex = 3)),
      (title: 'Transparansi APBDes', sub: 'Lihat anggaran & realisasi Desa Kediren', icon: Icons.account_balance_rounded, color: DesaColors.goTealDark, action: () => _openWebPath('/transparansi')),
      (title: 'Berita Smart Desa', sub: 'Kabar & pengumuman terbaru Balai Desa', icon: Icons.newspaper_rounded, color: DesaColors.goTeal, action: () => _openWebPath('/berita')),
      (title: 'Potensi & UMKM Desa', sub: 'Produk lokal & wisata Desa Kediren', icon: Icons.storefront_rounded, color: DesaColors.goOrange, action: () => _openWebPath('/potensi')),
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
                        hintText: 'Cari layanan surat, lapor, UMKM, APBDes...',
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
                                'Tidak ada layanan yang cocok dengan pencarian Anda.',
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

  void _openAjukanSuratSheet() {
    if (_templates.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Template surat sedang dimuat atau belum disinkronkan admin.'),
        ),
      );
      return;
    }

    int selectedId = (_templates.first['id'] as num).toInt();
    final keperluanCtrl = TextEditingController();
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
                        'Ajukan Surat Mandiri',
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
                      DropdownButtonFormField<int>(
                        initialValue: selectedId,
                        isExpanded: true,
                        decoration: const InputDecoration(labelText: 'Pilih Jenis Surat'),
                        items: _templates
                            .map(
                              (t) => DropdownMenuItem<int>(
                                value: (t['id'] as num).toInt(),
                                child: Text(
                                  '${t['namaSurat']} (${t['kodeSurat']})',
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
                        maxLines: 3,
                        decoration: const InputDecoration(
                          labelText: 'Keperluan Surat *',
                          hintText: 'Contoh: Persyaratan pendaftaran beasiswa kuliah',
                        ),
                      ),
                      const SizedBox(height: 16),
                      ElevatedButton.icon(
                        onPressed: submitting
                            ? null
                            : () async {
                                if (keperluanCtrl.text.trim().isEmpty) {
                                  setModalState(
                                    () => formError = 'Keperluan surat wajib diisi terlebih dahulu.',
                                  );
                                  return;
                                }
                                setModalState(() {
                                  submitting = true;
                                  formError = null;
                                });
                                try {
                                  final res = await ApiService.submitSurat(
                                    masterSuratId: selectedId,
                                    keperluan: keperluanCtrl.text,
                                  );
                                  if (!ctx.mounted) return;
                                  if (res['success'] == true) {
                                    Navigator.pop(ctx);
                                    if (mounted) {
                                      ScaffoldMessenger.of(context).showSnackBar(
                                        const SnackBar(
                                          content: Text('Permohonan surat terkirim ke Balai Desa!'),
                                          backgroundColor: DesaColors.goGreen,
                                        ),
                                      );
                                      _loadData();
                                    }
                                  } else {
                                    setModalState(() {
                                      formError = (res['error'] ?? 'Gagal mengirim permohonan surat.').toString();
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
                            : const Icon(Icons.description_rounded),
                        label: Text(submitting ? 'Mengirim...' : 'Kirim Permohonan Surat'),
                      ),
                    ],
                  ),
                ),
              ),
            );
          },
        );
      },
    ).whenComplete(keperluanCtrl.dispose);
  }

  Widget _buildGojekHome() {
    final firstName = widget.user.name.split(' ').first;
    final services = [
      GoServiceItem(
        label: 'Surat',
        icon: Icons.description_rounded,
        color: DesaColors.goGreenBright,
        softBg: DesaColors.goGreenSoft,
        badge: '${_templates.length > 0 ? _templates.length : 14}',
        onTap: () => setState(() => _tabIndex = 1),
      ),
      GoServiceItem(
        label: 'Lapor',
        icon: Icons.campaign_rounded,
        color: DesaColors.goRed,
        softBg: DesaColors.goRedSoft,
        onTap: () => setState(() => _tabIndex = 2),
      ),
      GoServiceItem(
        label: 'AI Desa',
        icon: Icons.smart_toy_rounded,
        color: DesaColors.goGold,
        softBg: DesaColors.goGoldSoft,
        badge: '24J',
        onTap: () => setState(() => _tabIndex = 3),
      ),
      GoServiceItem(
        label: 'Berita',
        icon: Icons.newspaper_rounded,
        color: DesaColors.goTeal,
        softBg: DesaColors.goTealSoft,
        onTap: () => _openWebPath('/berita'),
      ),
      GoServiceItem(
        label: 'APBDes',
        icon: Icons.account_balance_rounded,
        color: DesaColors.goGreenDeep,
        softBg: DesaColors.goGreenSoft,
        onTap: () => _openWebPath('/transparansi'),
      ),
      GoServiceItem(
        label: 'Posyandu',
        icon: Icons.favorite_rounded,
        color: DesaColors.goCoral,
        softBg: DesaColors.goRedSoft,
        onTap: () => _openWebPath('/layanan'),
      ),
      GoServiceItem(
        label: 'UMKM',
        icon: Icons.storefront_rounded,
        color: DesaColors.goOrange,
        softBg: DesaColors.goOrangeSoft,
        onTap: () => _openWebPath('/potensi'),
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
        tag: 'LAYANAN SURAT',
        title: '14 Surat Standar Nasional',
        subtitle: 'Urus SKTM, Domisili, SKU & Pengantar langsung dari rumah.',
        cta: 'Buat Surat',
        startColor: DesaColors.goGreen,
        endColor: DesaColors.goGreenBright,
        icon: Icons.description_rounded,
        onTap: () => setState(() => _tabIndex = 1),
      ),
      GoBannerItem(
        tag: 'LAPOR WARGA',
        title: 'Aduan Cepat Bertiket',
        subtitle: 'Laporkan jalan rusak, PJU padam, atau aspirasi & pantau progresnya.',
        cta: 'Lapor Sekarang',
        startColor: const Color(0xFFD91E2A),
        endColor: DesaColors.goOrange,
        icon: Icons.campaign_rounded,
        onTap: () => setState(() => _tabIndex = 2),
      ),
      GoBannerItem(
        tag: 'ASISTEN AI',
        title: 'Tanya Admin AI 24 Jam',
        subtitle: 'Cek persyaratan surat, jadwal Posyandu & info Balai Desa seketika.',
        cta: 'Mulai Chat',
        startColor: DesaColors.goTealDark,
        endColor: DesaColors.goTeal,
        icon: Icons.smart_toy_rounded,
        onTap: () => setState(() => _tabIndex = 3),
      ),
      GoBannerItem(
        tag: 'ABADI JAYA',
        title: 'Dukungan Smart Desa',
        subtitle: 'Dikembangkan oleh Supriyanto — Abadi Jaya (085655620979).',
        cta: 'Chat WA',
        startColor: const Color(0xFFCC7A00),
        endColor: DesaColors.goGold,
        icon: Icons.support_agent_rounded,
        onTap: _openWaDev,
      ),
    ];

    return RefreshIndicator(
      onRefresh: _loadData,
      color: DesaColors.goGreen,
      child: CustomScrollView(
        slivers: [
          // Iconic Gojek Curved Green Top Bar + Search Pill + Floating GoPay-Style Summary Card
          SliverToBoxAdapter(
            child: Stack(
              children: [
                // Curved Green Background (auto-scales with notch & 1.3x+ text scale)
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
                        // Row 1: App Icon + Greeting + Notification Bell + Settings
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
                                    'Halo, $firstName!',
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: const TextStyle(
                                      color: Colors.white,
                                      fontSize: 16.5,
                                      fontWeight: FontWeight.w900,
                                    ),
                                  ),
                                  Text(
                                    'Warga · Dusun ${widget.user.dusun ?? 'Kediren'} RT ${widget.user.rt ?? '-'}',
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
                                if (type == 'SURAT') setState(() => _tabIndex = 1);
                                if (type == 'LAPOR') setState(() => _tabIndex = 2);
                                if (type == 'BERITA') setState(() => _tabIndex = 0);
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
                                    Icons.person_rounded,
                                    color: Colors.white,
                                    size: 21,
                                  ),
                                ),
                              ),
                            ),
                          ],
                        ),

                        const SizedBox(height: 14),

                        // Row 2: Iconic Gojek White Pill Search Bar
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
                                      'Cari surat, lapor, APBDes, atau tanya AI...',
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

                        // Row 3: Iconic GoPay-style Overlapping Teal Quick Bar
                        GoSummaryBarCard(
                          title: 'Portal Warga',
                          primaryValue: '${_permohonan.length} Pengajuan',
                          subtitle: 'NIK ${widget.user.nik != null && widget.user.nik!.length >= 4 ? '••••${widget.user.nik!.substring(widget.user.nik!.length - 4)}' : 'Terverifikasi'}',
                          badgeIcon: Icons.verified_user_rounded,
                          actions: [
                            GoQuickAction(
                              label: 'Ajukan',
                              icon: Icons.post_add_rounded,
                              onTap: _openAjukanSuratSheet,
                            ),
                            GoQuickAction(
                              label: 'Lapor',
                              icon: Icons.campaign_rounded,
                              onTap: () => setState(() => _tabIndex = 2),
                            ),
                            GoQuickAction(
                              label: 'Tanya AI',
                              icon: Icons.auto_awesome_rounded,
                              onTap: () => setState(() => _tabIndex = 3),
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

          // Section Title: Info & Layanan Unggulan
          const SliverPadding(
            padding: EdgeInsets.fromLTRB(16, 20, 16, 10),
            sliver: SliverToBoxAdapter(
              child: Text(
                'Layanan Unggulan Desa',
                style: TextStyle(
                  fontSize: 16.5,
                  fontWeight: FontWeight.w900,
                  color: DesaColors.ink,
                ),
              ),
            ),
          ),

          // Gojek Horizontal Promo/Info Carousel
          SliverToBoxAdapter(
            child: GoBannerCarousel(banners: banners),
          ),

          // Section Title: Kabar Smart Desa Terbaru
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(16, 22, 12, 8),
            sliver: SliverToBoxAdapter(
              child: Row(
                children: [
                  const Expanded(
                    child: Text(
                      'Kabar Smart Desa Terbaru',
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: 16.5,
                        fontWeight: FontWeight.w900,
                        color: DesaColors.ink,
                      ),
                    ),
                  ),
                  TextButton(
                    onPressed: () => _openWebPath('/berita'),
                    style: TextButton.styleFrom(
                      foregroundColor: DesaColors.goGreen,
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                      minimumSize: const Size(0, 36),
                      tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                    ),
                    child: const Text(
                      'Lihat Semua',
                      style: TextStyle(
                        fontSize: 12.5,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),

          // News Cards Feed
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 104),
            sliver: _loading
                ? const SliverToBoxAdapter(
                    child: Padding(
                      padding: EdgeInsets.all(24),
                      child: Center(
                        child: CircularProgressIndicator(color: DesaColors.goGreen),
                      ),
                    ),
                  )
                : _berita.isEmpty
                    ? SliverToBoxAdapter(
                        child: Container(
                          padding: const EdgeInsets.all(20),
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(20),
                            border: Border.all(color: DesaColors.borderLight),
                          ),
                          child: const Text(
                            'Belum ada kabar desa terbaru saat ini.',
                            style: TextStyle(fontSize: 12.5, color: DesaColors.mutedInk),
                          ),
                        ),
                      )
                    : SliverList(
                        delegate: SliverChildBuilderDelegate(
                          (ctx, idx) {
                            final item = _berita[idx] as Map<String, dynamic>;
                            final slug = (item['slug'] ?? '').toString().trim();
                            return Padding(
                              padding: const EdgeInsets.only(bottom: 10),
                              child: Material(
                                color: Colors.white,
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(20),
                                  side: const BorderSide(color: DesaColors.borderLight),
                                ),
                                child: InkWell(
                                  borderRadius: BorderRadius.circular(20),
                                  onTap: () => _openWebPath(
                                    slug.isNotEmpty ? '/berita/$slug' : '/berita',
                                  ),
                                  child: Padding(
                                    padding: const EdgeInsets.all(16),
                                    child: Row(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Container(
                                          width: 44,
                                          height: 44,
                                          decoration: BoxDecoration(
                                            color: DesaColors.goGreenSoft,
                                            borderRadius: BorderRadius.circular(14),
                                          ),
                                          child: const Icon(
                                            Icons.article_rounded,
                                            color: DesaColors.goGreen,
                                          ),
                                        ),
                                        const SizedBox(width: 12),
                                        Expanded(
                                          child: Column(
                                            crossAxisAlignment: CrossAxisAlignment.start,
                                            children: [
                                              Container(
                                                padding: const EdgeInsets.symmetric(
                                                  horizontal: 8,
                                                  vertical: 2,
                                                ),
                                                decoration: BoxDecoration(
                                                  color: DesaColors.goTealSoft,
                                                  borderRadius: BorderRadius.circular(8),
                                                ),
                                                child: Text(
                                                  (item['kategori'] ?? 'Kabar Desa')
                                                      .toString()
                                                      .toUpperCase(),
                                                  maxLines: 1,
                                                  overflow: TextOverflow.ellipsis,
                                                  style: const TextStyle(
                                                    fontSize: 9.5,
                                                    fontWeight: FontWeight.w800,
                                                    color: DesaColors.goTealDark,
                                                  ),
                                                ),
                                              ),
                                              const SizedBox(height: 5),
                                              Text(
                                                (item['judul'] ?? '').toString(),
                                                style: const TextStyle(
                                                  fontSize: 14,
                                                  fontWeight: FontWeight.w800,
                                                  color: DesaColors.ink,
                                                ),
                                              ),
                                              if (item['ringkasan'] != null) ...[
                                                const SizedBox(height: 4),
                                                Text(
                                                  item['ringkasan'].toString(),
                                                  maxLines: 2,
                                                  overflow: TextOverflow.ellipsis,
                                                  style: const TextStyle(
                                                    fontSize: 12,
                                                    color: DesaColors.mutedInk,
                                                    height: 1.35,
                                                  ),
                                                ),
                                              ],
                                            ],
                                          ),
                                        ),
                                        const SizedBox(width: 4),
                                        const Icon(
                                          Icons.chevron_right_rounded,
                                          color: DesaColors.mutedInk,
                                          size: 20,
                                        ),
                                      ],
                                    ),
                                  ),
                                ),
                              ),
                            );
                          },
                          childCount: _berita.length,
                        ),
                      ),
          ),
        ],
      ),
    );
  }

  Widget _buildSuratTab() {
    return RefreshIndicator(
      onRefresh: _loadData,
      color: DesaColors.goGreen,
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 112),
        children: [
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: DesaColors.goGreenSoft,
              borderRadius: BorderRadius.circular(20),
            ),
            child: Row(
              children: [
                const Icon(Icons.verified_rounded, color: DesaColors.goGreen),
                const SizedBox(width: 10),
                Expanded(
                  child: Text(
                    'Tersedia ${_templates.length} jenis surat standar desa yang bisa diajukan langsung dari HP.',
                    style: const TextStyle(
                      fontSize: 12.5,
                      fontWeight: FontWeight.w700,
                      color: DesaColors.goGreenDeep,
                    ),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          const Text(
            'Riwayat Permohonan Surat Anda',
            style: TextStyle(fontSize: 15.5, fontWeight: FontWeight.w900),
          ),
          const SizedBox(height: 10),
          if (_permohonan.isEmpty)
            Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: DesaColors.borderLight),
              ),
              child: const Text(
                'Belum ada pengajuan surat. Tekan tombol "Ajukan Surat" di kanan bawah.',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 12.5, color: DesaColors.mutedInk),
              ),
            )
          else
            ..._permohonan.map((p) {
              final item = p as Map<String, dynamic>;
              return Container(
                margin: const EdgeInsets.only(bottom: 10),
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: DesaColors.borderLight),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Expanded(
                          child: Text(
                            (item['namaSurat'] ?? 'Surat').toString(),
                            style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14),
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
                              fontSize: 11,
                              fontWeight: FontWeight.w800,
                              color: DesaColors.goGold,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 5),
                    Text(
                      'Keperluan: ${(item['keperluan'] ?? '-').toString()}',
                      style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk),
                    ),
                  ],
                ),
              );
            }),
        ],
      ),
    );
  }

  Widget? _buildTabFab(bool keyboardOpen) {
    if (keyboardOpen) return null;
    if (_tabIndex == 1) {
      return FloatingActionButton.extended(
        onPressed: _openAjukanSuratSheet,
        backgroundColor: DesaColors.goGreen,
        foregroundColor: Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(28)),
        icon: const Icon(Icons.add_rounded),
        label: const Text('Ajukan Surat', style: TextStyle(fontWeight: FontWeight.w800)),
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
      'Smart Desa Kediren',
      'Layanan Surat',
      'Lapor Warga',
      'Asisten AI Desa',
      'Pengaturan & Tentang',
    ];

    final pages = [
      _buildGojekHome(),
      _buildSuratTab(),
      LaporScreen(key: _laporKey, user: widget.user),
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
                    if (type == 'SURAT') setState(() => _tabIndex = 1);
                    if (type == 'LAPOR') setState(() => _tabIndex = 2);
                    if (type == 'BERITA') setState(() => _tabIndex = 0);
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
                (label: 'Beranda', icon: Icons.home_outlined, activeIcon: Icons.home_rounded),
                (label: 'Surat', icon: Icons.description_outlined, activeIcon: Icons.description_rounded),
                (label: 'Lapor', icon: Icons.campaign_outlined, activeIcon: Icons.campaign_rounded),
                (label: 'AI Desa', icon: Icons.smart_toy_outlined, activeIcon: Icons.smart_toy_rounded),
                (label: 'Pengaturan', icon: Icons.settings_outlined, activeIcon: Icons.settings_rounded),
              ],
            ),
    );
  }
}
