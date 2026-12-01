import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../theme/desa_theme.dart';
import '../widgets/update_dialog.dart';
import 'warga_home_screen.dart';
import 'pengurus_home_screen.dart';
import 'tentang_screen.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  // 0 = Warga Desa, 1 = Pengurus / RT / Kaur / Admin
  int _selectedMode = 0;
  bool _loading = false;
  bool _obscurePass = true;
  String? _error;

  final _nikCtrl = TextEditingController();
  final _pinCtrl = TextEditingController();
  final _usernameCtrl = TextEditingController();
  final _passwordCtrl = TextEditingController();

  @override
  void initState() {
    super.initState();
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

  @override
  void dispose() {
    _nikCtrl.dispose();
    _pinCtrl.dispose();
    _usernameCtrl.dispose();
    _passwordCtrl.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    FocusScope.of(context).unfocus();
    setState(() {
      _loading = true;
      _error = null;
    });

    final result = _selectedMode == 0
        ? await ApiService.loginWarga(nik: _nikCtrl.text, pin: _pinCtrl.text)
        : await ApiService.loginPengurus(
            username: _usernameCtrl.text,
            password: _passwordCtrl.text,
          );

    if (!mounted) return;
    setState(() => _loading = false);

    if (!result.ok || result.user == null) {
      setState(() => _error = result.error ?? 'Gagal masuk ke sistem.');
      return;
    }

    final target = result.user!.loginType == 'warga'
        ? WargaHomeScreen(user: result.user!)
        : PengurusHomeScreen(user: result.user!);

    Navigator.of(context).pushReplacement(
      MaterialPageRoute(builder: (_) => target),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: DesaColors.creamBg,
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Rural Hijau Sawah Hero Banner with Modern HD Smart Desa Icon
              Container(
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(
                  color: DesaColors.forest,
                  borderRadius: BorderRadius.circular(28),
                  border: Border.all(color: DesaColors.leaf),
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
                            width: 56,
                            height: 56,
                            fit: BoxFit.cover,
                          ),
                        ),
                        const SizedBox(width: 14),
                        const Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'SMART DESA KEDIREN',
                                style: TextStyle(
                                  color: Color(0xFFE8B85C),
                                  fontSize: 11,
                                  fontWeight: FontWeight.w800,
                                  letterSpacing: 1.4,
                                ),
                              ),
                              SizedBox(height: 2),
                              Text(
                                'SID Terpadu v3.1',
                                style: TextStyle(
                                  color: Colors.white,
                                  fontSize: 20,
                                  fontWeight: FontWeight.w800,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    const Text(
                      'Pelayanan surat mandiri, Lapor Warga, Keuangan Kas RT/Desa & Asisten AI langsung dari genggaman Anda.',
                      style: TextStyle(
                        color: Color(0xFFD8E8DF),
                        fontSize: 13,
                        height: 1.45,
                      ),
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 20),

              // Login Card
              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: DesaColors.ivorySurface,
                  borderRadius: BorderRadius.circular(26),
                  border: Border.all(color: DesaColors.border),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const Text(
                      'Pilih Peran Masuk',
                      style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.w800,
                        color: DesaColors.ink,
                      ),
                    ),
                    const SizedBox(height: 4),
                    const Text(
                      'Terhubung langsung ke database cloud Desa Kediren.',
                      style: TextStyle(fontSize: 12, color: DesaColors.mutedInk),
                    ),
                    const SizedBox(height: 16),

                    // Segmented Tab Warga vs Pengurus/RT
                    Container(
                      padding: const EdgeInsets.all(5),
                      decoration: BoxDecoration(
                        color: DesaColors.creamBg,
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(color: DesaColors.border),
                      ),
                      child: Row(
                        children: [
                          _buildRoleTab(
                            index: 0,
                            label: 'Warga Desa',
                            icon: Icons.person_outline_rounded,
                          ),
                          const SizedBox(width: 6),
                          _buildRoleTab(
                            index: 1,
                            label: 'Pengurus / RT',
                            icon: Icons.admin_panel_settings_outlined,
                          ),
                        ],
                      ),
                    ),

                    const SizedBox(height: 16),

                    if (_error != null) ...[
                      Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: DesaColors.terracottaSoft,
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(
                            color: DesaColors.terracotta.withAlpha(80),
                          ),
                        ),
                        child: Row(
                          children: [
                            const Icon(
                              Icons.error_outline_rounded,
                              color: DesaColors.terracotta,
                              size: 18,
                            ),
                            const SizedBox(width: 8),
                            Expanded(
                              child: Text(
                                _error!,
                                style: const TextStyle(
                                  color: DesaColors.terracotta,
                                  fontSize: 12,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),
                    ],

                    if (_selectedMode == 0) ...[
                      TextField(
                        controller: _nikCtrl,
                        keyboardType: TextInputType.number,
                        maxLength: 16,
                        decoration: const InputDecoration(
                          labelText: 'NIK (16 Digit KTP)',
                          hintText: '3520XXXXXXXXXXXX',
                          prefixIcon: Icon(Icons.credit_card_rounded),
                        ),
                      ),
                      const SizedBox(height: 12),
                      TextField(
                        controller: _pinCtrl,
                        obscureText: _obscurePass,
                        maxLength: 6,
                        textCapitalization: TextCapitalization.characters,
                        decoration: InputDecoration(
                          labelText: 'PIN Akses Warga (6 Karakter)',
                          prefixIcon: const Icon(Icons.pin_outlined),
                          suffixIcon: IconButton(
                            icon: Icon(
                              _obscurePass
                                  ? Icons.visibility_outlined
                                  : Icons.visibility_off_outlined,
                            ),
                            onPressed: () => setState(() => _obscurePass = !_obscurePass),
                          ),
                        ),
                      ),
                    ] else ...[
                      TextField(
                        controller: _usernameCtrl,
                        decoration: const InputDecoration(
                          labelText: 'Username (Admin / Kaur / Ketua RT / Kasun)',
                          hintText: 'Contoh: admin atau rt01',
                          prefixIcon: Icon(Icons.badge_outlined),
                        ),
                      ),
                      const SizedBox(height: 12),
                      TextField(
                        controller: _passwordCtrl,
                        obscureText: _obscurePass,
                        decoration: InputDecoration(
                          labelText: 'Password',
                          prefixIcon: const Icon(Icons.lock_outline_rounded),
                          suffixIcon: IconButton(
                            icon: Icon(
                              _obscurePass
                                  ? Icons.visibility_outlined
                                  : Icons.visibility_off_outlined,
                            ),
                            onPressed: () => setState(() => _obscurePass = !_obscurePass),
                          ),
                        ),
                      ),
                    ],

                    const SizedBox(height: 18),

                    ElevatedButton.icon(
                      onPressed: _loading ? null : _submit,
                      icon: _loading
                          ? const SizedBox(
                              width: 18,
                              height: 18,
                              child: CircularProgressIndicator(
                                strokeWidth: 2,
                                color: Colors.white,
                              ),
                            )
                          : const Icon(Icons.login_rounded),
                      label: Text(
                        _loading
                            ? 'Memverifikasi...'
                            : _selectedMode == 0
                                ? 'Masuk Portal Warga'
                                : 'Masuk Dashboard Pengurus / RT',
                      ),
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 16),

              // Tentang Aplikasi shortcut
              TextButton.icon(
                onPressed: () {
                  Navigator.of(context).push(
                    MaterialPageRoute(
                      builder: (_) => const TentangScreen(isStandalone: true),
                    ),
                  );
                },
                icon: const Icon(Icons.info_outline_rounded, color: DesaColors.forest),
                label: const Text(
                  'Tentang Aplikasi · Dev. Supriyanto Abadi Jaya (085655620979)',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    color: DesaColors.forest,
                    fontSize: 12,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildRoleTab({
    required int index,
    required String label,
    required IconData icon,
  }) {
    final active = _selectedMode == index;
    return Expanded(
      child: InkWell(
        borderRadius: BorderRadius.circular(12),
        onTap: () => setState(() {
          _selectedMode = index;
          _error = null;
        }),
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 8),
          decoration: BoxDecoration(
            color: active ? DesaColors.forest : Colors.transparent,
            borderRadius: BorderRadius.circular(12),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                icon,
                size: 17,
                color: active ? const Color(0xFFE8B85C) : DesaColors.leaf,
              ),
              const SizedBox(width: 6),
              Flexible(
                child: Text(
                  label,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w800,
                    color: active ? Colors.white : DesaColors.mutedInk,
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
