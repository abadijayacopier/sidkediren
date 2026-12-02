import 'package:flutter/material.dart';
import '../screens/apbdes/apbdes_screen.dart';
import '../screens/berita/berita_screen.dart';
import '../screens/chat_ai_screen.dart';
import '../screens/keuangan/keuangan_screen.dart';
import '../screens/lapor_screen.dart';
import '../screens/pemberdayaan/chat_admin_screen.dart';
import '../screens/pemberdayaan/pkk_screen.dart';
import '../screens/pemberdayaan/posyandu_screen.dart';
import '../screens/pemberdayaan/potensi_screen.dart';
import '../screens/pemberdayaan/profil_gis_screen.dart';
import '../screens/penduduk/penduduk_hub_screen.dart';
import '../screens/settings/pengaturan_subscreens.dart';
import '../screens/surat/surat_hub_screen.dart';
import '../services/api_service.dart';
import '../theme/desa_theme.dart';

class _MenuItem {
  final String label;
  final String subtitle;
  final IconData icon;
  final Color color;
  final VoidCallback onTap;

  const _MenuItem({
    required this.label,
    required this.subtitle,
    required this.icon,
    required this.color,
    required this.onTap,
  });
}

class DesaMenuHubScreen extends StatelessWidget {
  final MobileUser user;

  const DesaMenuHubScreen({super.key, required this.user});

  void _push(BuildContext context, Widget page) {
    Navigator.push(context, MaterialPageRoute(builder: (_) => page));
  }

  @override
  Widget build(BuildContext context) {
    final isStaff = user.isPengurus;

    final layananItems = <_MenuItem>[
      _MenuItem(
        label: 'Persuratan 14 Nasional',
        subtitle: isStaff ? 'Antrean, Arsip, Masuk & Master' : 'Ajukan & Surat Terbit',
        icon: Icons.description_rounded,
        color: DesaColors.goGreen,
        onTap: () => _push(context, SuratHubScreen(user: user)),
      ),
      _MenuItem(
        label: isStaff ? 'Kependudukan & KK' : 'Kartu Keluarga Saya',
        subtitle: isStaff ? 'Penduduk, PIN, KK, Mutasi' : 'Data KK Digital Anda',
        icon: Icons.people_alt_rounded,
        color: DesaColors.goTealDark,
        onTap: () => _push(context, PendudukHubScreen(user: user)),
      ),
      _MenuItem(
        label: 'Lapor & Aspirasi',
        subtitle: isStaff ? 'Tanggapi & Kelola Laporan' : 'Kirim & Pantau Laporan',
        icon: Icons.campaign_rounded,
        color: DesaColors.goRed,
        onTap: () => _push(
          context,
          Scaffold(
            appBar: AppBar(title: const Text('Lapor & Aspirasi Warga')),
            body: LaporScreen(user: user),
          ),
        ),
      ),
      _MenuItem(
        label: 'Berita Smart Desa',
        subtitle: isStaff ? 'Tulis & Kelola Berita' : 'Kabar & Pengumuman Desa',
        icon: Icons.newspaper_rounded,
        color: DesaColors.goOrange,
        onTap: () => _push(context, BeritaScreen(user: user)),
      ),
      _MenuItem(
        label: 'Buku Kas 6 Unit',
        subtitle: isStaff ? 'CRUD Kas Desa, RT, PKK' : 'Transparansi Kas Unit',
        icon: Icons.account_balance_wallet_rounded,
        color: DesaColors.goGreenDeep,
        onTap: () => _push(context, KeuanganScreen(user: user)),
      ),
      _MenuItem(
        label: 'APBDes & Program',
        subtitle: 'Anggaran & Pembangunan',
        icon: Icons.bar_chart_rounded,
        color: DesaColors.goGold,
        onTap: () => _push(context, ApbdesScreen(user: user)),
      ),
      _MenuItem(
        label: 'Posyandu & e-KMS',
        subtitle: 'Jadwal & Tumbuh Kembang',
        icon: Icons.child_care_rounded,
        color: DesaColors.goTeal,
        onTap: () => _push(context, PosyanduScreen(user: user)),
      ),
      _MenuItem(
        label: 'PKK & Dasawisma',
        subtitle: 'Kegiatan, Kader & Kelompok',
        icon: Icons.groups_rounded,
        color: DesaColors.goCoral,
        onTap: () => _push(context, PkkScreen(user: user)),
      ),
      _MenuItem(
        label: 'Potensi & UMKM',
        subtitle: 'Wisata & Produk Warga',
        icon: Icons.storefront_rounded,
        color: DesaColors.goOrange,
        onTap: () => _push(context, PotensiScreen(user: user)),
      ),
      _MenuItem(
        label: 'Profil Desa & GIS',
        subtitle: 'Struktur & Peta Lokasi',
        icon: Icons.map_rounded,
        color: DesaColors.goSlate,
        onTap: () => _push(context, ProfilGisScreen(user: user)),
      ),
      _MenuItem(
        label: isStaff ? 'Inbox Chat AI Admin' : 'Chat AI Smart Desa',
        subtitle: isStaff ? 'Balas Eskalasi Warga' : 'Tanya Asisten AI 24 Jam',
        icon: Icons.smart_toy_rounded,
        color: DesaColors.goGreenBright,
        onTap: () => _push(
          context,
          isStaff
              ? ChatAdminScreen(user: user)
              : Scaffold(
                  appBar: AppBar(title: const Text('Chat AI Smart Desa')),
                  body: ChatAiScreen(user: user),
                ),
        ),
      ),
      if (isStaff)
        _MenuItem(
          label: 'Pengguna & RBAC',
          subtitle: '12 Peran & 11 Modul',
          icon: Icons.admin_panel_settings_rounded,
          color: DesaColors.goTealDeep,
          onTap: () => _push(context, UsersRbacSettingsScreen(user: user)),
        ),
    ];

    return Scaffold(
      appBar: AppBar(title: const Text('Semua Layanan Smart Desa')),
      body: GridView.builder(
        padding: const EdgeInsets.all(16),
        gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
          crossAxisCount: 2,
          mainAxisSpacing: 12,
          crossAxisSpacing: 12,
          childAspectRatio: 1.25,
        ),
        itemCount: layananItems.length,
        itemBuilder: (ctx, i) {
          final item = layananItems[i];
          return Material(
            color: ctx.desaSurface,
            borderRadius: BorderRadius.circular(22),
            child: InkWell(
              borderRadius: BorderRadius.circular(22),
              onTap: item.onTap,
              child: Container(
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(22),
                  border: Border.all(color: ctx.desaBorder),
                  boxShadow: ctx.desaCardShadow,
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      width: 42,
                      height: 42,
                      decoration: BoxDecoration(
                        color: item.color.withValues(alpha: ctx.isDark ? 0.22 : 0.13),
                        borderRadius: BorderRadius.circular(14),
                      ),
                      child: Icon(item.icon, color: item.color, size: 22),
                    ),
                    const Spacer(),
                    Text(
                      item.label,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w800, color: ctx.desaInk),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      item.subtitle,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(fontSize: 11.2, color: ctx.desaMuted),
                    ),
                  ],
                ),
              ),
            ),
          );
        },
      ),
    );
  }
}
