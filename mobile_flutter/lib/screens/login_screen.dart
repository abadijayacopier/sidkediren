import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../config/app_version.dart';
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
    if (_loading) return;
    FocusScope.of(context).unfocus();
    HapticFeedback.lightImpact();

    if (_selectedMode == 0) {
      if (_nikCtrl.text.trim().length < 16 || _pinCtrl.text.trim().isEmpty) {
        setState(() => _error = 'Masukkan 16 digit NIK dan PIN 6 karakter terlebih dahulu.');
        return;
      }
    } else {
      if (_usernameCtrl.text.trim().isEmpty || _passwordCtrl.text.isEmpty) {
        setState(() => _error = 'Masukkan Username dan Password pengurus terlebih dahulu.');
        return;
      }
    }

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
      backgroundColor: context.desaCanvas,
      body: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Modern Civic Emerald Curved Hero with Gold Crest Ring
            Container(
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  colors: [DesaColors.goGreenDeep, DesaColors.goGreen, Color(0xFF0E805C)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.vertical(bottom: Radius.circular(36)),
              ),
              child: Stack(
                children: [
                  Positioned(
                    right: -30,
                    top: -20,
                    child: Container(
                      width: 140,
                      height: 140,
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        color: Colors.white.withValues(alpha: 0.06),
                      ),
                    ),
                  ),
                  SafeArea(
                    bottom: false,
                    child: Padding(
                      padding: const EdgeInsets.fromLTRB(22, 20, 22, 28),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Container(
                                padding: const EdgeInsets.all(3),
                                decoration: BoxDecoration(
                                  borderRadius: BorderRadius.circular(20),
                                  border: Border.all(
                                    color: const Color(0xFFE8B85C).withValues(alpha: 0.8),
                                    width: 1.8,
                                  ),
                                ),
                                child: ClipRRect(
                                  borderRadius: BorderRadius.circular(16),
                                  child: Image.asset(
                                    'assets/icon/app_icon.png',
                                    width: 58,
                                    height: 58,
                                    fit: BoxFit.cover,
                                  ),
                                ),
                              ),
                              const SizedBox(width: 14),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Container(
                                      padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 3),
                                      decoration: BoxDecoration(
                                        color: const Color(0xFFE8B85C).withValues(alpha: 0.2),
                                        borderRadius: BorderRadius.circular(99),
                                      ),
                                      child: const Text(
                                        'SMART DESA KEDIREN',
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                        style: TextStyle(
                                          color: Color(0xFFFFE599),
                                          fontSize: 10.5,
                                          fontWeight: FontWeight.w900,
                                          letterSpacing: 1.1,
                                        ),
                                      ),
                                    ),
                                    const SizedBox(height: 5),
                                    const Text(
                                      'Super-App Desa v${AppVersionConfig.version}',
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                      style: TextStyle(
                                        color: Colors.white,
                                        fontSize: 20.5,
                                        fontWeight: FontWeight.w900,
                                        letterSpacing: -0.3,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 14),
                          const Text(
                            'Satu aplikasi terpadu untuk seluruh layanan Desa Kediren: 14 Surat Nasional, Kependudukan, Lapor Warga, Buku Kas 6 Unit & Asisten AI.',
                            style: TextStyle(
                              color: Color(0xFFE2F3EC),
                              fontSize: 12.8,
                              height: 1.48,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),

            SafeArea(
              top: false,
              child: Padding(
                padding: const EdgeInsets.fromLTRB(18, 20, 18, 26),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Container(
                      padding: const EdgeInsets.all(20),
                      decoration: BoxDecoration(
                        color: context.desaSurface,
                        borderRadius: BorderRadius.circular(26),
                        border: Border.all(color: context.desaBorder),
                        boxShadow: context.desaCardShadow,
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          Text(
                            'Selamat datang!',
                            style: TextStyle(
                              fontSize: 22,
                              fontWeight: FontWeight.w900,
                              color: context.desaInk,
                              letterSpacing: -0.35,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            'Pilih peran untuk masuk ke layanan Smart Desa Kediren.',
                            style: TextStyle(fontSize: 13, color: context.desaMuted),
                          ),
                          const SizedBox(height: 18),

                          // Modern Pill Toggle (Warga vs Pengurus/RT)
                          Container(
                            padding: const EdgeInsets.all(4),
                            decoration: BoxDecoration(
                              color: context.desaSurfaceAlt,
                              borderRadius: BorderRadius.circular(24),
                              border: Border.all(color: context.desaBorder),
                            ),
                            child: Row(
                              children: [
                                _buildRoleTab(
                                  index: 0,
                                  label: 'Warga Desa',
                                  icon: Icons.person_rounded,
                                ),
                                const SizedBox(width: 6),
                                _buildRoleTab(
                                  index: 1,
                                  label: 'Pengurus / RT',
                                  icon: Icons.admin_panel_settings_rounded,
                                ),
                              ],
                            ),
                          ),

                          const SizedBox(height: 18),

                          if (_error != null) ...[
                            Container(
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(
                                color: DesaColors.goRed.withValues(alpha: 0.12),
                                borderRadius: BorderRadius.circular(14),
                                border: Border.all(color: DesaColors.goRed.withValues(alpha: 0.35)),
                              ),
                              child: Row(
                                children: [
                                  const Icon(Icons.error_outline_rounded, color: DesaColors.goRed, size: 19),
                                  const SizedBox(width: 8),
                                  Expanded(
                                    child: Text(
                                      _error!,
                                      style: const TextStyle(
                                        color: DesaColors.goRed,
                                        fontSize: 12.5,
                                        fontWeight: FontWeight.w700,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(height: 16),
                          ],

                          if (_selectedMode == 0) ...[
                            TextField(
                              controller: _nikCtrl,
                              keyboardType: TextInputType.number,
                              textInputAction: TextInputAction.next,
                              maxLength: 16,
                              decoration: InputDecoration(
                                labelText: 'NIK (16 Digit KTP)',
                                hintText: '3520XXXXXXXXXXXX',
                                prefixIcon: Icon(Icons.credit_card_rounded, color: context.desaPrimary),
                              ),
                            ),
                            const SizedBox(height: 12),
                            TextField(
                              controller: _pinCtrl,
                              obscureText: _obscurePass,
                              maxLength: 6,
                              textInputAction: TextInputAction.done,
                              onSubmitted: (_) => _submit(),
                              textCapitalization: TextCapitalization.characters,
                              decoration: InputDecoration(
                                labelText: 'PIN Akses Warga (6 Karakter)',
                                prefixIcon: Icon(Icons.pin_rounded, color: context.desaPrimary),
                                suffixIcon: IconButton(
                                  tooltip: _obscurePass ? 'Tampilkan PIN' : 'Sembunyikan PIN',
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
                              textInputAction: TextInputAction.next,
                              decoration: InputDecoration(
                                labelText: 'Username (Admin / Kaur / RT)',
                                hintText: 'Contoh: admin atau rt01',
                                prefixIcon: Icon(Icons.badge_rounded, color: context.desaPrimary),
                              ),
                            ),
                            const SizedBox(height: 12),
                            TextField(
                              controller: _passwordCtrl,
                              obscureText: _obscurePass,
                              textInputAction: TextInputAction.done,
                              onSubmitted: (_) => _submit(),
                              decoration: InputDecoration(
                                labelText: 'Password',
                                prefixIcon: Icon(Icons.lock_rounded, color: context.desaPrimary),
                                suffixIcon: IconButton(
                                  tooltip: _obscurePass ? 'Tampilkan Password' : 'Sembunyikan Password',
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

                          const SizedBox(height: 20),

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
                                : const Icon(Icons.arrow_forward_rounded),
                            label: Text(
                              _loading
                                  ? 'Memverifikasi...'
                                  : _selectedMode == 0
                                      ? 'Masuk sebagai Warga'
                                      : 'Masuk sebagai Pengurus / RT',
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                        ],
                      ),
                    ),

                    const SizedBox(height: 14),

                    OutlinedButton.icon(
                      onPressed: () {
                        Navigator.of(context).push(
                          MaterialPageRoute(
                            builder: (_) => const TentangScreen(isStandalone: true),
                          ),
                        );
                      },
                      icon: const Icon(Icons.info_outline_rounded, size: 18),
                      label: const Text(
                        'Cek Pembaruan & Tentang',
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),

                    const SizedBox(height: 14),
                    Text(
                      'Developer: Supriyanto — Abadi Jaya (085655620979)\nDesa Kediren · Kec. Lembeyan · Kab. Magetan',
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        fontSize: 11.5,
                        color: context.desaMuted,
                        height: 1.45,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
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
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: BorderRadius.circular(20),
          onTap: () {
            HapticFeedback.selectionClick();
            setState(() {
              _selectedMode = index;
              _error = null;
            });
          },
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 200),
            curve: Curves.easeOutCubic,
            constraints: const BoxConstraints(minHeight: 46),
            padding: const EdgeInsets.symmetric(vertical: 11, horizontal: 8),
            decoration: BoxDecoration(
              color: active ? DesaColors.goGreen : Colors.transparent,
              borderRadius: BorderRadius.circular(20),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(
                  icon,
                  size: 17,
                  color: active ? Colors.white : context.desaPrimary,
                ),
                const SizedBox(width: 6),
                Flexible(
                  child: Text(
                    label,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontSize: 12.5,
                      fontWeight: FontWeight.w800,
                      color: active ? Colors.white : context.desaMuted,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
