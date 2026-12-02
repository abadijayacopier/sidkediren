import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../services/api_service.dart';
import '../services/update_service.dart';
import '../theme/desa_theme.dart';
import '../widgets/update_dialog.dart';
import 'login_screen.dart';

class TentangScreen extends StatefulWidget {
  final MobileUser? user;
  final bool isStandalone;

  const TentangScreen({
    super.key,
    this.user,
    this.isStandalone = false,
  });

  @override
  State<TentangScreen> createState() => _TentangScreenState();
}

class _TentangScreenState extends State<TentangScreen> {
  String _serverUrl = ApiService.defaultBaseUrl;
  InstalledAppInfo _installed = const InstalledAppInfo(version: '3.2.1', buildNumber: 4);
  AppReleaseInfo? _latestRelease;
  bool _hasUpdate = false;
  bool _checkingUpdate = false;

  @override
  void initState() {
    super.initState();
    _loadInfo();
  }

  Future<void> _loadInfo() async {
    final url = await ApiService.getBaseUrl();
    final check = await UpdateService.checkForUpdate();
    if (!mounted) return;
    setState(() {
      _serverUrl = url;
      _installed = check.installed;
      _latestRelease = check.latest;
      _hasUpdate = check.hasUpdate;
    });
  }

  Future<void> _manualCheckUpdate() async {
    if (_checkingUpdate) return;
    setState(() => _checkingUpdate = true);
    final check = await UpdateService.checkForUpdate();
    if (!mounted) return;
    setState(() {
      _checkingUpdate = false;
      _installed = check.installed;
      _latestRelease = check.latest;
      _hasUpdate = check.hasUpdate;
    });

    if (check.hasUpdate && check.latest != null) {
      await UpdateDialog.show(
        context,
        installed: check.installed,
        latest: check.latest!,
      );
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            check.error ??
                'Aplikasi Smart Desa Anda sudah versi terbaru (v${check.installed.version}).',
          ),
          backgroundColor: check.error != null ? DesaColors.terracotta : DesaColors.forest,
        ),
      );
    }
  }

  Future<void> _launchUri(String url) async {
    try {
      final ok = await launchUrl(Uri.parse(url), mode: LaunchMode.externalApplication);
      if (!ok && mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Tidak dapat membuka aplikasi tujuan pada perangkat ini.'),
            backgroundColor: DesaColors.terracotta,
          ),
        );
      }
    } catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Gagal membuka tautan eksternal.'),
            backgroundColor: DesaColors.terracotta,
          ),
        );
      }
    }
  }

  Future<void> _confirmAndLogout() async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: DesaColors.ivorySurface,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
        title: const Text(
          'Keluar dari Akun?',
          style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800),
        ),
        content: Text(
          'Sesi login ${widget.user?.name ?? ''} akan diakhiri. Anda dapat masuk kembali kapan saja.',
          style: const TextStyle(fontSize: 13, color: DesaColors.mutedInk, height: 1.4),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: const Text('Batal', style: TextStyle(color: DesaColors.mutedInk)),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: DesaColors.terracotta),
            onPressed: () => Navigator.pop(ctx, true),
            child: const Text('Ya, Keluar'),
          ),
        ],
      ),
    );
    if (confirmed != true) return;
    await ApiService.logout();
    if (!mounted) return;
    Navigator.of(context).pushAndRemoveUntil(
      MaterialPageRoute(builder: (_) => const LoginScreen()),
      (_) => false,
    );
  }

  @override
  Widget build(BuildContext context) {
    final changelog = _latestRelease?.changelog ??
        const [
          'Perbaikan responsif penuh pada layar HP 320dp–360dp & skala font besar',
          'Navigasi bottom bar otomatis bersembunyi saat keyboard muncul & state tab terjaga',
          'Validasi formulir Surat, Lapor & Kas + konfirmasi keluar akun lebih aman',
          'Auto-Update In-App (0–100%), Lonceng Notifikasi & Icon HD Smart Desa Kediren',
        ];

    final content = ListView(
      padding: EdgeInsets.fromLTRB(16, 16, 16, widget.isStandalone ? 28 : 104),
      children: [
        // App Identity Banner with Modern HD Smart Desa Icon
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: DesaColors.forest,
            borderRadius: BorderRadius.circular(24),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  ClipRRect(
                    borderRadius: BorderRadius.circular(16),
                    child: Image.asset(
                      'assets/icon/app_icon.png',
                      width: 58,
                      height: 58,
                      fit: BoxFit.cover,
                    ),
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Smart Desa Kediren',
                          style: TextStyle(
                            color: Colors.white,
                            fontSize: 19,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          'Versi ${_installed.version} (Build ${_installed.buildNumber})',
                          style: const TextStyle(
                            color: Color(0xFFE8B85C),
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 14),
              const Text(
                'Sistem Informasi Desa digital Kecamatan Lembeyan, Kabupaten Magetan. Terintegrasi langsung dengan Portal Web, Database Cloud Neon, Layanan 14 Surat Nasional, Keuangan Kas RT/Desa/PKK/BUMDes, Lapor Warga & Asisten AI.',
                style: TextStyle(color: Color(0xFFD8E8DF), fontSize: 12.5, height: 1.5),
              ),
            ],
          ),
        ),

        const SizedBox(height: 16),

        // Pengaturan Pembaruan & Apa yang Terbaru Card
        Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            color: DesaColors.ivorySurface,
            borderRadius: BorderRadius.circular(22),
            border: Border.all(
              color: _hasUpdate ? DesaColors.harvestGold : DesaColors.border,
              width: _hasUpdate ? 1.5 : 1,
            ),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Wrap(
                alignment: WrapAlignment.spaceBetween,
                crossAxisAlignment: WrapCrossAlignment.center,
                spacing: 8,
                runSpacing: 6,
                children: [
                  const Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(Icons.system_update_rounded, color: DesaColors.forest, size: 20),
                      SizedBox(width: 8),
                      Flexible(
                        child: Text(
                          'Pembaruan Aplikasi',
                          style: TextStyle(
                            fontSize: 15,
                            fontWeight: FontWeight.w800,
                            color: DesaColors.ink,
                          ),
                        ),
                      ),
                    ],
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: _hasUpdate ? DesaColors.harvestSoft : DesaColors.sage,
                      borderRadius: BorderRadius.circular(14),
                    ),
                    child: Text(
                      _hasUpdate
                          ? 'Tersedia v${_latestRelease?.latestVersion ?? ''}'
                          : 'Versi Terbaru',
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: 10.5,
                        fontWeight: FontWeight.w800,
                        color: _hasUpdate ? DesaColors.harvestGold : DesaColors.forest,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 10),
              Text(
                _hasUpdate
                    ? 'Versi baru Smart Desa Kediren siap dipasang. Tekan tombol di bawah untuk mengunduh langsung di aplikasi.'
                    : 'Anda menggunakan Smart Desa Kediren v${_installed.version}. Periksa berkala untuk fitur & peningkatan terbaru.',
                style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk, height: 1.4),
              ),
              const SizedBox(height: 12),

              // Apa yang Terbaru Box
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(13),
                decoration: BoxDecoration(
                  color: DesaColors.creamBg,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: DesaColors.border),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Apa yang Terbaru (${_latestRelease?.releaseTitle ?? 'v${_installed.version}'}):',
                      style: const TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w800,
                        color: DesaColors.ink,
                      ),
                    ),
                    const SizedBox(height: 8),
                    ...changelog.map(
                      (c) => Padding(
                        padding: const EdgeInsets.only(bottom: 5),
                        child: Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Padding(
                              padding: EdgeInsets.only(top: 2),
                              child: Icon(
                                Icons.check_circle_rounded,
                                size: 14,
                                color: DesaColors.leaf,
                              ),
                            ),
                            const SizedBox(width: 7),
                            Expanded(
                              child: Text(
                                c,
                                style: const TextStyle(
                                  fontSize: 12,
                                  color: DesaColors.ink,
                                  height: 1.35,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 14),

              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: _checkingUpdate ? null : _manualCheckUpdate,
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      if (_checkingUpdate)
                        const SizedBox(
                          width: 17,
                          height: 17,
                          child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                        )
                      else
                        Icon(_hasUpdate ? Icons.download_rounded : Icons.refresh_rounded, size: 19),
                      const SizedBox(width: 8),
                      Flexible(
                        child: Text(
                          _checkingUpdate
                              ? 'Memeriksa Server...'
                              : _hasUpdate
                                  ? 'Unduh & Pasang Pembaruan'
                                  : 'Cek Pembaruan Aplikasi',
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),

        const SizedBox(height: 16),

        // Developer Attribution Card
        Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            color: DesaColors.ivorySurface,
            borderRadius: BorderRadius.circular(22),
            border: Border.all(color: DesaColors.border),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Row(
                children: [
                  Icon(Icons.verified_rounded, color: DesaColors.harvestGold, size: 20),
                  SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      'Pengembang Aplikasi',
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w800,
                        color: DesaColors.mutedInk,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 10),
              const Text(
                'Supriyanto — Abadi Jaya',
                style: TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.w800,
                  color: DesaColors.ink,
                ),
              ),
              const SizedBox(height: 4),
              const Text(
                'Solusi Teknologi Smart Desa, Digitalisasi Pemerintahan & Dukungan Teknis SID Kediren.',
                style: TextStyle(fontSize: 12.5, color: DesaColors.mutedInk, height: 1.45),
              ),
              const SizedBox(height: 12),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                decoration: BoxDecoration(
                  color: DesaColors.harvestSoft,
                  borderRadius: BorderRadius.circular(14),
                ),
                child: const Row(
                  children: [
                    Icon(Icons.phone_in_talk_rounded, color: DesaColors.harvestGold, size: 18),
                    SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        'WhatsApp / Telepon: 085655620979',
                        style: TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w800,
                          color: DesaColors.ink,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  Expanded(
                    child: ElevatedButton(
                      onPressed: () => _launchUri('https://wa.me/6285655620979'),
                      style: ElevatedButton.styleFrom(
                        minimumSize: const Size(0, 48),
                        padding: const EdgeInsets.symmetric(horizontal: 10),
                      ),
                      child: const Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(Icons.chat_rounded, size: 17),
                          SizedBox(width: 6),
                          Flexible(
                            child: Text(
                              'WhatsApp',
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: OutlinedButton(
                      onPressed: () => _launchUri('tel:085655620979'),
                      style: OutlinedButton.styleFrom(
                        minimumSize: const Size(0, 48),
                        padding: const EdgeInsets.symmetric(horizontal: 10),
                        foregroundColor: DesaColors.forest,
                        side: const BorderSide(color: DesaColors.forest, width: 1.4),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(28),
                        ),
                      ),
                      child: const Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(Icons.call_rounded, size: 17),
                          SizedBox(width: 6),
                          Flexible(
                            child: Text(
                              'Telepon',
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),

        const SizedBox(height: 14),

        // Server Connection Info
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: DesaColors.ivorySurface,
            borderRadius: BorderRadius.circular(20),
            border: Border.all(color: DesaColors.border),
          ),
          child: Row(
            children: [
              const Icon(Icons.cloud_done_rounded, color: DesaColors.leaf),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Server Cloud Desa Terhubung',
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800),
                    ),
                    Text(
                      _serverUrl,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(fontSize: 11.5, color: DesaColors.mutedInk),
                    ),
                  ],
                ),
              ),
              TextButton(
                onPressed: () => _launchUri(_serverUrl),
                child: const Text('Buka Web'),
              ),
            ],
          ),
        ),

        if (widget.user != null) ...[
          const SizedBox(height: 16),
          OutlinedButton(
            onPressed: _confirmAndLogout,
            style: OutlinedButton.styleFrom(
              minimumSize: const Size(48, 50),
              padding: const EdgeInsets.symmetric(horizontal: 16),
              foregroundColor: DesaColors.terracotta,
              side: const BorderSide(color: DesaColors.terracotta, width: 1.4),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(28)),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                const Icon(Icons.logout_rounded, size: 19),
                const SizedBox(width: 8),
                Flexible(
                  child: Text(
                    'Keluar (${widget.user!.name})',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
              ],
            ),
          ),
        ],
      ],
    );

    if (widget.isStandalone) {
      return Scaffold(
        appBar: AppBar(title: const Text('Pengaturan & Tentang Aplikasi')),
        body: SafeArea(top: false, child: content),
      );
    }

    return content;
  }
}
