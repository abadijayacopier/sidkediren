import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../theme/desa_theme.dart';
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

  void _openAjukanSuratSheet() {
    if (_templates.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Template surat sedang dimuat atau belum disinkronkan admin.')),
      );
      return;
    }

    int selectedId = (_templates.first['id'] as num).toInt();
    final keperluanCtrl = TextEditingController();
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
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  const Text(
                    'Ajukan Surat Mandiri',
                    style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800),
                  ),
                  const SizedBox(height: 14),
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
                      labelText: 'Keperluan Surat',
                      hintText: 'Contoh: Persyaratan pendaftaran beasiswa kuliah',
                    ),
                  ),
                  const SizedBox(height: 16),
                  ElevatedButton.icon(
                    onPressed: submitting
                        ? null
                        : () async {
                            if (keperluanCtrl.text.trim().isEmpty) return;
                            setModalState(() => submitting = true);
                            final res = await ApiService.submitSurat(
                              masterSuratId: selectedId,
                              keperluan: keperluanCtrl.text,
                            );
                            if (!ctx.mounted) return;
                            Navigator.pop(ctx);
                            if (res['success'] == true) {
                              ScaffoldMessenger.of(context).showSnackBar(
                                const SnackBar(
                                  content: Text('Permohonan surat terkirim ke Balai Desa!'),
                                  backgroundColor: DesaColors.forest,
                                ),
                              );
                              _loadData();
                            }
                          },
                    icon: const Icon(Icons.description_rounded),
                    label: Text(submitting ? 'Mengirim...' : 'Kirim Permohonan Surat'),
                  ),
                ],
              ),
            );
          },
        );
      },
    );
  }

  Widget _buildBeranda() {
    return RefreshIndicator(
      onRefresh: _loadData,
      color: DesaColors.forest,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // Welcome Banner
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: DesaColors.forest,
              borderRadius: BorderRadius.circular(26),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'PORTAL WARGA SMART DESA',
                  style: TextStyle(
                    color: Color(0xFFE8B85C),
                    fontSize: 10.5,
                    fontWeight: FontWeight.w800,
                    letterSpacing: 1.2,
                  ),
                ),
                const SizedBox(height: 6),
                Text(
                  'Sugeng Rawuh, ${widget.user.name}',
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 20,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  'NIK: ${widget.user.nik ?? '-'} · Dusun ${widget.user.dusun ?? '-'} RT ${widget.user.rt ?? '-'}',
                  style: const TextStyle(color: Color(0xFFD8E8DF), fontSize: 12),
                ),
              ],
            ),
          ),

          const SizedBox(height: 16),

          // Quick Menu Cards
          Row(
            children: [
              _quickCard(
                icon: Icons.description_outlined,
                label: 'Ajukan Surat',
                bg: DesaColors.sage,
                fg: DesaColors.forest,
                onTap: () => setState(() => _tabIndex = 1),
              ),
              const SizedBox(width: 10),
              _quickCard(
                icon: Icons.campaign_outlined,
                label: 'Lapor Warga',
                bg: DesaColors.terracottaSoft,
                fg: DesaColors.terracotta,
                onTap: () => setState(() => _tabIndex = 2),
              ),
              const SizedBox(width: 10),
              _quickCard(
                icon: Icons.smart_toy_outlined,
                label: 'Tanya AI',
                bg: DesaColors.harvestSoft,
                fg: DesaColors.harvestGold,
                onTap: () => setState(() => _tabIndex = 3),
              ),
            ],
          ),

          const SizedBox(height: 20),

          const Text(
            'Berita Smart Desa Terbaru',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: DesaColors.ink),
          ),
          const SizedBox(height: 10),

          if (_loading)
            const Padding(
              padding: EdgeInsets.all(24),
              child: Center(child: CircularProgressIndicator(color: DesaColors.forest)),
            )
          else if (_berita.isEmpty)
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: DesaColors.ivorySurface,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: DesaColors.border),
              ),
              child: const Text(
                'Belum ada berita desa terbaru.',
                style: TextStyle(fontSize: 12.5, color: DesaColors.mutedInk),
              ),
            )
          else
            ..._berita.map((b) {
              final item = b as Map<String, dynamic>;
              return Container(
                margin: const EdgeInsets.only(bottom: 10),
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: DesaColors.ivorySurface,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: DesaColors.border),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      (item['kategori'] ?? 'Kabar Desa').toString().toUpperCase(),
                      style: const TextStyle(
                        fontSize: 10,
                        fontWeight: FontWeight.w800,
                        color: DesaColors.leaf,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      (item['judul'] ?? '').toString(),
                      style: const TextStyle(
                        fontSize: 14.5,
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
                        style: const TextStyle(fontSize: 12, color: DesaColors.mutedInk),
                      ),
                    ],
                  ],
                ),
              );
            }),
        ],
      ),
    );
  }

  Widget _buildSuratTab() {
    return Scaffold(
      backgroundColor: DesaColors.creamBg,
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _openAjukanSuratSheet,
        backgroundColor: DesaColors.forest,
        foregroundColor: Colors.white,
        icon: const Icon(Icons.add_rounded),
        label: const Text('Ajukan Surat'),
      ),
      body: RefreshIndicator(
        onRefresh: _loadData,
        color: DesaColors.forest,
        child: ListView(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 90),
          children: [
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: DesaColors.sage,
                borderRadius: BorderRadius.circular(18),
              ),
              child: Text(
                'Tersedia ${_templates.length} jenis surat standar desa yang dapat diajukan online dari rumah.',
                style: const TextStyle(
                  fontSize: 12.5,
                  fontWeight: FontWeight.w700,
                  color: DesaColors.forest,
                ),
              ),
            ),
            const SizedBox(height: 14),
            const Text(
              'Riwayat Permohonan Surat Anda',
              style: TextStyle(fontSize: 15, fontWeight: FontWeight.w800),
            ),
            const SizedBox(height: 10),
            if (_permohonan.isEmpty)
              const Padding(
                padding: EdgeInsets.symmetric(vertical: 32),
                child: Text(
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
                  padding: const EdgeInsets.all(15),
                  decoration: BoxDecoration(
                    color: DesaColors.ivorySurface,
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(color: DesaColors.border),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Expanded(
                            child: Text(
                              (item['namaSurat'] ?? 'Surat').toString(),
                              style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14),
                            ),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                            decoration: BoxDecoration(
                              color: DesaColors.harvestSoft,
                              borderRadius: BorderRadius.circular(16),
                            ),
                            child: Text(
                              (item['status'] ?? 'Pending').toString(),
                              style: const TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w800,
                                color: DesaColors.harvestGold,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 4),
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
      ),
    );
  }

  Widget _quickCard({
    required IconData icon,
    required String label,
    required Color bg,
    required Color fg,
    required VoidCallback onTap,
  }) {
    return Expanded(
      child: InkWell(
        borderRadius: BorderRadius.circular(20),
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 16, horizontal: 8),
          decoration: BoxDecoration(
            color: DesaColors.ivorySurface,
            borderRadius: BorderRadius.circular(20),
            border: Border.all(color: DesaColors.border),
          ),
          child: Column(
            children: [
              CircleAvatar(backgroundColor: bg, child: Icon(icon, color: fg)),
              const SizedBox(height: 8),
              Text(
                label,
                textAlign: TextAlign.center,
                style: const TextStyle(fontSize: 11.5, fontWeight: FontWeight.w800),
              ),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final titles = [
      'Smart Desa Kediren',
      'Layanan Surat Mandiri',
      'Lapor Warga',
      'Asisten AI Desa',
      'Pengaturan & Tentang',
    ];

    final pages = [
      _buildBeranda(),
      _buildSuratTab(),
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
              if (type == 'SURAT') setState(() => _tabIndex = 1);
              if (type == 'LAPOR') setState(() => _tabIndex = 2);
              if (type == 'BERITA') setState(() => _tabIndex = 0);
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
          NavigationDestination(icon: Icon(Icons.home_outlined), selectedIcon: Icon(Icons.home_rounded), label: 'Beranda'),
          NavigationDestination(icon: Icon(Icons.description_outlined), selectedIcon: Icon(Icons.description_rounded), label: 'Surat'),
          NavigationDestination(icon: Icon(Icons.campaign_outlined), selectedIcon: Icon(Icons.campaign_rounded), label: 'Lapor'),
          NavigationDestination(icon: Icon(Icons.smart_toy_outlined), selectedIcon: Icon(Icons.smart_toy_rounded), label: 'AI Desa'),
          NavigationDestination(icon: Icon(Icons.settings_outlined), selectedIcon: Icon(Icons.settings_rounded), label: 'Pengaturan'),
        ],
      ),
    );
  }
}
