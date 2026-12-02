import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../config/app_version.dart';
import '../services/api_service.dart';
import '../services/update_service.dart';
import '../theme/desa_theme.dart';
import '../widgets/crud_widgets.dart';
import '../widgets/update_dialog.dart';
import 'login_screen.dart';
import 'penduduk/penduduk_hub_screen.dart';
import 'pemberdayaan/profil_gis_screen.dart';
import 'settings/pengaturan_subscreens.dart';
import 'surat/surat_hub_screen.dart';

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
  InstalledAppInfo _installed = const InstalledAppInfo(
    version: AppVersionConfig.version,
    buildNumber: AppVersionConfig.buildNumber,
  );
  AppReleaseInfo? _latestRelease;
  bool _hasUpdate = false;
  bool _checkingUpdate = false;

  bool get _isStaff => widget.user?.isPengurus == true;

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
      showDesaSnack(
        context,
        check.error ?? 'Aplikasi Smart Desa Anda sudah versi terbaru (v${check.installed.version}).',
        isError: check.error != null,
      );
    }
  }

  Future<void> _launchUri(String url) async {
    try {
      final ok = await launchUrl(Uri.parse(url), mode: LaunchMode.externalApplication);
      if (!ok && mounted) {
        showDesaSnack(context, 'Tidak dapat membuka aplikasi tujuan pada perangkat ini.', isError: true);
      }
    } catch (_) {
      if (mounted) {
        showDesaSnack(context, 'Gagal membuka tautan eksternal.', isError: true);
      }
    }
  }

  Future<void> _editServerUrl() async {
    final ctrl = TextEditingController(text: _serverUrl);
    final saved = await showDialog<String>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: DesaColors.surfaceWhite,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
        title: const Text('Server Cloud SID Desa', style: TextStyle(fontSize: 16.5, fontWeight: FontWeight.w800)),
        content: TextField(
          controller: ctrl,
          decoration: const InputDecoration(
            labelText: 'URL Server (HTTPS)',
            hintText: 'https://desa-kediren.vercel.app',
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Batal', style: TextStyle(color: DesaColors.mutedInk)),
          ),
          ElevatedButton(
            onPressed: () => Navigator.pop(ctx, ctrl.text.trim()),
            child: const Text('Simpan'),
          ),
        ],
      ),
    );
    if (saved == null) return;
    await ApiService.setBaseUrl(saved);
    final updated = await ApiService.getBaseUrl();
    if (!mounted) return;
    setState(() => _serverUrl = updated);
    showDesaSnack(context, 'URL Server diperbarui: $updated');
  }

  Future<void> _confirmAndLogout() async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: DesaColors.ivorySurface,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
        title: const Text('Keluar dari Akun?', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800)),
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

  Widget _sectionHeader(String title) {
    return Padding(
      padding: const EdgeInsets.only(left: 4, bottom: 8, top: 16),
      child: Text(
        title.toUpperCase(),
        style: TextStyle(
          fontSize: 11,
          fontWeight: FontWeight.w900,
          letterSpacing: 0.85,
          color: context.desaMuted,
        ),
      ),
    );
  }

  Widget _themeModeCard() {
    return ValueListenableBuilder<ThemeMode>(
      valueListenable: ThemeController.mode,
      builder: (ctx, current, _) {
        Widget chip(ThemeMode m, String label, IconData icon) {
          final active = current == m;
          return Expanded(
            child: Material(
              color: Colors.transparent,
              child: InkWell(
                borderRadius: BorderRadius.circular(14),
                onTap: () => ThemeController.setMode(m),
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 180),
                  padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 6),
                  decoration: BoxDecoration(
                    color: active ? DesaColors.goGreen : ctx.desaSurfaceAlt,
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(
                      color: active ? DesaColors.goGreen : ctx.desaBorder,
                    ),
                  ),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(icon, size: 18, color: active ? Colors.white : ctx.desaPrimary),
                      const SizedBox(height: 4),
                      Text(
                        label,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          fontSize: 11.5,
                          fontWeight: FontWeight.w800,
                          color: active ? Colors.white : ctx.desaInk,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          );
        }

        return DesaCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Icon(Icons.contrast_rounded, color: ctx.desaPrimary, size: 19),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      'Tampilan & Tema Aplikasi',
                      style: TextStyle(fontSize: 14, fontWeight: FontWeight.w800, color: ctx.desaInk),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 10),
              Row(
                children: [
                  chip(ThemeMode.system, 'Sistem', Icons.brightness_auto_rounded),
                  const SizedBox(width: 8),
                  chip(ThemeMode.light, 'Terang', Icons.light_mode_rounded),
                  const SizedBox(width: 8),
                  chip(ThemeMode.dark, 'Gelap', Icons.dark_mode_rounded),
                ],
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _settingTile({
    required IconData icon,
    required Color color,
    required String title,
    required String subtitle,
    required VoidCallback onTap,
    Widget? trailing,
  }) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: DesaCard(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
        onTap: onTap,
        child: Row(
          children: [
            Container(
              width: 42,
              height: 42,
              decoration: BoxDecoration(
                color: color.withValues(alpha: context.isDark ? 0.2 : 0.12),
                borderRadius: BorderRadius.circular(14),
              ),
              child: Icon(icon, color: color, size: 21),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: TextStyle(fontSize: 13.8, fontWeight: FontWeight.w800, color: context.desaInk),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    subtitle,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(fontSize: 11.8, color: context.desaMuted),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 6),
            trailing ?? Icon(Icons.chevron_right_rounded, color: context.desaMuted),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final user = widget.user;
    final changelog = _latestRelease?.changelog ?? AppVersionConfig.changelog;

    // primary: false fixes the IndexedStack shared PrimaryScrollController clipping bug (image_2.png)
    final content = ListView(
      primary: false,
      padding: EdgeInsets.fromLTRB(16, 16, 16, widget.isStandalone ? 28 : 112),
      children: [
        // Identity Header Banner — Civic Emerald & Gold Crest
        Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            gradient: const LinearGradient(
              colors: [DesaColors.goGreenDeep, DesaColors.goGreen, Color(0xFF0E805C)],
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
            ),
            borderRadius: BorderRadius.circular(24),
            border: Border.all(color: const Color(0xFFE8B85C).withValues(alpha: 0.45)),
            boxShadow: [
              BoxShadow(
                color: DesaColors.goGreenDeep.withValues(alpha: 0.22),
                blurRadius: 16,
                offset: const Offset(0, 6),
              ),
            ],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.all(2.5),
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(18),
                      border: Border.all(color: const Color(0xFFE8B85C), width: 1.5),
                    ),
                    child: ClipRRect(
                      borderRadius: BorderRadius.circular(15),
                      child: Image.asset(
                        'assets/icon/app_icon.png',
                        width: 52,
                        height: 52,
                        fit: BoxFit.cover,
                      ),
                    ),
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          user != null ? user.name : 'Smart Desa Kediren',
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 17.5,
                            fontWeight: FontWeight.w900,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          user != null
                              ? '${user.role} • v${_installed.version} (Build ${_installed.buildNumber})'
                              : 'Versi ${_installed.version} (Build ${_installed.buildNumber})',
                          style: const TextStyle(
                            color: Color(0xFFFFE599),
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              const Text(
                'Pusat Pengaturan Smart Desa Kediren — 100% Native CRUD setara Web Admin, terintegrasi langsung dengan Database Cloud Neon.',
                style: TextStyle(color: Color(0xFFD8EFE6), fontSize: 12.2, height: 1.45),
              ),
            ],
          ),
        ),

        // ── Tampilan & Tema (Mengikuti Sistem HP / Terang / Gelap) ──
        _sectionHeader('Tampilan'),
        _themeModeCard(),

        // ── Akun & Layanan Pribadi ──
        if (user != null) ...[
          _sectionHeader('Akun & Keamanan'),
          _settingTile(
            icon: Icons.lock_person_rounded,
            color: DesaColors.goGreen,
            title: user.isWarga ? 'Ubah PIN & Keamanan Warga' : 'Ganti Password Pengurus',
            subtitle: user.isWarga
                ? 'Perbarui PIN 6 digit akun NIK ${user.nik ?? '-'}'
                : 'Kelola keamanan akun @${user.username ?? '-'} (${user.role})',
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => AccountSecurityScreen(user: user)),
            ),
          ),
          if (user.isWarga)
            _settingTile(
              icon: Icons.family_restroom_rounded,
              color: DesaColors.goTealDark,
              title: 'Kartu Keluarga Digital Saya',
              subtitle: 'Lihat data No. KK ${user.noKk ?? '-'} dan anggota keluarga terdaftar',
              onTap: () => Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => PendudukHubScreen(user: user)),
              ),
            ),
        ],

        // ── Pengaturan Pemerintahan Desa (Setara Web /admin/settings) ──
        if (user != null && _isStaff) ...[
          _sectionHeader('Pengaturan Desa (Setara Web Admin)'),
          _settingTile(
            icon: Icons.account_balance_rounded,
            color: DesaColors.goGreen,
            title: 'Identitas, Profil & Kop Surat Desa',
            subtitle: 'Ubah Nama Desa, Kepala Desa, NIP, Visi/Misi, Running Text & Kontak',
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => ProfilKopSettingsScreen(user: user)),
            ),
          ),
          _settingTile(
            icon: Icons.groups_3_rounded,
            color: DesaColors.goTealDark,
            title: 'Struktur Organisasi & Perangkat Desa',
            subtitle: 'Tambah, ubah, dan hapus jabatan Perangkat Desa, BPD, LPMD & PKK',
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => StrukturSettingsScreen(user: user)),
            ),
          ),
          _settingTile(
            icon: Icons.admin_panel_settings_rounded,
            color: DesaColors.goOrange,
            title: 'Pengguna & Hak Akses RBAC (12 Peran)',
            subtitle: 'Kelola akun Pengurus, Kaur/Kasi, Kasun, Ketua RT & 11 izin modul',
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => UsersRbacSettingsScreen(user: user)),
            ),
          ),
          _settingTile(
            icon: Icons.description_rounded,
            color: DesaColors.goGreenDeep,
            title: 'Master 14 Template Surat Nasional',
            subtitle: 'Kelola format nomor, aktifkan template & sinkron 14 surat nasional',
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => SuratHubScreen(user: user, initialTab: 3)),
            ),
          ),
          _settingTile(
            icon: Icons.map_rounded,
            color: DesaColors.goSlate,
            title: 'Wilayah Dusun, RT/RW & Peta GIS',
            subtitle: 'Kelola master Dusun/RT dan titik marker lokasi strategis desa',
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => PendudukHubScreen(user: user, initialTab: 3)),
            ),
          ),

          _sectionHeader('Integrasi Cloud, Log & Laporan'),
          _settingTile(
            icon: Icons.cloud_sync_rounded,
            color: DesaColors.goTealDark,
            title: 'Integrasi AI Gemini, WA, Telegram & Sheets',
            subtitle: 'Pengaturan API Key AI, Bot Telegram, WhatsApp & Google Sheets Sync',
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => IntegrationsSettingsScreen(user: user)),
            ),
          ),
          _settingTile(
            icon: Icons.history_rounded,
            color: DesaColors.goGold,
            title: 'Log Aktivitas, Kesehatan DB & Rekap Laporan',
            subtitle: 'Pantau audit log petugas, latensi Neon PostgreSQL & rekap semua modul',
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => AuditLogsLaporanScreen(user: user)),
            ),
          ),
          if (user.isSuperAdmin)
            _settingTile(
              icon: Icons.system_update_alt_rounded,
              color: DesaColors.goRed,
              title: 'Kontrol Rilis & Auto-Update APK Android',
              subtitle: 'Atur versi terbaru, build number, force update & catatan rilis',
              onTap: () => Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => AndroidReleaseSettingsScreen(user: user)),
              ),
            ),
        ] else if (user != null) ...[
          _sectionHeader('Informasi Desa'),
          _settingTile(
            icon: Icons.location_city_rounded,
            color: DesaColors.goGreen,
            title: 'Profil, Visi Misi & Struktur Desa Kediren',
            subtitle: 'Informasi resmi Pemerintahan Desa Kediren & Peta Wilayah',
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => ProfilGisScreen(user: user)),
            ),
          ),
        ],

        // ── Pembaruan Aplikasi & Changelog ──
        _sectionHeader('Pembaruan Aplikasi'),
        DesaCard(
          borderColor: _hasUpdate ? DesaColors.harvestGold : DesaColors.border,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  const Icon(Icons.system_update_rounded, color: DesaColors.forest, size: 20),
                  const SizedBox(width: 8),
                  const Expanded(
                    child: Text(
                      'Pembaruan Smart Desa',
                      style: TextStyle(fontSize: 14.5, fontWeight: FontWeight.w800),
                    ),
                  ),
                  DesaStatusBadge(
                    label: _hasUpdate ? 'Update Tersedia' : 'Versi Terbaru',
                    color: _hasUpdate ? DesaColors.goGold : DesaColors.goGreen,
                    bgColor: _hasUpdate ? DesaColors.goGoldSoft : DesaColors.goGreenSoft,
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Text(
                'Terpasang: v${_installed.version} (Build ${_installed.buildNumber})',
                style: const TextStyle(fontSize: 12.2, color: DesaColors.mutedInk, fontWeight: FontWeight.w600),
              ),
              const SizedBox(height: 10),
              const Text('Apa yang Terbaru:', style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w800)),
              const SizedBox(height: 6),
              ...changelog.take(5).map(
                    (item) => Padding(
                      padding: const EdgeInsets.only(bottom: 4),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text('• ', style: TextStyle(color: DesaColors.goGreen, fontWeight: FontWeight.w900)),
                          Expanded(
                            child: Text(item, style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk, height: 1.35)),
                          ),
                        ],
                      ),
                    ),
                  ),
              const SizedBox(height: 12),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton.icon(
                  onPressed: _checkingUpdate ? null : _manualCheckUpdate,
                  icon: _checkingUpdate
                      ? const SizedBox(
                          width: 16,
                          height: 16,
                          child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                        )
                      : const Icon(Icons.cloud_download_rounded, size: 18),
                  label: Text(_checkingUpdate ? 'Memeriksa...' : 'Cek Pembaruan Sekarang'),
                ),
              ),
            ],
          ),
        ),

        // ── Server Cloud & Pengembang ──
        _sectionHeader('Server & Pengembang'),
        _settingTile(
          icon: Icons.dns_rounded,
          color: DesaColors.goSlate,
          title: 'Server Cloud Desa',
          subtitle: _serverUrl,
          onTap: _editServerUrl,
          trailing: const Icon(Icons.edit_outlined, size: 18, color: DesaColors.mutedInk),
        ),
        DesaCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('Tentang Pengembang', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w800)),
              const SizedBox(height: 6),
              const Text(
                'Developer by Supriyanto — Abadi Jaya',
                style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w800, color: DesaColors.goGreenDeep),
              ),
              const SizedBox(height: 2),
              const Text(
                'Dukungan Teknis & Pengembangan Smart Desa: 085655620979',
                style: TextStyle(fontSize: 12, color: DesaColors.mutedInk),
              ),
              const SizedBox(height: 10),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  OutlinedButton.icon(
                    style: OutlinedButton.styleFrom(minimumSize: const Size(0, 38), padding: const EdgeInsets.symmetric(horizontal: 14)),
                    onPressed: () => _launchUri('https://wa.me/6285655620979'),
                    icon: const Icon(Icons.chat_rounded, size: 16),
                    label: const Text('WhatsApp', style: TextStyle(fontSize: 12)),
                  ),
                  OutlinedButton.icon(
                    style: OutlinedButton.styleFrom(minimumSize: const Size(0, 38), padding: const EdgeInsets.symmetric(horizontal: 14)),
                    onPressed: () => _launchUri('tel:085655620979'),
                    icon: const Icon(Icons.call_rounded, size: 16),
                    label: const Text('Telepon', style: TextStyle(fontSize: 12)),
                  ),
                ],
              ),
            ],
          ),
        ),

        if (user != null) ...[
          const SizedBox(height: 16),
          SizedBox(
            width: double.infinity,
            child: OutlinedButton.icon(
              style: OutlinedButton.styleFrom(
                foregroundColor: DesaColors.goRed,
                side: const BorderSide(color: DesaColors.goRed, width: 1.4),
              ),
              onPressed: _confirmAndLogout,
              icon: const Icon(Icons.logout_rounded, size: 18),
              label: const Text('Keluar dari Akun'),
            ),
          ),
        ],
      ],
    );

    if (!widget.isStandalone) return content;

    return Scaffold(
      appBar: AppBar(title: const Text('Pengaturan & Tentang')),
      body: content,
    );
  }
}
