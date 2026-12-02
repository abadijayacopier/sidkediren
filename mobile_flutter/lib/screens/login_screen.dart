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
    if (_loading) return;
    FocusScope.of(context).unfocus();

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
      backgroundColor: Colors.white,
      body: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Fresh Gojek Green Curved Welcome Header
            Container(
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  colors: [DesaColors.goGreenDeep, DesaColors.goGreen, DesaColors.goGreenBright],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.vertical(bottom: Radius.circular(36)),
              ),
              child: SafeArea(
                bottom: false,
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(22, 20, 22, 26),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          ClipRRect(
                            borderRadius: BorderRadius.circular(18),
                            child: Image.asset(
                              'assets/icon/app_icon.png',
                              width: 60,
                              height: 60,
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
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: TextStyle(
                                    color: Color(0xFFB9F8C2),
                                    fontSize: 11,
                                    fontWeight: FontWeight.w900,
                                    letterSpacing: 1.3,
                                  ),
                                ),
                                SizedBox(height: 3),
                                Text(
                                  'Super-App Desa v3.2.1',
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: TextStyle(
                                    color: Colors.white,
                                    fontSize: 21,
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
                        'Satu aplikasi untuk semua urusan Desa Kediren: 14 Surat Nasional, Lapor Warga, Kas RT/Desa & Asisten AI 24 Jam.',
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 13,
                          height: 1.45,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),

            SafeArea(
              top: false,
              child: Padding(
                padding: const EdgeInsets.fromLTRB(20, 22, 20, 24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const Text(
                      'Selamat datang!',
                      style: TextStyle(
                        fontSize: 22,
                        fontWeight: FontWeight.w900,
                        color: DesaColors.ink,
                        letterSpacing: -0.3,
                      ),
                    ),
                    const SizedBox(height: 4),
                    const Text(
                      'Pilih peran untuk masuk ke layanan Smart Desa Kediren.',
                      style: TextStyle(fontSize: 13, color: DesaColors.mutedInk),
                    ),
                    const SizedBox(height: 18),

                    // Modern Pill Toggle (Warga vs Pengurus/RT)
                    Container(
                      padding: const EdgeInsets.all(4),
                      decoration: BoxDecoration(
                        color: DesaColors.canvasGrey,
                        borderRadius: BorderRadius.circular(28),
                        border: Border.all(color: DesaColors.borderLight),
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
                        padding: const EdgeInsets.all(13),
                        decoration: BoxDecoration(
                          color: DesaColors.goRedSoft,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: DesaColors.goRed.withAlpha(80)),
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
                        decoration: const InputDecoration(
                          labelText: 'NIK (16 Digit KTP)',
                          hintText: '3520XXXXXXXXXXXX',
                          prefixIcon: Icon(Icons.credit_card_rounded, color: DesaColors.goGreen),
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
                          prefixIcon: const Icon(Icons.pin_rounded, color: DesaColors.goGreen),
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
                        decoration: const InputDecoration(
                          labelText: 'Username (Admin / Kaur / RT)',
                          hintText: 'Contoh: admin atau rt01',
                          prefixIcon: Icon(Icons.badge_rounded, color: DesaColors.goGreen),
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
                          prefixIcon: const Icon(Icons.lock_rounded, color: DesaColors.goGreen),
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
                    const Text(
                      'Developer: Supriyanto — Abadi Jaya (085655620979)\nDesa Kediren · Kec. Lembeyan · Kab. Magetan',
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        fontSize: 11.5,
                        color: DesaColors.mutedInk,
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
          borderRadius: BorderRadius.circular(24),
          onTap: () => setState(() {
            _selectedMode = index;
            _error = null;
          }),
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 180),
            constraints: const BoxConstraints(minHeight: 48),
            padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 8),
            decoration: BoxDecoration(
              color: active ? DesaColors.goGreen : Colors.transparent,
              borderRadius: BorderRadius.circular(24),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(
                  icon,
                  size: 17,
                  color: active ? Colors.white : DesaColors.goGreen,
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
                      color: active ? Colors.white : DesaColors.mutedInk,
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
