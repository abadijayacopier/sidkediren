import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../services/api_service.dart';
import '../theme/desa_theme.dart';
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

  @override
  void initState() {
    super.initState();
    ApiService.getBaseUrl().then((v) {
      if (mounted) setState(() => _serverUrl = v);
    });
  }

  Future<void> _launchUri(String url) async {
    try {
      await launchUrl(Uri.parse(url), mode: LaunchMode.externalApplication);
    } catch (_) {}
  }

  Future<void> _logout() async {
    await ApiService.logout();
    if (!mounted) return;
    Navigator.of(context).pushAndRemoveUntil(
      MaterialPageRoute(builder: (_) => const LoginScreen()),
      (_) => false,
    );
  }

  @override
  Widget build(BuildContext context) {
    final content = ListView(
      padding: const EdgeInsets.all(16),
      children: [
        // App Identity Card
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: DesaColors.forest,
            borderRadius: BorderRadius.circular(24),
          ),
          child: const Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  CircleAvatar(
                    radius: 24,
                    backgroundColor: DesaColors.harvestGold,
                    child: Icon(Icons.eco_rounded, color: Colors.white, size: 28),
                  ),
                  SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'SID Desa Kediren',
                          style: TextStyle(
                            color: Colors.white,
                            fontSize: 19,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                        Text(
                          'Smart Desa Terpadu v3.0 · Android',
                          style: TextStyle(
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
              SizedBox(height: 14),
              Text(
                'Sistem Informasi Desa digital Kecamatan Lembeyan, Kabupaten Magetan. Terintegrasi langsung dengan Portal Web, Database Cloud Neon, Layanan 14 Surat Nasional, Keuangan Kas RT/Desa/PKK/BUMDes, Lapor Warga & Asisten AI.',
                style: TextStyle(color: Color(0xFFD8E8DF), fontSize: 12.5, height: 1.5),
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
                  Text(
                    'Pengembang Aplikasi',
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w800,
                      color: DesaColors.mutedInk,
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
                    Text(
                      'WhatsApp / Telepon: 085655620979',
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w800,
                        color: DesaColors.ink,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  Expanded(
                    child: ElevatedButton.icon(
                      onPressed: () => _launchUri('https://wa.me/6285655620979'),
                      icon: const Icon(Icons.chat_rounded, size: 18),
                      label: const Text('Chat WhatsApp'),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: OutlinedButton.icon(
                      onPressed: () => _launchUri('tel:085655620979'),
                      style: OutlinedButton.styleFrom(
                        minimumSize: const Size(48, 50),
                        foregroundColor: DesaColors.forest,
                        side: const BorderSide(color: DesaColors.forest),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(16),
                        ),
                      ),
                      icon: const Icon(Icons.call_rounded, size: 18),
                      label: const Text('Telepon'),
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
                      style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800),
                    ),
                    Text(
                      _serverUrl,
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
          OutlinedButton.icon(
            onPressed: _logout,
            style: OutlinedButton.styleFrom(
              minimumSize: const Size(48, 50),
              foregroundColor: DesaColors.terracotta,
              side: const BorderSide(color: DesaColors.terracotta),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            ),
            icon: const Icon(Icons.logout_rounded),
            label: Text('Keluar (${widget.user!.name})'),
          ),
        ],
      ],
    );

    if (widget.isStandalone) {
      return Scaffold(
        appBar: AppBar(title: const Text('Tentang Aplikasi')),
        body: content,
      );
    }

    return content;
  }
}
